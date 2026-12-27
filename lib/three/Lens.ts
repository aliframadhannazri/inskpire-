import {
  Color,
  ConeGeometry,
  DoubleSide,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  VideoTexture,
  WebGLRenderer,
} from 'three';
import { additive } from './blending';
import { panelFragment, panelVertex, shaftFragment, shaftVertex } from './lensShaders';
import { clamp, damp } from './math';
import { pickQuality, ResolutionGovernor } from './quality';

// The website's reel stage (showcase/src/three/lens/Lens.ts), told which reels to hang and able to pack up again.

/** What the stage tells the screen. */
export interface ReelStageEvents {
  /** Another reel now faces the reader. */
  front: (i: number) => void;
  /** The stage has come to rest on a reel. */
  settle: (i: number) => void;
  /** The stage is moving again. */
  leave: () => void;
  /** The reader chose the reel in front. */
  open: (i: number) => void;
}

/** A panel is two units tall. The spiral has seven panels and a bit to a turn. */
const HEIGHT = 2;
const WIDTH = 1.343;
const RADIUS = 3.6;
const STEP = 0.44;
const RISE = 0.3;
const FOV = 30;
const TAN = Math.tan((FOV * Math.PI) / 360);

interface Panel {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  light: number;
  lift: number;
}

/**
 * The reels on a spiral stair of screens, turning around lights from above.
 * Whichever one faces the reader plays.
 */
export class Lens {
  private readonly posters: string[];
  private readonly count: number;
  private readonly gone = new AbortController();
  private readonly watching: { disconnect: () => void }[] = [];
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  private readonly panels: Panel[] = [];
  private readonly shafts: { mesh: Mesh<ConeGeometry, ShaderMaterial>; lean: number }[] = [];
  private readonly ray = new Raycaster();
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly governor: ResolutionGovernor;
  private readonly host: HTMLElement;
  private readonly tell: ReelStageEvents;
  private film: VideoTexture | null = null;
  private playing = -1;
  /** Where the spiral stands and where it is going, counted in panels without wrapping. */
  private at: number;
  private goal: number;
  private front = -1;
  private settled = -1;
  private open = 0;
  private time = 0;
  private visible = false;
  private dragging = false;
  private readonly pointer = new Vector2();
  private readonly look = new Vector2();
  private hovered = -1;
  private pointing = false;
  private distance = 7;
  private frames = 0;

  constructor(host: HTMLElement, posters: string[], start: number, tell: ReelStageEvents) {
    this.host = host;
    this.posters = posters;
    this.count = posters.length;
    this.tell = tell;
    this.at = this.goal = start;
    const quality = pickQuality();
    const dpr = Math.min(devicePixelRatio, quality.maxDpr);
    this.renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(dpr);
    this.governor = new ResolutionGovernor((scale) => {
      this.renderer.setPixelRatio(dpr * scale);
      this.measure();
    });
    const { domElement } = this.renderer;
    domElement.setAttribute('aria-hidden', 'true');
    // The drawing may be smaller than the stage on a slow phone; it is always stretched to fill it.
    Object.assign(domElement.style, { display: 'block', width: '100%', height: '100%' });
    host.append(domElement);
    this.light();
    this.hang();
    this.listen();
    const size = new ResizeObserver(() => this.measure());
    size.observe(host);
    this.watching.push(size);
    this.measure();
  }

  // ---- building

  private hang(): void {
    const geometry = new PlaneGeometry(WIDTH, HEIGHT, 14, 1);
    const p = geometry.attributes.position;
    // Each screen is bent to the curve it hangs on.
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / RADIUS;
      p.setX(i, Math.sin(a) * RADIUS);
      p.setZ(i, (Math.cos(a) - 1) * RADIUS);
    }
    const blank = new Texture();
    for (let i = 0; i < this.count; i++) {
      const material = new ShaderMaterial({
        vertexShader: panelVertex,
        fragmentShader: panelFragment,
        side: DoubleSide,
        transparent: true,
        uniforms: {
          uStill: { value: blank },
          uFilm: { value: blank },
          uPlaying: { value: 0 },
          uLight: { value: 0 },
          uFade: { value: 0 },
          uDepth: { value: new Vector2() },
        },
      });
      const mesh = new Mesh(geometry, material);
      mesh.userData.index = i;
      this.panels.push({ mesh, light: 0, lift: 0 });
      this.scene.add(mesh);
    }
  }

  /** Crimson from one side, burgundy from the other, and a thin white key in front. */
  private light(): void {
    const beam = new ConeGeometry(1, 1, 40, 1, true).translate(0, -0.5, 0);
    const rig = new Group();
    const lamps: [colour: string, x: number, z: number, wide: number, power: number, lean: number][] = [
      ['#dc2626', -3.4, -4.6, 2.2, 0.2, 0.34],
      ['#8a1322', 3.5, -4.2, 2.6, 0.5, -0.32],
      ['#dc2626', 0.7, -7.6, 2.8, 0.13, -0.04],
      ['#f5f2eb', 0, -0.7, 1.4, 0.02, 0],
    ];
    for (const [colour, x, z, wide, power, lean] of lamps) {
      const material = new ShaderMaterial({
        vertexShader: shaftVertex,
        fragmentShader: shaftFragment,
        side: DoubleSide,
        ...additive,
        uniforms: { uColour: { value: new Color(colour) }, uPower: { value: power }, uTime: { value: 0 } },
      });
      const mesh = new Mesh(beam, material);
      mesh.scale.set(wide, 9.5, wide);
      mesh.position.set(x, 5, z);
      mesh.renderOrder = 5;
      this.shafts.push({ mesh, lean });
      rig.add(mesh);
    }
    this.scene.add(rig);
  }

  /** Posters arrive nearest first. Resolves once the ones the reader sees first are up. */
  async load(): Promise<void> {
    const loader = new TextureLoader();
    const order = this.posters.map((_, i) => i).sort((a, b) => Math.abs(this.away(a, this.at)) - Math.abs(this.away(b, this.at)));
    const fetch = async (i: number): Promise<void> => {
      const texture = await loader.loadAsync(this.posters[i]);
      if (this.gone.signal.aborted) return texture.dispose();
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      this.panels[i].mesh.material.uniforms.uStill.value = texture;
      this.renderer.initTexture(texture);
    };
    await Promise.all(order.slice(0, 5).map(fetch));
    void Promise.allSettled(order.slice(5).map(fetch));
  }

  private measure(): void {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // The front screen fills a bit over half the height, or most of a phone's width.
    this.distance = Math.max(HEIGHT / 0.57 / (2 * TAN), WIDTH / 0.6 / (2 * TAN * this.camera.aspect));
    // Sits a little high, clear of the caption.
    this.camera.setViewOffset(w, h, 0, h * 0.045, w, h);
    this.frames = 0;
  }

  // ---- reader

  private listen(): void {
    const { host } = this;
    const { signal } = this.gone;
    const place = (e: PointerEvent): void => {
      const box = host.getBoundingClientRect();
      this.pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    };
    let id = -1;
    let from = 0;
    let begun = 0;
    let moved = 0;
    let speed = 0;
    let last = 0;
    host.addEventListener('pointerdown', (e) => {
      if (id !== -1 || e.button !== 0) return;
      place(e);
      [id, from, last, begun, moved, speed] = [e.pointerId, e.clientX, e.clientX, this.goal, 0, 0];
      host.setPointerCapture(id);
    }, { signal });
    host.addEventListener('pointermove', (e) => {
      place(e);
      this.pointing = e.pointerType === 'mouse';
      if (e.pointerId !== id) return;
      moved = Math.max(moved, Math.abs(e.clientX - from));
      if (moved < 6) return;
      this.dragging = true;
      const reach = this.stride();
      speed = speed * 0.6 + ((last - e.clientX) / reach) * 0.4;
      last = e.clientX;
      this.goal = begun + (from - e.clientX) / reach;
    }, { signal });
    const end = (e: PointerEvent): void => {
      if (e.pointerId !== id) return;
      id = -1;
      this.dragging = false;
      if (moved >= 6) {
        this.goal = Math.round(this.goal + clamp(speed * 9, -5, 5));
        return;
      }
      if (e.type === 'pointercancel') return;
      place(e);
      const hit = this.pick();
      if (hit === -1) return;
      if (hit === this.front && Math.abs(this.at - this.goal) < 0.4) this.tell.open(hit);
      else this.show(hit);
    };
    host.addEventListener('pointerup', end, { signal });
    host.addEventListener('pointercancel', end, { signal });
    host.addEventListener('pointerleave', () => {
      this.pointing = false;
      this.hovered = -1;
    }, { signal });
    // A sideways swipe on a trackpad turns the spiral; up and down still scrolls the page.
    let swipe = 0;
    let rest = 0;
    host.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      swipe += e.deltaX / 140;
      const whole = Math.trunc(swipe);
      swipe -= whole;
      this.goal = Math.round(this.goal) + whole;
      clearTimeout(rest);
      rest = window.setTimeout(() => (swipe = 0), 200);
    }, { passive: false, signal });
    host.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') this.step(e.key === 'ArrowRight' ? 1 : -1);
      else if (e.key === 'Enter' || e.key === ' ') this.tell.open(this.front);
      else return;
      e.preventDefault();
    }, { signal });
    const seen = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    seen.observe(host);
    this.watching.push(seen);
  }

  /** How far panel i stands from a place on the spiral, going the short way round. */
  private away(i: number, from: number): number {
    const d = (((i - from) % this.count) + this.count) % this.count;
    return d > this.count / 2 ? d - this.count : d;
  }

  /** Pixels between one screen and the next, at the front. */
  private stride(): number {
    return (RADIUS * STEP * this.host.clientHeight) / (2 * TAN * this.distance);
  }

  private pick(): number {
    this.ray.setFromCamera(this.pointer, this.camera);
    const [hit] = this.ray.intersectObjects(this.panels.map((p) => p.mesh));
    return hit ? (hit.object.userData.index as number) : -1;
  }

  // ---- ReelView

  show(i: number): void {
    this.goal = Math.round(this.goal);
    this.goal += this.away(i, this.goal);
    if (this.still) this.at = this.goal;
    this.settled = -1;
  }

  step(by: number): void {
    this.goal = Math.round(this.goal) + by;
    if (this.still) this.at = this.goal;
  }

  play(video: HTMLVideoElement, i: number): void {
    if (!this.film) {
      this.film = new VideoTexture(video);
      this.film.colorSpace = SRGBColorSpace;
    }
    this.panels[i].mesh.material.uniforms.uFilm.value = this.film;
    this.playing = i;
  }

  stop(): void {
    this.playing = -1;
  }

  /** Takes the stage down and hands the graphics memory back. */
  dispose(): void {
    this.gone.abort();
    this.watching.forEach((w) => w.disconnect());
    this.film?.dispose();
    for (const { mesh } of this.panels) {
      (mesh.material.uniforms.uStill.value as Texture).dispose();
      mesh.material.dispose();
    }
    this.panels[0]?.mesh.geometry.dispose();
    this.shafts[0]?.mesh.geometry.dispose();
    for (const { mesh } of this.shafts) mesh.material.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  // ---- drawing

  frame(dt: number): void {
    if (!this.visible) {
      this.open = 0;
      return;
    }
    // Slow frames right after a resize say nothing about the scene.
    if (++this.frames > 20) this.governor.sample(dt * 1000);
    this.time += this.still ? 0 : dt;
    this.open = this.still ? 1 : damp(this.open, 1, 1.9, dt);
    this.at = this.still && !this.dragging ? this.goal : damp(this.at, this.goal, this.dragging ? 16 : 5.2, dt);

    const front = ((Math.round(this.at) % this.count) + this.count) % this.count;
    if (front !== this.front) {
      this.front = front;
      this.tell.front(front);
    }
    if (!this.dragging && Math.abs(this.at - this.goal) < 0.03) {
      if (this.settled !== front) {
        this.settled = front;
        this.tell.settle(front);
      }
    } else if (this.settled !== -1 && Math.abs(this.at - this.goal) > 0.3) {
      this.settled = -1;
      this.tell.leave();
    }

    this.arrange(dt);
    this.look.x = damp(this.look.x, this.pointing && !this.still ? this.pointer.x : 0, 2.6, dt);
    this.look.y = damp(this.look.y, this.pointing && !this.still ? this.pointer.y : 0, 2.6, dt);
    this.camera.position.set(this.look.x * 0.75, 0.1 + this.look.y * 0.35, this.distance);
    this.camera.lookAt(0, -0.04, -1.2);
    this.hovered = this.pointing && !this.dragging ? this.pick() : -1;
    this.host.style.cursor = this.dragging ? 'grabbing' : this.hovered !== -1 ? 'pointer' : 'grab';
    for (const { mesh, lean } of this.shafts) {
      mesh.rotation.z = lean + Math.sin(this.time * 0.35 + lean * 9) * 0.05 + this.look.x * 0.07;
      mesh.material.uniforms.uTime.value = this.time;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private arrange(dt: number): void {
    // The spiral arrives wound tight and opens out as the section comes in.
    const spread = 0.72 + 0.28 * this.open;
    const wind = (1 - this.open) * 1.6;
    this.panels.forEach((panel, i) => {
      const { mesh } = panel;
      const u = mesh.material.uniforms;
      const d = this.away(i, this.at);
      const near = clamp(1 - Math.abs(d));
      panel.light = damp(panel.light, Math.max(near, i === this.hovered ? 0.62 : 0), 9, dt);
      panel.lift = damp(panel.lift, i === this.hovered && near < 0.9 ? 1 : 0, 9, dt);
      const angle = d * STEP * spread + wind;
      const r = RADIUS + near * 0.42 * this.open + panel.lift * 0.3;
      mesh.position.set(
        Math.sin(angle) * r,
        d * RISE + Math.sin(this.time * 0.7 + i * 1.9) * 0.025 * (1 - near),
        Math.cos(angle) * r - RADIUS - 0.42,
      );
      mesh.rotation.y = angle;
      u.uLight.value = panel.light;
      // The two loose ends of the spiral meet out of sight.
      u.uFade.value = clamp((this.count / 2 - 0.5 - Math.abs(d)) / 2.2) * clamp(this.open * 2.4);
      u.uPlaying.value = damp(u.uPlaying.value as number, i === this.playing ? 1 : 0, 7, dt);
      (u.uDepth.value as Vector2).set(this.distance + 0.6, this.distance + RADIUS * 2.5);
      mesh.visible = (u.uFade.value as number) > 0.01;
    });
  }
}

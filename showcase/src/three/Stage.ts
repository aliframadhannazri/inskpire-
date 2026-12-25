import {
  ACESFilmicToneMapping,
  Group,
  Mesh,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Raycaster,
  Scene,
  ShaderMaterial,
  SpotLight,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { get, set } from '../state/store';
import { Backdrop } from './Backdrop';
import { additive } from './blending';
import { Dust } from './Dust';
import { buildEnvironment } from './environment';
import { Houses } from './houses/Houses';
import { Magazine } from './Magazine';
import { clamp, damp, lerp, smooth } from './math';
import { Moths } from './Moths';
import { RED, WINE } from './palette';
import { pickQuality, ResolutionGovernor } from './quality';
import { latticeFragment, planeVertex } from './shaders';

const FOV = 32;
const TAN = Math.tan((FOV * Math.PI) / 360);

interface Pose {
  position: Vector3;
  target: Vector3;
  /** How far the picture is pushed aside for text, as a share of the screen. */
  shift: Vector2;
}

const newPose = (): Pose => ({ position: new Vector3(), target: new Vector3(), shift: new Vector2() });

export interface StageElements {
  canvas: HTMLCanvasElement;
  heroText: HTMLElement;
  /** The section that slides up over the magazine. */
  feature: HTMLElement;
  bookPad: HTMLElement;
  /** Tall sections, each walking the camera round one shadow screen. */
  houses: HTMLElement[];
}

export class Stage {
  private readonly renderer: WebGLRenderer;
  /** The magazine's scene, and the air in front of the whole page. */
  private readonly scene = new Scene();
  private readonly air = new Scene();
  private readonly backdrop = new Backdrop();
  private readonly houses: Houses;
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  private readonly quality = pickQuality();
  private readonly magazine = new Magazine();
  private readonly moths = new Moths();
  private readonly dust: Dust;
  private readonly lattice: ShaderMaterial;
  private readonly heroGroup = new Group();
  private readonly key = new SpotLight('#ffe2b8', 0, 0, 0.5, 0.7, 1.4);
  private readonly rim = new PointLight('#ff9a6a', 0, 0, 1.5);
  private readonly pose = newPose();
  private readonly pointer = { x: 0, y: 0 };
  private readonly eased = { x: 0, y: 0 };
  private readonly raycaster = new Raycaster();
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly governor: ResolutionGovernor;
  private readonly el: StageElements;
  private width = 1;
  private height = 1;
  private aspect = 1;
  private scroll = 0;
  private last = 0;
  private time = 0;
  private odd = false;
  private open = 0;
  /** Scroll position at which the hero starts to leave, and at which it is covered. */
  private leaves = 0;
  private covered = Infinity;
  /** On a phone the magazine fits between the tagline and the last word of the headline. */
  private readonly room = { share: 0.47, shift: 0 };
  paused = false;

  constructor(el: StageElements) {
    this.el = el;
    this.renderer = new WebGLRenderer({ canvas: el.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.environment = buildEnvironment(this.renderer);
    this.governor = new ResolutionGovernor(() => this.applySize());

    this.lattice = new ShaderMaterial({
      vertexShader: planeVertex,
      fragmentShader: latticeFragment,
      ...additive,
      uniforms: { uTime: { value: 0 }, uStrength: { value: 1 }, uRed: { value: RED }, uWine: { value: WINE } },
    });
    const wall = new Mesh(new PlaneGeometry(14, 9), this.lattice);
    wall.position.set(0.4, 0.2, -3.2);
    wall.renderOrder = -2;
    this.heroGroup.add(wall, this.magazine.group);
    this.scene.add(this.heroGroup);

    this.houses = new Houses(this.el.houses, this.quality.shafts, this.scene.environment);
    this.dust = new Dust(this.quality.dust);
    this.air.add(this.dust.points, this.moths.group);
    this.air.environment = this.scene.environment;

    this.key.castShadow = this.quality.shadows;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.near = 2;
    this.key.shadow.camera.far = 18;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;
    this.key.position.set(-3.2, 4.4, 6.4);
    this.rim.position.set(3.4, 1.2, -1.8);
    this.scene.add(this.key, this.key.target, this.rim);

    this.bindPointer();
    this.measure();
    new ResizeObserver(() => this.measure()).observe(document.body);
  }

  async load(): Promise<void> {
    await Promise.all([this.magazine.loadCover(), this.moths.load(), this.backdrop.load()]);
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => undefined);
  }

  /** Fetches what the reader is about to need, once the first view is up. */
  preload(): void {
    this.magazine.loadPages();
    this.houses.preload();
  }

  turnOver(): void {
    this.magazine.turnOver();
  }

  faceReader(): void {
    this.magazine.faceReader();
  }

  // ---- camera ------------------------------------------------------------

  /** Distance that fits a box of w by h into the given share of the view. */
  private fit(w: number, h: number, shareW: number, shareH: number): number {
    return Math.max(h / (2 * TAN * shareH), w / (2 * TAN * this.aspect * shareW));
  }

  /** Frames the closed cover, or the open spread, as the magazine opens. */
  private frameBook(): void {
    const portrait = this.aspect < 0.9;
    const closed = portrait ? this.fit(2.1, 2.97, 0.7, this.room.share) : this.fit(2.1, 2.97, 0.5, 0.66);
    const open = portrait ? this.fit(4.2, 2.97, 0.94, 0.5) : this.fit(4.2, 2.97, 0.72, 0.72);
    this.pose.position.set(0, 0, lerp(closed, open, this.open));
    this.pose.target.set(0, 0, 0);
    this.pose.shift.set(portrait ? 0 : -0.03 * (1 - this.open), portrait ? this.room.shift : 0.012);
  }

  measure(): void {
    this.width = this.el.canvas.clientWidth || innerWidth;
    this.height = this.el.canvas.clientHeight || innerHeight;
    this.aspect = this.width / this.height;
    this.camera.aspect = this.aspect;
    const top = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
    this.covered = top(this.el.feature);
    this.leaves = Math.max(0, this.covered - this.height);
    const from = this.el.heroText.getBoundingClientRect().bottom + window.scrollY + 14;
    const to = this.height - 116 - this.width * 0.16;
    this.room.share = clamp((to - from) / this.height, 0.3, 0.5);
    this.room.shift = 0.5 - (from + to) / 2 / this.height;
    this.backdrop.measure(this.width, this.height);
    this.houses.measure(this.width, this.height);
    this.applySize();
  }

  private applySize(): void {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality.maxDpr) * this.governor.scale);
    this.renderer.setSize(this.width, this.height, false);
  }

  // ---- pointer -----------------------------------------------------------

  private bindPointer(): void {
    addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / this.width) * 2 - 1;
      this.pointer.y = (e.clientY / this.height) * 2 - 1;
    }, { passive: true });

    const aim = (e: PointerEvent) => {
      this.raycaster.setFromCamera(new Vector2((e.clientX / this.width) * 2 - 1, 1 - (e.clientY / this.height) * 2), this.camera);
      return this.raycaster;
    };
    const drag = (
      pad: HTMLElement,
      start: (e: PointerEvent) => void,
      move: (e: PointerEvent, dx: number, dy: number) => void,
      end: (e: PointerEvent, travelled: number) => void,
    ) => {
      let id = -1;
      let x = 0;
      let y = 0;
      let travelled = 0;
      pad.addEventListener('pointerdown', (e) => {
        if (id !== -1 || e.button !== 0) return;
        id = e.pointerId;
        [x, y, travelled] = [e.clientX, e.clientY, 0];
        pad.setPointerCapture(id);
        start(e);
      });
      pad.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const dx = (e.clientX - x) / this.width;
        const dy = (e.clientY - y) / this.height;
        travelled += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
        [x, y] = [e.clientX, e.clientY];
        move(e, dx * 60 * Math.min(1, this.aspect), dy * 60);
      });
      const stop = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        id = -1;
        end(e, e.type === 'pointercancel' ? Infinity : travelled);
      };
      pad.addEventListener('pointerup', stop);
      pad.addEventListener('pointercancel', stop);
    };

    drag(
      this.el.bookPad,
      (e) => this.magazine.grab(aim(e)),
      (e, dx, dy) => (this.magazine.dragging === 'page' ? this.magazine.dragPage(aim(e)) : this.magazine.rotateBy(dx, dy)),
      (e, travelled) => {
        const tapped = travelled < 6;
        const hit = tapped ? this.magazine.hit(aim(e)) : null;
        this.magazine.release();
        if (!tapped || !hit) return;
        // A tap turns the page on whichever side was tapped.
        const forward = hit.point.x >= 0 || get('leaf') === 0;
        set('leaf', clamp(get('leaf') + (forward ? 1 : -1), 0, 6));
        this.magazine.faceReader();
      },
    );
  }

  // ---- frame -------------------------------------------------------------

  /** Called once per animation frame by the page's single loop. */
  frame(now: number, scroll: number): void {
    const ms = now - this.last;
    const moving = Math.abs(scroll - this.scroll) > 0.1;
    // Past the magazine only slow things move, which half the frames can carry while the page is still.
    this.odd = !this.odd;
    if (this.paused || (this.odd && !moving && scroll > this.covered)) return;
    this.last = now;
    this.scroll = scroll;
    if (moving || scroll <= this.covered) this.governor.sample(ms);
    this.render(Math.min(ms / 1000, 0.05));
  }

  render(dt: number): void {
    this.time += dt;
    const { time, still } = this;

    this.eased.x = damp(this.eased.x, this.pointer.x, 3.2, dt);
    this.eased.y = damp(this.eased.y, this.pointer.y, 3.2, dt);

    this.frameBook();
    const parallax = still ? 0 : 0.16;
    this.camera.position.copy(this.pose.position);
    this.camera.position.x += this.eased.x * parallax;
    this.camera.position.y -= this.eased.y * parallax * 0.6;
    this.camera.lookAt(this.pose.target);
    this.camera.setViewOffset(
      this.width,
      this.height,
      -this.pose.shift.x * this.width,
      this.pose.shift.y * this.height,
      this.width,
      this.height,
    );
    this.camera.updateMatrixWorld();

    // Magazine: drops out of the way as the reader steps past it.
    const leaving = clamp((this.scroll - this.leaves) / this.height);
    this.heroGroup.visible = leaving < 1;
    if (this.heroGroup.visible) {
      if (leaving > 0.55 && get('leaf') > 0) set('leaf', 0);
      this.magazine.update(dt, this.eased, still);
      this.open = damp(this.open, this.magazine.openness, 3.4, dt);
      const e = smooth(leaving);
      this.magazine.group.position.set(-1.4 * e, -3.6 * e, 1.2 * e);
      this.magazine.group.rotation.x -= e * 0.7;
      this.lattice.uniforms.uTime.value = still ? 4 : time;
      this.lattice.uniforms.uStrength.value = 0.18 * (1 - e);
    }

    // The key and rim lights belong to the magazine.
    const power = 1 - smooth(leaving);
    this.key.intensity = 58 * power;
    this.rim.intensity = 26 * power;

    // Smaller past the headline, so they never sit across a line of text.
    this.moths.update(time, dt, { x: this.eased.x, y: -this.eased.y }, still, 1 - 0.55 * smooth(leaving));
    this.backdrop.update(still ? 4 : time, dt, this.scroll, still ? { x: 0, y: 0 } : this.eased);
    const rise = still ? 0 : (this.scroll / this.height) * 2.6;
    this.dust.update(time, this.camera.position, this.key.target.position, 0.5, this.height * this.renderer.getPixelRatio(), rise);

    if (this.quality.shadows && this.heroGroup.visible && this.magazine.needsShadow) {
      this.renderer.shadowMap.needsUpdate = true;
      this.magazine.needsShadow = false;
    }

    this.renderer.setScissorTest(false);
    this.renderer.clear();
    this.backdrop.render(this.renderer);
    if (this.heroGroup.visible) {
      // The next section slides over the magazine like a sheet, so cut it off at the seam.
      const seam = Math.min(1, this.backdrop.seam) * this.height;
      this.renderer.setScissorTest(true);
      this.renderer.setScissor(0, this.height - seam, this.width, seam);
      this.renderer.render(this.scene, this.camera);
      this.renderer.setScissorTest(false);
    }
    this.houses.frame(this.renderer, time, dt, this.scroll, still ? { x: 0, y: 0 } : this.eased, still);
    this.renderer.render(this.air, this.camera);
  }

  /** 0 when the magazine is shut, 1 when a spread is lying open. */
  get openness(): number {
    return this.open;
  }
}

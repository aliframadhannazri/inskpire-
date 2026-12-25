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
import { CHAMBERS } from '../data/content';
import { get, set } from '../state/store';
import type { MerchId } from '../types';
import { additive } from './blending';
import { Chamber } from './Chamber';
import { Dust } from './Dust';
import { buildEnvironment } from './environment';
import { Magazine } from './Magazine';
import { clamp, damp, lerp, smooth } from './math';
import { Moths } from './Moths';
import { GOLD, OXBLOOD } from './palette';
import { pickQuality, ResolutionGovernor } from './quality';
import { latticeFragment, planeVertex } from './shaders';
import { Turntable, type HotspotView } from './Turntable';

const FOV = 32;
const TAN = Math.tan((FOV * Math.PI) / 360);

/** Three houses set along a bend, so leaving one brings the next into view. */
const SITES: { position: Vector3; yaw: number; from: number; to: number; side: 1 | -1 }[] = [
  { position: new Vector3(-6, 0, -20), yaw: 0.26, from: -0.36, to: 0.3, side: 1 },
  { position: new Vector3(7, 0, -46), yaw: -0.3, from: 0.36, to: -0.32, side: -1 },
  { position: new Vector3(-5, 0, -72), yaw: 0.24, from: -0.34, to: 0.34, side: 1 },
];
const TABLE = new Vector3(4, 0, -98);

interface Pose {
  position: Vector3;
  target: Vector3;
  /** How far the picture is pushed aside for text, as a share of the screen. */
  shift: Vector2;
}

interface Track {
  element: HTMLElement;
  start: number;
  end: number;
  pose: (p: number, out: Pose) => void;
}

const newPose = (): Pose => ({ position: new Vector3(), target: new Vector3(), shift: new Vector2() });

export interface StageElements {
  canvas: HTMLCanvasElement;
  hero: HTMLElement;
  threshold: HTMLElement;
  chambers: [HTMLElement, HTMLElement, HTMLElement];
  merch: HTMLElement;
  bookPad: HTMLElement;
  tablePad: HTMLElement;
  onHotspots: (views: HotspotView[]) => void;
}

export class Stage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  private readonly quality = pickQuality();
  private readonly magazine = new Magazine();
  private readonly moths = new Moths();
  private readonly chambers: Chamber[];
  private readonly table: Turntable;
  private readonly dust: Dust;
  private readonly lattice: ShaderMaterial;
  private readonly heroGroup = new Group();
  private readonly key = new SpotLight('#ffe2b8', 0, 0, 0.5, 0.7, 1.4);
  private readonly rim = new PointLight('#ff9a6a', 0, 0, 1.5);
  private readonly lamp = new PointLight('#ffc27a', 0, 14, 1.35);
  private readonly tracks: Track[] = [];
  private readonly pose = newPose();
  private readonly poseA = newPose();
  private readonly poseB = newPose();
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
  private open = 0;
  private lastPage = Infinity;
  /** On a phone the turntable scrolls with its section; this is its resting offset. */
  private tableRise = 0;
  private tableStart = 0;
  private spotsOn = false;
  paused = false;

  constructor(el: StageElements) {
    this.el = el;
    this.renderer = new WebGLRenderer({ canvas: el.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.environment = buildEnvironment(this.renderer);
    this.governor = new ResolutionGovernor(() => this.applySize());

    this.lattice = new ShaderMaterial({
      vertexShader: planeVertex,
      fragmentShader: latticeFragment,
      ...additive,
      uniforms: { uTime: { value: 0 }, uStrength: { value: 1 }, uGold: { value: GOLD }, uOxblood: { value: OXBLOOD } },
    });
    const wall = new Mesh(new PlaneGeometry(14, 9), this.lattice);
    wall.position.set(0.4, 0.2, -3.2);
    wall.renderOrder = -2;
    this.heroGroup.add(wall, this.magazine.group, this.moths.group);
    this.scene.add(this.heroGroup);

    this.chambers = CHAMBERS.map((data, i) => new Chamber(data, SITES[i].position, SITES[i].yaw, this.quality.shafts));
    this.chambers.forEach((c) => this.scene.add(c.group));
    this.table = new Turntable(TABLE, this.quality.reliefSegments);
    this.scene.add(this.table.group);
    this.dust = new Dust(this.quality.dust);
    this.scene.add(this.dust.points);

    this.key.castShadow = this.quality.shadows;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.near = 2;
    this.key.shadow.camera.far = 18;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;
    this.scene.add(this.key, this.key.target, this.rim, this.lamp);

    this.buildTracks();
    this.bindPointer();
    this.measure();
    new ResizeObserver(() => this.measure()).observe(document.body);
  }

  async load(): Promise<void> {
    await Promise.all([this.magazine.loadCover(), this.moths.load()]);
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => undefined);
  }

  /** Fetches what the reader is about to need, once the first view is up. */
  preload(): void {
    this.chambers[0].load();
    this.magazine.loadPages();
    this.table.load('pin');
  }

  loadItem(id: MerchId): void {
    this.table.load(id);
  }

  turnOver(): void {
    this.magazine.turnOver();
  }

  faceReader(): void {
    this.magazine.faceReader();
  }

  showSide(side: 'front' | 'back'): void {
    this.table.show(side);
  }

  // ---- camera ------------------------------------------------------------

  /** Distance that fits a box of w by h into the given share of the view. */
  private fit(w: number, h: number, shareW: number, shareH: number): number {
    return Math.max(h / (2 * TAN * shareH), w / (2 * TAN * this.aspect * shareW));
  }

  private buildTracks(): void {
    const portrait = () => this.aspect < 0.9;
    const book = (out: Pose) => {
      const closed = portrait() ? this.fit(2.1, 2.97, 0.76, 0.56) : this.fit(2.1, 2.97, 0.5, 0.66);
      const open = portrait() ? this.fit(4.2, 2.97, 0.94, 0.5) : this.fit(4.2, 2.97, 0.72, 0.72);
      out.position.set(0, 0, lerp(closed, open, this.open));
      out.target.set(0, 0, 0);
      out.shift.set(portrait() ? 0 : -0.03 * (1 - this.open), portrait() ? 0.01 : 0.012);
    };
    this.tracks.push(
      { element: this.el.hero, start: 0, end: 0, pose: (_, out) => book(out) },
      {
        element: this.el.threshold,
        start: 0,
        end: 0,
        pose: (p, out) => {
          out.position.set(1.4 - p * 1.6, 1.1 - p * 0.3, 2.2 - p * 5);
          out.target.set(-6, 0.1, -20);
          out.shift.set(portrait() ? 0 : -0.2, portrait() ? 0.18 : 0.04);
        },
      },
      ...this.el.chambers.map((element, i): Track => {
        const site = SITES[i];
        return {
          element,
          start: 0,
          end: 0,
          pose: (p, out) => {
            const angle = site.yaw + lerp(site.from, site.to, p);
            const near = portrait() ? this.fit(6.2, 4.13, 1.28, 0.62) : Math.max(8.4, this.fit(6.2, 4.13, 0.72, 0.8));
            const r = near * (1.16 - 0.2 * Math.sin(p * Math.PI));
            out.position.set(site.position.x + Math.sin(angle) * r, 0.05 + 0.5 * p, site.position.z + Math.cos(angle) * r);
            out.target.set(site.position.x, portrait() ? 0 : 0.12, site.position.z);
            if (portrait()) out.shift.set(0, 0.17);
            else out.shift.set(0.198 * site.side, 0);
          },
        };
      }),
      {
        element: this.el.merch,
        start: 0,
        end: 0,
        pose: (p, out) => {
          const d = portrait() ? this.fit(2.7, 3.9, 0.82, 0.56) : this.fit(3, 4.1, 0.5, 0.84);
          out.position.set(TABLE.x + 0.5 - p, 0.5, TABLE.z + d);
          out.target.set(TABLE.x, -0.2, TABLE.z);
          if (portrait()) out.shift.set(0, this.tableRise + Math.max(0, this.scroll - this.tableStart) / this.height);
          else out.shift.set(0.035, 0);
        },
      },
    );
  }

  measure(): void {
    this.width = this.el.canvas.clientWidth || innerWidth;
    this.height = this.el.canvas.clientHeight || innerHeight;
    this.aspect = this.width / this.height;
    this.camera.aspect = this.aspect;
    for (const track of this.tracks) {
      const box = track.element.getBoundingClientRect();
      const top = box.top + window.scrollY;
      track.start = top;
      track.end = Math.max(top, top + box.height - this.height);
    }
    const last = this.tracks[this.tracks.length - 1];
    this.lastPage = last.end + this.height;
    const pad = this.el.tablePad.getBoundingClientRect();
    this.tableStart = last.start;
    this.tableRise = 0.5 - (pad.top + window.scrollY + pad.height / 2 - last.start) / this.height;
    this.applySize();
  }

  private applySize(): void {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality.maxDpr) * this.governor.scale);
    this.renderer.setSize(this.width, this.height, false);
  }

  private solve(y: number): void {
    let i = this.tracks.length - 1;
    while (i > 0 && y < this.tracks[i].start) i--;
    const a = this.tracks[i];
    const b = this.tracks[i + 1];
    a.pose(clamp((y - a.start) / Math.max(1, a.end - a.start)), this.poseA);
    if (b && y > a.end) {
      const t = smooth((y - a.end) / Math.max(1, b.start - a.end));
      b.pose(0, this.poseB);
      this.pose.position.lerpVectors(this.poseA.position, this.poseB.position, t);
      this.pose.target.lerpVectors(this.poseA.target, this.poseB.target, t);
      this.pose.shift.lerpVectors(this.poseA.shift, this.poseB.shift, t);
      // Swing wide between houses rather than cutting through a wall.
      if (i >= 2) this.pose.position.y += Math.sin(t * Math.PI) * 0.7;
    } else {
      this.pose.position.copy(this.poseA.position);
      this.pose.target.copy(this.poseA.target);
      this.pose.shift.copy(this.poseA.shift);
    }
  }

  /** 1 while a section is on stage, fading over the viewport either side of it. */
  private presence(track: Track, reach = 1): number {
    const h = this.height * reach;
    if (this.scroll < track.start) return clamp(1 - (track.start - this.scroll) / h);
    if (this.scroll > track.end) return clamp(1 - (this.scroll - track.end) / h);
    return 1;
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
    drag(
      this.el.tablePad,
      () => (this.table.dragging = true),
      (_, dx, dy) => this.table.spinBy(dx, dy),
      () => (this.table.dragging = false),
    );
  }

  // ---- frame -------------------------------------------------------------

  /** Called once per animation frame by the page's single loop. */
  frame(now: number, scroll: number): void {
    const ms = now - this.last;
    this.last = now;
    this.scroll = scroll;
    // Nothing to draw once solid sections cover the canvas.
    const covered = scroll > this.lastPage;
    this.el.canvas.style.visibility = covered ? 'hidden' : 'visible';
    if (covered) this.clearSpots();
    if (covered || this.paused) return;
    this.governor.sample(ms);
    this.render(Math.min(ms / 1000, 0.05));
  }

  render(dt: number): void {
    this.time += dt;
    const { time, still } = this;
    const [hero, , ...rest] = this.tracks;
    const houses = rest.slice(0, 3);
    const merch = rest[3];

    this.eased.x = damp(this.eased.x, this.pointer.x, 3.2, dt);
    this.eased.y = damp(this.eased.y, this.pointer.y, 3.2, dt);

    this.solve(this.scroll);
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
    const leaving = clamp((this.scroll - hero.end) / this.height);
    this.heroGroup.visible = leaving < 1;
    if (this.heroGroup.visible) {
      if (leaving > 0.55 && get('leaf') > 0) set('leaf', 0);
      this.magazine.update(dt, this.eased, still);
      this.open = damp(this.open, this.magazine.openness, 3.4, dt);
      const e = smooth(leaving);
      this.magazine.group.position.set(-1.4 * e, -3.6 * e, 1.2 * e);
      this.magazine.group.rotation.x -= e * 0.7;
      this.moths.update(time, dt, { x: this.eased.x, y: -this.eased.y }, still);
      this.moths.group.position.y = e * 1.5;
      this.lattice.uniforms.uTime.value = still ? 4 : time;
      this.lattice.uniforms.uStrength.value = 1 - e;
    }

    // Houses share one lamp: the brightest neighbour wins it.
    let brightest = 0;
    let holder = 0;
    const beats = get('beats');
    this.chambers.forEach((chamber, i) => {
      const nearness = this.presence(houses[i], i === 0 ? 1.8 : 0.95);
      const glow = chamber.update(time, dt, nearness, beats[i], still);
      if (glow > brightest) [brightest, holder] = [glow, i];
      if (nearness > 0) this.chambers[Math.min(i + 1, 2)].load();
    });
    this.lamp.position.copy(this.chambers[holder].lamp);
    this.lamp.intensity = brightest * (34 + Math.sin(time * 7.3) * Math.sin(time * 3.1) * 2.4);

    const onTable = this.presence(merch, 0.9);
    this.table.update(dt, onTable > 0, still);
    if (this.presence(houses[2]) > 0) this.table.load('pin');

    // One key and one rim light, carried from the magazine to the turntable.
    const heroLight = 1 - smooth(leaving);
    const atTable = onTable > 0;
    if (atTable) {
      this.key.position.set(TABLE.x - 3.4, 4.6, TABLE.z + 5.2);
      this.key.target.position.set(TABLE.x, -0.3, TABLE.z);
      this.rim.position.set(TABLE.x + 2.8, 1.6, TABLE.z - 2.4);
    } else {
      this.key.position.set(-3.2, 4.4, 6.4);
      this.key.target.position.set(0, 0, 0);
      this.rim.position.set(3.4, 1.2, -1.8);
    }
    const power = atTable ? smooth(onTable) : heroLight;
    this.key.intensity = 58 * power;
    this.rim.intensity = 26 * power;
    

    const light = brightest > 0.02 ? this.lamp.position : this.key.target.position;
    this.dust.update(time, this.camera.position, light, brightest > 0.02 ? 0.5 + brightest * 0.8 : 0.5, this.height * this.renderer.getPixelRatio());

    if (this.quality.shadows && (atTable || (this.heroGroup.visible && this.magazine.needsShadow))) {
      this.renderer.shadowMap.needsUpdate = true;
      this.magazine.needsShadow = false;
    }
    this.renderer.render(this.scene, this.camera);
    // Labels only while the turntable has the screen, never over the next section.
    const near = this.height * 0.35;
    if (this.scroll > merch.start - near && this.scroll < merch.end + near) {
      this.spotsOn = true;
      this.el.onHotspots(this.table.hotspots(this.camera));
    } else this.clearSpots();
  }

  private clearSpots(): void {
    if (!this.spotsOn) return;
    this.spotsOn = false;
    this.el.onHotspots([]);
  }

  /** 0 when the magazine is shut, 1 when a spread is lying open. */
  get openness(): number {
    return this.open;
  }
}

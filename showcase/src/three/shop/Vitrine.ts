import { DirectionalLight, Group, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { buildEnvironment } from '../environment';
import { clamp, damp, lerp, smooth } from '../math';
import { pickQuality } from '../quality';
import type { Use } from './inuse';
import { BUILDERS, type ModelId } from './models';

/** How each piece is first shown: its size, the height it is seen from and its resting turn. */
const VIEW: Record<ModelId, { width: number; height: number; tilt: number; yaw: number }> = {
  magazine: { width: 2.5, height: 3.1, tilt: 0.06, yaw: -0.42 },
  next: { width: 2.5, height: 3.1, tilt: 0.06, yaw: 0.42 },
  later: { width: 2.5, height: 3.1, tilt: 0.06, yaw: -0.36 },
  pin: { width: 2.62, height: 1.62, tilt: 0.05, yaw: 0.3 },
  diary: { width: 2.5, height: 3.45, tilt: 0.16, yaw: 0.5 },
  candle: { width: 2.6, height: 2.95, tilt: 0.24, yaw: 0 },
  pen: { width: 2.95, height: 3.05, tilt: 0.12, yaw: -0.3 },
  jacket: { width: 2.5, height: 3, tilt: 0.04, yaw: -0.38 },
  mirror: { width: 1.6, height: 3.05, tilt: 0.04, yaw: 0.36 },
  wave: { width: 5, height: 2.1, tilt: 0.42, yaw: 0.3 },
  emblem: { width: 3.8, height: 3.8, tilt: 0.05, yaw: 0 },
};

/** The same, while a piece is being used, with how far it rocks, how many seconds the change takes and the extra room its parts need on the way. */
const IN_USE: Partial<Record<ModelId, { width: number; height: number; tilt: number; yaw: number; y: number; sway: number; time: number; room?: number }>> = {
  diary: { width: 3.9, height: 3.95, tilt: 0.5, yaw: 0.1, y: 0.12, sway: 0.1, time: 2.2, room: 1.1 },
  candle: { width: 3.2, height: 3.05, tilt: 0.24, yaw: 0, y: -0.2, sway: 0.12, time: 2.4, room: 1.2 },
  pen: { width: 3, height: 3.15, tilt: 0.1, yaw: 0, y: -0.08, sway: 0.06, time: 3.4, room: 0.5 },
  jacket: { width: 2.6, height: 3.5, tilt: 0.05, yaw: 0.24, y: 0.08, sway: 0.24, time: 2 },
  mirror: { width: 1.6, height: 3.05, tilt: 0.04, yaw: 0, y: 0, sway: 0.52, time: 1.1 },
};

const FOV = 20;
const TAN = Math.tan((FOV * Math.PI) / 360);

/** Pieces that turn by themselves, in radians a second. */
const SPIN: Partial<Record<ModelId, number>> = { emblem: 0.24 };

type Tick = (dt: number, levels: Float32Array | null) => void;

interface Piece {
  id: ModelId;
  figure: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  model: Group | null;
  requested: boolean;
  visible: boolean;
  width: number;
  height: number;
  yaw: number;
  pitch: number;
  velocity: number;
  idle: number;
  phase: number;
  dragging: boolean;
  dirty: boolean;
  /** Whether it should be in use, and how far along the change is. */
  using: boolean;
  t: number;
  /** The turn it is heading for after a change, until the reader takes hold. */
  aim: number | null;
  glow: HTMLElement | null;
}

/**
 * The collection. One renderer draws every piece in turn and hands each picture
 * to a plain canvas in the page, so the pieces scroll exactly with the text.
 */
export class Vitrine {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.5, 40);
  private readonly pieces: Piece[];
  private readonly columns: number;
  private readonly dpr: number;
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly size = { w: 0, h: 0 };
  private odd = false;
  /** What the podcast sounds like right now, or null while it is quiet. */
  sound: () => Float32Array | null = () => null;

  constructor(figures: HTMLElement[]) {
    const quality = pickQuality();
    this.columns = quality.shadows ? 150 : 100;
    this.dpr = Math.min(devicePixelRatio, quality.maxDpr);
    this.renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.setClearColor(0x000000, 0);
    this.scene.environment = buildEnvironment(this.renderer, 0.82);
    const key = new DirectionalLight('#fff6ea', 2.7);
    key.position.set(-3, 4, 6);
    const rim = new DirectionalLight('#ffe2cc', 1.6);
    rim.position.set(5, 2, -4);
    this.scene.add(key, rim);

    this.pieces = figures.map((figure, i) => this.mount(figure, i));
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const piece = this.pieces.find((p) => p.figure === e.target);
        if (!piece) continue;
        piece.visible = e.isIntersecting;
        piece.dirty = true;
        if (e.isIntersecting) this.load(piece);
      }
    }, { rootMargin: '30% 0px' });
    const sized = new ResizeObserver(() => this.pieces.forEach((p) => this.measure(p)));
    for (const p of this.pieces) {
      seen.observe(p.figure);
      sized.observe(p.figure);
    }
  }

  private mount(figure: HTMLElement, i: number): Piece {
    const id = figure.dataset.model as ModelId;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not available');
    canvas.setAttribute('aria-hidden', 'true');
    figure.append(canvas);
    const piece: Piece = {
      id, figure, canvas, ctx, model: null, requested: false, visible: false, width: 0, height: 0,
      yaw: VIEW[id].yaw, pitch: 0, velocity: 0, idle: 0, phase: i * 1.7, dragging: false, dirty: true,
      using: false, t: 0, aim: null, glow: figure.parentElement?.querySelector<HTMLElement>('.ware-glow') ?? null,
    };
    figure.addEventListener('use', () => this.use(piece));
    let pointer = -1;
    let x = 0;
    let y = 0;
    let travel = 0;
    figure.addEventListener('pointerdown', (e) => {
      if (pointer !== -1 || e.button !== 0 || !piece.model) return;
      pointer = e.pointerId;
      [x, y] = [e.clientX, e.clientY];
      figure.setPointerCapture(pointer);
      piece.dragging = true;
      piece.aim = null;
      travel = 0;
      piece.velocity = 0;
    });
    figure.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pointer) return;
      travel += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
      const turn = ((e.clientX - x) / Math.max(200, piece.width)) * Math.PI * 1.25;
      piece.yaw += turn;
      piece.velocity = turn * 60;
      if (e.pointerType === 'mouse') piece.pitch = clamp(piece.pitch + ((e.clientY - y) / 420) * 1.2, -0.5, 0.6);
      [x, y] = [e.clientX, e.clientY];
      piece.idle = 0;
      piece.dirty = true;
    });
    const stop = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = -1;
      piece.dragging = false;
      piece.velocity = clamp(piece.velocity, -7, 7);
    };
    figure.addEventListener('pointerup', (e) => {
      if (e.pointerId === pointer && travel < 8) figure.dispatchEvent(new Event('tap'));
      stop(e);
    });
    figure.addEventListener('pointercancel', stop);
    figure.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      piece.aim = null;
      piece.velocity = e.key === 'ArrowRight' ? 2.4 : -2.4;
      piece.idle = 0;
      piece.dirty = true;
    });
    return piece;
  }

  /** Starts the change to or from being used, turning the short way round to its best side. */
  private use(piece: Piece): void {
    const view = IN_USE[piece.id];
    if (!view) return;
    piece.using = piece.figure.dataset.using === 'true';
    const goal = piece.using ? view.yaw : VIEW[piece.id].yaw;
    piece.aim = goal + Math.round((piece.yaw - goal) / (Math.PI * 2)) * Math.PI * 2;
    piece.velocity = 0;
    piece.dirty = true;
    if (!this.still) return;
    piece.t = piece.using ? 1 : 0;
    piece.yaw = piece.aim;
    piece.aim = null;
    this.pose(piece, 60);
  }

  private pose(piece: Piece, dt: number): void {
    const use = piece.model?.userData.use as Use | undefined;
    use?.(piece.t, dt);
    if (piece.glow) piece.glow.style.opacity = String(piece.model?.userData.glow ?? 0);
  }

  private load(piece: Piece): void {
    if (piece.requested) return;
    piece.requested = true;
    BUILDERS[piece.id](this.columns)
      .then(async (model) => {
        model.visible = true;
        await this.renderer.compileAsync(model, this.camera, this.scene);
        piece.model = model;
        model.visible = false;
        this.scene.add(model);
        this.measure(piece);
        this.use(piece);
        this.draw(piece);
        piece.figure.classList.add('is-3d');
      })
      // The still picture stays in place.
      .catch((error) => console.warn(`${piece.id} stays a still picture.`, error));
  }

  private measure(piece: Piece): void {
    const { clientWidth: w, clientHeight: h } = piece.canvas;
    if (!w || (w === piece.width && h === piece.height)) return;
    piece.width = w;
    piece.height = h;
    piece.canvas.width = Math.round(w * this.dpr);
    piece.canvas.height = Math.round(h * this.dpr);
    piece.dirty = true;
  }

  private draw(piece: Piece): void {
    const { model, canvas } = piece;
    if (!model || !canvas.width) return;
    const rest = VIEW[piece.id];
    const used = IN_USE[piece.id];
    const k = smooth(piece.t);
    const mix = (a: number, b: number | undefined) => lerp(a, b ?? a, k);
    const room = (used?.room ?? 0) * Math.sin(Math.PI * piece.t ** 0.75);
    const view = { width: mix(rest.width, used?.width), height: mix(rest.height, used?.height) + room, tilt: mix(rest.tilt, used?.tilt) };
    if (canvas.width > this.size.w || canvas.height > this.size.h) {
      this.size.w = Math.max(this.size.w, canvas.width);
      this.size.h = Math.max(this.size.h, canvas.height);
      this.renderer.setSize(this.size.w, this.size.h, false);
    }
    const aspect = canvas.width / canvas.height;
    // Leaves room for the part of the model that swings towards the reader.
    const distance = Math.max(view.height / (2 * TAN * 0.97), view.width / (2 * TAN * aspect * 0.97)) + 0.5;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, Math.sin(view.tilt) * distance, Math.cos(view.tilt) * distance);
    this.camera.lookAt(0, 0, 0);
    const sway = this.still || SPIN[piece.id] ? 0 : Math.sin(piece.phase) * mix(0.2, used?.sway) * clamp(piece.idle / 2);
    model.rotation.set(piece.pitch, piece.yaw + sway, 0);
    model.position.y = mix(0, used?.y);
    model.visible = true;
    this.renderer.setViewport(0, 0, canvas.width, canvas.height);
    this.renderer.setScissor(0, 0, canvas.width, canvas.height);
    this.renderer.setScissorTest(true);
    this.renderer.render(this.scene, this.camera);
    model.visible = false;
    piece.ctx.clearRect(0, 0, canvas.width, canvas.height);
    piece.ctx.drawImage(this.renderer.domElement, 0, this.size.h - canvas.height, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    piece.dirty = false;
  }

  frame(dt: number): void {
    this.odd = !this.odd;
    const levels = this.sound();
    for (const piece of this.pieces) {
      if (!piece.visible || !piece.model) continue;
      const spinning = piece.dragging || Math.abs(piece.velocity) > 0.02;
      if (!piece.dragging) {
        piece.velocity *= Math.exp(-2.4 * dt);
        piece.yaw += piece.velocity * dt;
        if (Math.abs(piece.pitch) > 0.001) {
          piece.pitch = damp(piece.pitch, 0, 1.6, dt);
          piece.dirty = true;
        }
        if (!spinning) {
          piece.idle += dt;
          piece.phase += dt * 0.55 * clamp(piece.idle / 2);
        }
      }
      const used = IN_USE[piece.id];
      let busy = false;
      if (used && !this.still) {
        const goal = piece.using ? 1 : 0;
        busy = piece.t !== goal;
        // Putting things back is quicker than taking them out.
        if (busy) piece.t = piece.using ? Math.min(1, piece.t + dt / used.time) : Math.max(0, piece.t - (dt * 1.5) / used.time);
        if (busy || piece.t) this.pose(piece, dt);
        busy ||= Boolean((piece.model.userData.busy as (() => boolean) | undefined)?.());
        if (piece.aim !== null) {
          piece.yaw = damp(piece.yaw, piece.aim, 3.2, dt);
          if (Math.abs(piece.yaw - piece.aim) < 0.002) piece.aim = null;
        }
      }
      const tick = piece.model.userData.tick as Tick | undefined;
      const heard = piece.id === 'wave' ? levels : null;
      if (!this.still || heard) tick?.(dt, heard);
      if (!this.still) piece.yaw += (SPIN[piece.id] ?? 0) * dt;
      // A piece at rest only sways, which half the frames can carry.
      if (spinning || busy || heard || piece.dirty || (!this.still && this.odd)) this.draw(piece);
    }
  }
}

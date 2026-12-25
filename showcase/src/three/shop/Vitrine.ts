import { DirectionalLight, Group, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { buildEnvironment } from '../environment';
import { clamp, damp } from '../math';
import { pickQuality } from '../quality';
import { BUILDERS, type ModelId } from './models';

/** How each piece is first shown: its size, the height it is seen from and its resting turn. */
const VIEW: Record<ModelId, { width: number; height: number; tilt: number; yaw: number }> = {
  magazine: { width: 2.5, height: 3.1, tilt: 0.06, yaw: -0.42 },
  next: { width: 2.5, height: 3.1, tilt: 0.06, yaw: 0.42 },
  later: { width: 2.5, height: 3.1, tilt: 0.06, yaw: -0.36 },
  pin: { width: 2.62, height: 1.62, tilt: 0.05, yaw: 0.3 },
  diary: { width: 2.5, height: 3.45, tilt: 0.16, yaw: 0.5 },
  candle: { width: 3.1, height: 2.5, tilt: 0.24, yaw: 0 },
  pen: { width: 2.95, height: 3.05, tilt: 0.12, yaw: -0.3 },
  jacket: { width: 2.5, height: 3, tilt: 0.04, yaw: -0.38 },
  mirror: { width: 1.6, height: 3.05, tilt: 0.04, yaw: 0.36 },
  wave: { width: 5, height: 2.1, tilt: 0.42, yaw: 0.3 },
  emblem: { width: 3.8, height: 3.8, tilt: 0.05, yaw: 0 },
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
    };
    let pointer = -1;
    let x = 0;
    let y = 0;
    figure.addEventListener('pointerdown', (e) => {
      if (pointer !== -1 || e.button !== 0 || !piece.model) return;
      pointer = e.pointerId;
      [x, y] = [e.clientX, e.clientY];
      figure.setPointerCapture(pointer);
      piece.dragging = true;
      piece.velocity = 0;
    });
    figure.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pointer) return;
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
    figure.addEventListener('pointerup', stop);
    figure.addEventListener('pointercancel', stop);
    figure.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      piece.velocity = e.key === 'ArrowRight' ? 2.4 : -2.4;
      piece.idle = 0;
      piece.dirty = true;
    });
    return piece;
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
    const view = VIEW[piece.id];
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
    const sway = this.still || SPIN[piece.id] ? 0 : Math.sin(piece.phase) * 0.2 * clamp(piece.idle / 2);
    model.rotation.set(piece.pitch, piece.yaw + sway, 0);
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
      const tick = piece.model.userData.tick as Tick | undefined;
      const heard = piece.id === 'wave' ? levels : null;
      if (!this.still || heard) tick?.(dt, heard);
      if (!this.still) piece.yaw += (SPIN[piece.id] ?? 0) * dt;
      // A piece at rest only sways, which half the frames can carry.
      if (spinning || heard || piece.dirty || (!this.still && this.odd)) this.draw(piece);
    }
  }
}

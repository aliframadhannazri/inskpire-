import {
  AmbientLight,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  FrontSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { H, Leaf, W } from './Leaf';
import { clamp, damp, lerp } from './math';

const DEPTH = 0.16;
const FOV = 30;
const TAN = Math.tan((FOV * Math.PI) / 360);
/** Leaves on each side of the open spread that hold their pictures. */
const NEAR = 2;

/** A paragraph's box: left, top, right and bottom as fractions of the page. */
export type Box = [number, number, number, number];

/** How many leaves lie to the left when this page is showing. */
export const leafOf = (page: number): number => Math.floor(page / 2);

/**
 * The website's book (showcase/src/room/Book.ts), told which pages to bind.
 * Pages are counted by their place in this book, from 1. Pictures arrive for the open spread and its
 * neighbours only, and are let go again once the reader has moved on.
 */
export class Book {
  private readonly urls: string[];
  private readonly pages: number;
  private readonly count: number;
  private readonly gone = new AbortController();
  private readonly size: ResizeObserver;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 40);
  private readonly body = new Group();
  private readonly leaves: Leaf[] = [];
  private readonly faces: MeshLambertMaterial[] = [];
  private readonly wanted = new Map<number, Texture | null>();
  private readonly right: Mesh;
  private readonly left: Mesh;
  private readonly marks: Mesh[] = [];
  private readonly markMaterial = new MeshBasicMaterial({ color: '#dc2626', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  private readonly barMaterial = new MeshBasicMaterial({ color: '#b91c1c', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  private readonly canvas: HTMLCanvasElement;
  private readonly raycaster = new Raycaster();
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly small = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  private width = 1;
  private height = 1;
  private leaf = 0;
  private page = 1;
  private dirty = true;
  private zoom = 1;
  private readonly pan = new Vector2();
  private readonly look = new Vector3();
  private dolly = 1.35;
  private readonly pointer = new Vector2();
  private boxes: { page: number; at: Box }[] = [];
  private held: { leaf: Leaf; index: number } | null = null;
  /** One page fills a tall screen; a wide one shows the spread. */
  single = false;
  /** Called when the reader turns a page by hand. */
  onturn: (page: number) => void = () => undefined;
  onzoom: (zoom: number) => void = () => undefined;
  /** Called when the book changes between one page and a spread. */
  onlayout: () => void = () => undefined;
  /** Pixels kept clear for the controls above and below. */
  readonly clear = { top: 64, bottom: 204 };

  constructor(canvas: HTMLCanvasElement, urls: string[]) {
    this.canvas = canvas;
    this.urls = urls;
    this.pages = urls.length;
    this.count = Math.ceil(this.pages / 2);
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.setClearColor(0, 0);
    const paper = new Color('#fbfaf7');
    for (let i = 0; i < this.count; i++) {
      const front = new MeshLambertMaterial({ color: paper, side: FrontSide });
      const back = new MeshLambertMaterial({ color: paper, side: BackSide });
      this.faces.push(front, back);
      const leaf = new Leaf(front, back, i === 0 || i === this.count - 1);
      this.leaves.push(leaf);
      this.body.add(leaf.front, leaf.back);
    }
    const edge = new MeshLambertMaterial({ color: '#ddd8cf' });
    this.right = new Mesh(new BoxGeometry(1, 1, 1), edge);
    this.left = new Mesh(this.right.geometry, edge);
    const plane = new PlaneGeometry(1, 1);
    // Enough boxes for the longest run of blocks in one paragraph, and a rule beside it.
    for (let i = 0; i < 28; i++) {
      const mark = new Mesh(plane, i === 0 ? this.barMaterial : this.markMaterial);
      mark.renderOrder = 5;
      mark.visible = false;
      this.marks.push(mark);
      this.body.add(mark);
    }
    this.body.add(this.right, this.left);
    this.scene.add(this.body);
    const lamp = new DirectionalLight('#fffaf2', 1.15);
    lamp.position.set(-1.6, 2.2, 5);
    this.scene.add(new AmbientLight('#ffffff', 2.12), lamp);
    this.bind();
    this.size = new ResizeObserver(() => this.measure());
    this.size.observe(canvas);
    this.measure();
  }

  private measure(): void {
    this.width = this.canvas.clientWidth || innerWidth;
    this.height = this.canvas.clientHeight || innerHeight;
    const was = this.single;
    this.single = this.width < this.height * 1.05;
    if (was !== this.single) this.onlayout();
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(this.width, this.height, false);
  }

  // ---- pages ---------------------------------------------------------------

  /** Opens the book at a page. A long jump turns the leaves in between together. */
  go(page: number, instant = false): void {
    this.page = clamp(page, 1, this.pages);
    this.leaf = leafOf(this.page);
    this.pan.set(0, 0);
    this.leaves.forEach((l, i) => {
      l.turn.target = i < this.leaf ? Math.PI : 0;
      // Only the last few are seen to turn; the rest are already there.
      if (instant || Math.abs(i - this.leaf + 0.5) > 3) {
        l.turn.value = l.turn.target;
        l.turn.velocity = 0;
      }
    });
    this.dirty = true;
    this.mark([]);
    this.stream();
  }

  private stream(): void {
    const from = Math.max(0, this.leaf - NEAR);
    const to = Math.min(this.count - 1, this.leaf + NEAR - 1);
    for (const [n, map] of this.wanted) {
      const leaf = (n - 1) >> 1;
      if (leaf >= from - 1 && leaf <= to + 1) continue;
      this.wanted.delete(n);
      map?.dispose();
      const face = this.faces[n - 1];
      face.map = null;
      face.needsUpdate = true;
    }
    // The spread in front of the reader first, then outwards.
    const pages: number[] = [];
    for (let l = from; l <= to; l++) pages.push(l * 2 + 1, l * 2 + 2);
    pages.sort((a, b) => Math.abs(a - this.leaf * 2 - 0.5) - Math.abs(b - this.leaf * 2 - 0.5));
    for (const n of pages) if (n <= this.pages && !this.wanted.has(n)) void this.fetch(n);
  }

  private async fetch(n: number): Promise<void> {
    this.wanted.set(n, null);
    try {
      // Through an <img>, not fetch(): some hosts of the web copy only let pictures load as pictures.
      const picture = new Image();
      picture.src = this.urls[n - 1];
      await picture.decode();
      const bitmap = await createImageBitmap(picture, { imageOrientation: 'flipY', ...(this.small ? { resizeWidth: 930, resizeQuality: 'high' as const } : {}) });
      // The reader may have moved on while it was loading.
      if (!this.wanted.has(n)) return bitmap.close();
      const map = new Texture(bitmap);
      map.flipY = false;
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      map.minFilter = LinearMipmapLinearFilter;
      map.magFilter = LinearFilter;
      // The back of a leaf is seen from behind, so its picture is turned round.
      if (n % 2 === 0) {
        map.center.set(0.5, 0.5);
        map.repeat.x = -1;
      }
      map.needsUpdate = true;
      this.wanted.set(n, map);
      const face = this.faces[n - 1];
      face.map = map;
      face.color.set('#ffffff');
      face.needsUpdate = true;
      this.renderer.initTexture(map);
    } catch {
      // A lost picture leaves blank paper. Coming back to the page tries again.
      this.wanted.delete(n);
    }
  }

  /** Marks the paragraph being read. */
  mark(boxes: { page: number; at: Box }[]): void {
    this.boxes = boxes;
    this.marks.forEach((m) => (m.visible = false));
    this.markMaterial.opacity = this.barMaterial.opacity = 0;
    if (!boxes.length) return;
    const side = boxes[0].page % 2 ? 0 : -W;
    const place = (mesh: Mesh, l: number, t: number, r: number, b: number): void => {
      mesh.visible = true;
      mesh.position.set(side + ((l + r) / 2) * W, (0.5 - (t + b) / 2) * H, 0.05);
      mesh.scale.set((r - l) * W, (b - t) * H, 1);
    };
    const all = boxes.map((b) => b.at);
    const left = Math.min(...all.map((b) => b[0]));
    // Lines of one paragraph are joined into columns, so they never overlap and darken.
    const columns: Box[] = [];
    for (const b of all) {
      const near = columns.find((c) => b[0] < c[2] && b[2] > c[0] && b[1] - c[3] < 0.03 && c[1] - b[3] < 0.03);
      if (near) [near[0], near[1], near[2], near[3]] = [Math.min(near[0], b[0]), Math.min(near[1], b[1]), Math.max(near[2], b[2]), Math.max(near[3], b[3])];
      else columns.push([...b]);
    }
    columns.slice(0, this.marks.length - 1).forEach((c, i) => place(this.marks[i + 1], c[0] - 0.012, c[1] - 0.005, c[2] + 0.012, c[3] + 0.005));
    const first = columns[0];
    place(this.marks[0], left - 0.022, first[1] - 0.005, left - 0.015, first[3] + 0.005);
  }

  // ---- hands ---------------------------------------------------------------

  setZoom(zoom: number): void {
    this.zoom = clamp(zoom, 1, 3.2);
    this.limitPan();
    this.onzoom(this.zoom);
  }

  zoomBy(factor: number): void {
    this.setZoom(this.zoom * factor);
  }

  private limitPan(): void {
    const w = this.single ? W / 2 : W;
    const slack = 1 - 1 / this.zoom;
    this.pan.set(clamp(this.pan.x, -w * slack, w * slack), clamp(this.pan.y, -(H / 2) * slack, (H / 2) * slack));
  }

  private aim(x: number, y: number): { x: number; y: number } {
    this.raycaster.setFromCamera(new Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera);
    const { origin, direction } = this.raycaster.ray;
    const t = -origin.z / direction.z;
    return { x: origin.x + direction.x * t - this.body.position.x, y: origin.y + direction.y * t };
  }

  private bind(): void {
    const c = this.canvas;
    const { signal } = this.gone;
    const fingers = new Map<number, { x: number; y: number }>();
    let travelled = 0;
    let gap = 0;
    const span = (): number => {
      const [a, b] = [...fingers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    c.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      c.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (fingers.size === 2) {
        this.drop();
        gap = span();
        return;
      }
      travelled = 0;
      if (this.zoom > 1.05) return;
      const at = this.aim(e.offsetX, e.offsetY);
      if (Math.abs(at.x) > W * 1.15 || Math.abs(at.y) > H * 0.6) return;
      const index = at.x > 0 ? this.leaf : this.leaf - 1;
      if (index < 0 || index >= this.count) return;
      this.held = { leaf: this.leaves[index], index };
    }, { signal });
    c.addEventListener('pointermove', (e) => {
      this.pointer.set((e.offsetX / this.width) * 2 - 1, (e.offsetY / this.height) * 2 - 1);
      const was = fingers.get(e.pointerId);
      if (!was) return;
      const now = { x: e.offsetX, y: e.offsetY };
      travelled += Math.abs(now.x - was.x) + Math.abs(now.y - was.y);
      fingers.set(e.pointerId, now);
      if (fingers.size === 2) {
        const next = span();
        this.setZoom((this.zoom * next) / (gap || next));
        gap = next;
        return;
      }
      if (this.zoom > 1.05) {
        const scale = (2 * TAN * this.camera.position.z) / this.height;
        this.pan.x -= (now.x - was.x) * scale;
        this.pan.y += (now.y - was.y) * scale;
        this.limitPan();
      } else if (this.held && travelled > 6) {
        this.mark([]);
        this.held.leaf.held = Math.acos(clamp(this.aim(now.x, now.y).x / W, -1, 1));
        this.dirty = true;
      }
    }, { signal });
    const up = (e: PointerEvent): void => {
      if (!fingers.delete(e.pointerId) || fingers.size) return;
      const tapped = travelled < 7 && e.type === 'pointerup';
      const x = this.aim(e.offsetX, e.offsetY).x;
      if (tapped) {
        this.held = null;
        // The outer third of a page turns it. The middle is left alone, for a double tap.
        if (this.zoom > 1.05) return;
        if (this.single) {
          const share = e.offsetX / this.width;
          if (share > 0.7) this.turn(1);
          else if (share < 0.3) this.turn(-1);
        } else if (Math.abs(x) > W * 0.62) this.turn(x > 0 ? 1 : -1);
        return;
      }
      this.drop();
    };
    c.addEventListener('pointerup', up, { signal });
    c.addEventListener('pointercancel', up, { signal });
    c.addEventListener('dblclick', (e) => {
      if (this.zoom > 1.05) return this.setZoom(1);
      const at = this.aim(e.offsetX, e.offsetY);
      this.setZoom(2);
      this.pan.set(at.x + this.body.position.x - this.centre(), at.y);
      this.limitPan();
    }, { signal });
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomBy(Math.exp(-e.deltaY * 0.0016));
    }, { passive: false, signal });
  }

  private drop(): void {
    if (!this.held) return;
    const { leaf, index } = this.held;
    this.held = null;
    if (leaf.held === null) return;
    leaf.held = null;
    const over = leaf.turn.value + leaf.turn.velocity * 0.12 > Math.PI / 2;
    leaf.turn.target = over ? Math.PI : 0;
    const now = over ? index + 1 : index;
    if (now === this.leaf) return;
    // On a phone the page that was pulled over is the one to read next.
    const page = now > this.leaf ? now * 2 : now * 2 + 1;
    this.onturn(clamp(page, 1, this.pages));
  }

  private turn(by: 1 | -1): void {
    this.onturn(this.step(by));
  }

  /** The page after or before this one, a spread at a time on a wide screen. */
  step(by: 1 | -1): number {
    if (this.single) return clamp(this.page + by, 1, this.pages);
    return clamp((this.leaf + by) * 2, 1, this.pages);
  }

  /** Pages the reader can see. */
  get showing(): number[] {
    if (this.single) return [this.page];
    return [this.leaf * 2, this.leaf * 2 + 1].filter((n) => n >= 1 && n <= this.pages);
  }

  // ---- frame ---------------------------------------------------------------

  /** Where the middle of what should be seen lies, in the book's own space. */
  private centre(): number {
    if (this.single) return this.page % 2 ? W / 2 : -W / 2;
    return this.leaf === 0 ? W / 2 : this.leaf === this.count ? -W / 2 : 0;
  }

  frame(dt: number): void {
    let moving = this.dirty;
    let turned = 0;
    for (const leaf of this.leaves) {
      moving = leaf.step(dt) || moving;
      turned += clamp(leaf.turn.value / Math.PI);
    }
    if (moving) {
      this.dirty = false;
      const q = clamp(turned / this.count);
      const right = DEPTH * (1 - q);
      const left = DEPTH * q;
      const under = 0.0016;
      // Shut, it lies flat; open, the pages swell out of the gutter.
      const open = clamp(Math.min(turned, this.count - turned));
      this.leaves.forEach((leaf, i) => {
        const a = clamp(leaf.turn.value / Math.PI);
        // Leaves deep in either pile can't be seen, so they aren't drawn.
        const seen = (a > 0.001 && a < 0.999) || Math.abs(i - this.leaf + 0.5) < 2;
        leaf.front.visible = leaf.back.visible = seen;
        if (!seen) return;
        const restRight = -under * Math.max(0, i - this.leaf + 1);
        const restLeft = -under * Math.max(0, this.leaf - i);
        leaf.shape(lerp(restRight, restLeft, a), restRight, restLeft, open);
      });
      for (const [mesh, side, depth] of [[this.right, 1, right], [this.left, -1, left]] as const) {
        mesh.visible = depth > 0.006;
        mesh.scale.set(W * 0.99, H * 0.99, depth);
        mesh.position.set((side * W * 0.99) / 2, 0, -depth / 2 - 0.008);
      }
    }

    const fitW = (this.single ? W : W * 2) / (2 * TAN * this.camera.aspect * 0.93);
    // Room is left for the narrator bar underneath.
    const bar = Math.min(0.34, this.clear.bottom / this.height);
    const top = this.clear.top / this.height;
    const share = 1 - bar - top;
    const fitH = H / (2 * TAN * share);
    this.dolly = damp(this.dolly, 1, 2.2, dt);
    const z = (Math.max(fitW, fitH) / this.zoom) * this.dolly;
    const ease = this.still ? 60 : 7;
    this.look.x = damp(this.look.x, this.centre() + this.pan.x, ease, dt);
    this.look.y = damp(this.look.y, this.pan.y, ease, dt);
    const sway = this.still || this.zoom > 1.05 || this.small ? 0 : 0.12;
    this.camera.position.set(
      damp(this.camera.position.x, this.look.x + this.pointer.x * sway, ease, dt),
      damp(this.camera.position.y, this.look.y - this.pointer.y * sway, ease, dt),
      damp(this.camera.position.z || z, z, ease, dt),
    );
    this.camera.lookAt(this.look.x, this.look.y, 0);
    const shift = this.zoom > 1.05 ? 0 : (bar - top) / 2;
    this.camera.setViewOffset(this.width, this.height, 0, shift * this.height, this.width, this.height);

    // The mark waits for the page to lie flat.
    const flat = this.boxes.length > 0 && this.leaves.every((l) => l.turn.settled && l.held === null);
    this.markMaterial.opacity = damp(this.markMaterial.opacity, flat ? 0.16 : 0, 9, dt);
    this.barMaterial.opacity = damp(this.barMaterial.opacity, flat ? 1 : 0, 9, dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** Closes the book for good and hands the graphics memory back. */
  dispose(): void {
    this.gone.abort();
    this.size.disconnect();
    for (const map of this.wanted.values()) map?.dispose();
    this.wanted.clear();
    for (const leaf of this.leaves) leaf.geometry.dispose();
    for (const face of this.faces) face.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** Starts a little further away, so the book comes forward as the room opens. */
  enter(): void {
    this.measure();
    this.zoom = 1;
    if (!this.still) this.dolly = 1.5;
    this.camera.position.z = 0;
  }
}

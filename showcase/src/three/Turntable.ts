import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type Camera,
  type Object3D,
  type Texture,
} from 'three';
import outline from '../data/pin-outline.json';
import { MERCH } from '../data/content';
import { get } from '../state/store';
import type { MerchId } from '../types';
import { additive } from './blending';
import { clamp, damp, smooth } from './math';
import { GOLD } from './palette';
import { canvas, canvasTexture, loadImage, loadTexture } from './textures';

export interface HotspotView {
  x: number;
  y: number;
  visible: boolean;
}

const pixels = (img: HTMLImageElement): ImageData => {
  const [, ctx] = canvas(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
};

/** Copies one channel of a packed mask into a texture three can use as an alpha map. */
const alphaFrom = (data: ImageData): Texture => {
  const [c, ctx] = canvas(data.width, data.height);
  const out = ctx.createImageData(data.width, data.height);
  for (let i = 0; i < data.data.length; i += 4) {
    out.data[i] = out.data[i + 1] = out.data[i + 2] = data.data[i];
    out.data[i + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  return canvasTexture(c);
};

/**
 * Half of an object, inflated from its outline. The mask's red channel is
 * coverage and its green channel is height.
 */
const relief = (mask: ImageData, w: number, h: number, depth: number, side: 1 | -1, segments: number, puff = 0): BufferGeometry => {
  const nx = segments;
  const ny = Math.round((segments * h) / w);
  const sample = (u: number, v: number, channel: 0 | 1): number => {
    const x = clamp(u) * (mask.width - 1);
    const y = clamp(v) * (mask.height - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, mask.width - 1);
    const y1 = Math.min(y0 + 1, mask.height - 1);
    const at = (px: number, py: number) => mask.data[(py * mask.width + px) * 4 + channel];
    const fx = x - x0;
    const fy = y - y0;
    return ((at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy) / 255;
  };
  // The body of a garment is rounder than its outline alone suggests.
  const height = (u: number, v: number) =>
    sample(u, v, 1) * depth * (1 + puff * Math.cos((u - 0.5) * Math.PI) ** 2);
  const count = (nx + 1) * (ny + 1);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const cover = new Uint8Array(count);
  const e = 1.2 / nx;
  const n = new Vector3();
  for (let j = 0, k = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++, k++) {
      const u = i / nx;
      const v = j / ny;
      const x = (u - 0.5) * w;
      position.set([side * x, (0.5 - v) * h, side * height(u, v)], k * 3);
      const gx = (height(u + e, v) - height(u - e, v)) / (2 * e * w);
      const gy = -(height(u, v + e) - height(u, v - e)) / (2 * e * h);
      n.set(-gx * side, -gy, side).normalize();
      normal.set([n.x, n.y, n.z], k * 3);
      uv.set([u, 1 - v], k * 2);
      cover[k] = sample(u, v, 0) > 0.02 ? 1 : 0;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      if (cover[a] || cover[b] || cover[c] || cover[d]) index.push(a, c, b, b, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
};

/** The pin is shown larger than the other pieces so its enamel can be read. */
const PIN_SCALE = 1.22;

const buildPin = async (): Promise<Group> => {
  const [photo, maskImage, normalMap] = await Promise.all([loadImage('tex/pin.webp'), loadImage('tex/pin-mask.webp'), loadTexture('pin-n.webp')]);
  const W = 2.5;
  const H = 1.477;
  const points = (outline as [number, number][]).map(([x, y]) => new Vector2((x - 0.5) * W, (0.5 - y) * H));
  const shape = new Shape(points);
  const mask = pixels(maskImage);
  const [colour, ctx] = canvas(photo.naturalWidth, photo.naturalHeight);
  ctx.drawImage(photo, 0, 0);
  const img = ctx.getImageData(0, 0, colour.width, colour.height);
  const [surface, sctx] = canvas(colour.width, colour.height);
  const orm = sctx.createImageData(colour.width, colour.height);
  // Plate the metal in gold and leave the enamel as photographed.
  for (let i = 0; i < img.data.length; i += 4) {
    const m = mask.data[i + 2] / 255;
    const [r, g, b] = [img.data[i], img.data[i + 1], img.data[i + 2]];
    const l = clamp((r * 0.4 + g * 0.45 + b * 0.15) / 150 + 0.18, 0, 1.12);
    img.data[i] = r * (1 - m) + 246 * l * m;
    img.data[i + 1] = g * (1 - m) + 200 * l * m;
    img.data[i + 2] = b * (1 - m) + 118 * l * m;
    orm.data[i + 1] = 255 * (0.42 * (1 - m) + 0.24 * m);
    orm.data[i + 2] = 255 * m;
    orm.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  sctx.putImageData(orm, 0, 0);

  const gold = new MeshPhysicalMaterial({ color: '#e2b560', metalness: 1, roughness: 0.24, envMapIntensity: 1.1 });
  const body = new Mesh(
    new ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.014, bevelSegments: 3, curveSegments: 4 }),
    gold,
  );
  body.position.z = -0.022;
  const face = new ShapeGeometry(shape);
  const uv = face.attributes.uv;
  const p = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  const ormMap = canvasTexture(surface);
  const enamel = new Mesh(
    face,
    new MeshPhysicalMaterial({
      map: canvasTexture(colour, true),
      metalnessMap: ormMap,
      roughnessMap: ormMap,
      metalness: 1,
      roughness: 1,
      normalMap,
      normalScale: new Vector2(1.1, 1.1),
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.15,
    }),
  );
  enamel.position.z = 0.0465;
  const group = new Group();
  const pin = new Group();
  pin.scale.setScalar(PIN_SCALE);
  group.add(pin);
  pin.add(body, enamel);
  for (const x of [-0.42, 0.42]) {
    const post = new Mesh(new CylinderGeometry(0.022, 0.022, 0.2, 12), gold);
    post.rotation.x = Math.PI / 2;
    post.position.set(x, 0.1, -0.14);
    const clutch = new Mesh(new CylinderGeometry(0.1, 0.12, 0.09, 28), gold);
    clutch.rotation.x = Math.PI / 2;
    clutch.position.set(x, 0.1, -0.2);
    pin.add(post, clutch);
  }
  return group;
};

const buildJacket = async (segments: number): Promise<Group> => {
  const [maskImage, front, back, frontN, backN, embFront, embBack] = await Promise.all([
    loadImage('tex/jacket-mask.webp'),
    loadTexture('jacket-front.webp', true),
    loadTexture('jacket-back.webp', true),
    loadTexture('jacket-front-n.webp'),
    loadTexture('jacket-back-n.webp'),
    loadTexture('emb-front.webp'),
    loadTexture('emb-back.webp'),
  ]);
  const mask = pixels(maskImage);
  const alphaMap = alphaFrom(mask);
  const group = new Group();
  const H = 2.7;
  const W = (H * 410) / 520;
  for (const [side, map, normalMap, emblem] of [[1, front, frontN, embFront], [-1, back, backN, embBack]] as const) {
    const geometry = relief(mask, W, H, 0.23, side, segments, 0.42);
    const cloth = new Mesh(
      geometry,
      new MeshPhysicalMaterial({
        map,
        alphaMap,
        alphaTest: 0.5,
        normalMap,
        normalScale: new Vector2(1.25, 1.25),
        color: '#c99fa4',
        roughness: 0.94,
        sheen: 0.55,
        sheenRoughness: 0.42,
        sheenColor: new Color('#7d2f3e'),
        envMapIntensity: 0.65,
        side: DoubleSide,
      }),
    );
    cloth.castShadow = true;
    // Thread stands a little proud of the fleece.
    const thread = new Mesh(
      geometry,
      new MeshPhysicalMaterial({
        color: '#e0b567',
        alphaMap: emblem,
        alphaTest: 0.42,
        metalness: 0.62,
        roughness: 0.42,
        normalMap,
        normalScale: new Vector2(2, 2),
        envMapIntensity: 1.2,
      }),
    );
    thread.position.z = side * 0.006;
    group.add(cloth, thread);
  }
  return group;
};

const buildMirror = async (segments: number): Promise<Group> => {
  const [maskImage, map, normalMap] = await Promise.all([
    loadImage('tex/mirror-mask.webp'),
    loadTexture('mirror-frame.webp', true),
    loadTexture('mirror-frame-n.webp'),
  ]);
  const mask = pixels(maskImage);
  const H = 2.9;
  const W = (H * 380) / 740;
  const brass = new MeshPhysicalMaterial({
    map,
    alphaMap: alphaFrom(mask),
    alphaTest: 0.5,
    normalMap,
    normalScale: new Vector2(1.5, 1.5),
    color: '#ffdca4',
    metalness: 0.85,
    roughness: 0.4,
    envMapIntensity: 1.7,
    side: DoubleSide,
  });
  const group = new Group();
  for (const side of [1, -1] as const) {
    const shell = new Mesh(relief(mask, W, H, 0.055, side, Math.round(segments * 1.2)), brass);
    shell.castShadow = true;
    group.add(shell);
  }
  const glass = new Mesh(
    new CircleGeometry(1, 72),
    new MeshPhysicalMaterial({ color: '#f1ece2', metalness: 1, roughness: 0.035, envMapIntensity: 1.25 }),
  );
  glass.scale.set(0.545, 0.72, 1);
  glass.position.set(-0.006, 0.478, 0.012);
  const plate = new Mesh(
    new CircleGeometry(1, 72),
    new MeshPhysicalMaterial({ color: '#8d6a35', metalness: 1, roughness: 0.42, envMapIntensity: 1 }),
  );
  plate.scale.copy(glass.scale);
  plate.position.set(-0.006, 0.478, -0.012);
  plate.rotation.y = Math.PI;
  group.add(glass, plate);
  return group;
};

const BUILDERS: Partial<Record<MerchId, (segments: number) => Promise<Group>>> = {
  pin: buildPin,
  jacket: buildJacket,
  mirror: buildMirror,
};

interface Entry {
  model: Group | null;
  requested: boolean;
  /** 0 off stage, 1 on the plinth. */
  presence: number;
}

/** The plinth, whatever stands on it, and the hotspots pinned to it. */
export class Turntable {
  readonly group = new Group();
  private readonly spinner = new Group();
  private readonly entries = new Map<MerchId, Entry>();
  private readonly segments: number;
  private yaw = -0.35;
  private velocity = 0;
  private pitch = 0;
  private idle = 9;
  private targetYaw: number | null = null;
  dragging = false;

  constructor(position: Vector3, segments: number) {
    this.segments = segments;
    this.group.position.copy(position);
    for (const id of Object.keys(BUILDERS) as MerchId[]) this.entries.set(id, { model: null, requested: false, presence: 0 });

    const stone = new MeshStandardMaterial({ color: '#1b1013', roughness: 0.38, metalness: 0.2, envMapIntensity: 0.6 });
    const velvet = new MeshPhysicalMaterial({ color: '#14040a', roughness: 1, sheen: 0.25, sheenColor: new Color('#5e0b15'), sheenRoughness: 0.5, specularIntensity: 0.2, envMapIntensity: 0.12 });
    const metal = new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.26 });
    const base = new Mesh(new CylinderGeometry(1.5, 1.56, 0.2, 96), stone);
    base.position.y = -1.92;
    const top = new Mesh(new CylinderGeometry(1.4, 1.4, 0.05, 96), velvet);
    top.position.y = -1.81;
    top.receiveShadow = true;
    const ring = new Mesh(new TorusGeometry(1.45, 0.012, 8, 128), metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1.815;
    const pool = new Mesh(
      new CircleGeometry(4.2, 64),
      new MeshBasicMaterial({ map: radial(), color: '#5E0B15', ...additive }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = -2.02;
    const plinth = new Group();
    plinth.add(base, top, ring);
    plinth.scale.set(0.8, 1, 0.8);
    // A stain of oxblood light on the wall, so dark edges have something to read against.
    const wash = new Mesh(new CircleGeometry(5, 64), pool.material);
    wash.position.set(0, 0.2, -3.5);
    this.group.add(wash, pool, plinth, this.spinner);
    this.group.visible = false;
  }

  load(id: MerchId): void {
    const entry = this.entries.get(id);
    const build = BUILDERS[id];
    if (!entry || !build || entry.requested) return;
    entry.requested = true;
    void build(this.segments).then((model) => {
      entry.model = model;
      this.spinner.add(model);
    });
  }

  spinBy(dx: number, dy: number): void {
    this.velocity = dx * 8;
    this.yaw += dx * 0.13;
    this.pitch = clamp(this.pitch + dy * 0.05, -0.35, 0.45);
    this.idle = 0;
    this.targetYaw = null;
  }

  /** Turns the item so that a hotspot faces the reader. */
  show(side: 'front' | 'back'): void {
    const turns = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2;
    this.targetYaw = turns + (side === 'front' ? 0 : Math.PI);
    this.idle = 0;
  }

  update(dt: number, visible: boolean, still: boolean): void {
    this.group.visible = visible;
    if (!visible) return;
    const current = get('item');
    this.load(current);
    if (!this.dragging) {
      this.idle += dt;
      if (this.targetYaw !== null) {
        this.yaw = damp(this.yaw, this.targetYaw, 4, dt);
        this.velocity = 0;
        if (this.idle > 6) this.targetYaw = null;
      } else {
        this.velocity *= Math.exp(-2 * dt);
        this.yaw += this.velocity * dt;
        if (this.idle > 2.5 && !still) this.yaw += dt * 0.32 * clamp((this.idle - 2.5) / 2);
      }
      this.pitch = damp(this.pitch, 0, 1.2, dt);
    }
    this.spinner.rotation.set(this.pitch, this.yaw, 0);
    for (const [id, entry] of this.entries) {
      if (!entry.model) continue;
      const other = [...this.entries].some(([k, e]) => k !== id && e.presence > 0.35);
      const goal = id === current && !other ? 1 : 0;
      entry.presence = still ? goal : clamp(entry.presence + (goal ? dt / 0.9 : -dt / 0.4));
      const k = smooth(entry.presence);
      entry.model.visible = k > 0.001;
      entry.model.rotation.y = (1 - k) * (goal ? -2.4 : 1.6);
      entry.model.position.y = (1 - k) * -0.5;
      entry.model.scale.setScalar(0.72 + 0.28 * k);
    }
  }

  private readonly point = new Vector3();
  private readonly toCamera = new Vector3();
  private readonly facing = new Vector3();

  hotspots(camera: Camera): HotspotView[] {
    const item = MERCH.find((m) => m.id === get('item'));
    const model: Object3D | null | undefined = this.entries.get(get('item'))?.model;
    const presence = this.entries.get(get('item'))?.presence ?? 0;
    if (!item?.hotspots || !model) return [];
    return item.hotspots.map((h) => {
      this.point.set(...h.at);
      if (item.id === 'pin') this.point.multiplyScalar(PIN_SCALE);
      model.localToWorld(this.point);
      this.facing.set(0, 0, h.side === 'front' ? 1 : -1).transformDirection(model.matrixWorld);
      this.toCamera.copy(camera.position).sub(this.point).normalize();
      const visible = presence > 0.85 && this.facing.dot(this.toCamera) > 0.28;
      this.point.project(camera);
      return { x: this.point.x * 0.5 + 0.5, y: 0.5 - this.point.y * 0.5, visible };
    });
  }
}

const radial = (): Texture => {
  const [c, ctx] = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, '#555555');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return canvasTexture(c, true);
};

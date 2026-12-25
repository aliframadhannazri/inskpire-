import {
  BackSide,
  BoxGeometry,
  FrontSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Intersection,
  type Raycaster,
  type Texture,
  Vector3,
} from 'three';
import { SPREADS } from '../data/content';
import { get, set, watch } from '../state/store';
import { H, Leaf, W } from './Leaf';
import { clamp, damp, lerp } from './math';
import { canvas, canvasTexture, loadImage, paperGrain } from './textures';

const THICKNESS = 0.1;
/** Front cover, four inner leaves, back cover. */
export const LEAVES = SPREADS.length + 1;

const paperMaterial = (grain: Texture): MeshPhysicalMaterial =>
  new MeshPhysicalMaterial({ color: '#efe7d6', roughness: 0.68, normalMap: grain, envMapIntensity: 0.42 });

export class Magazine {
  readonly group = new Group();
  /** Moves the open book so the spread, or the closed cover, stays centred. */
  private readonly body = new Group();
  private readonly leaves: Leaf[] = [];
  private readonly rightBlock: Mesh;
  private readonly leftBlock: Mesh;
  private readonly spine: Mesh;
  private readonly materials: { front: MeshPhysicalMaterial; back: MeshPhysicalMaterial }[] = [];
  private pagesRequested = false;
  private yaw = -0.42;
  private pitch = 0.1;
  private yawVelocity = 0;
  private pitchVelocity = 0;
  private idle = 0;
  private dirty = true;
  /** 0 closed, 1 lying open. */
  openness = 0;
  needsShadow = true;
  dragging: 'none' | 'rotate' | 'page' = 'none';
  private heldLeaf: Leaf | null = null;
  private heldIndex = 0;

  constructor() {
    const grain = paperGrain();
    for (let i = 0; i < LEAVES; i++) {
      const front = paperMaterial(grain);
      const back = paperMaterial(grain);
      front.side = FrontSide;
      back.side = BackSide;
      const leaf = new Leaf(front, back, i === 0 || i === LEAVES - 1);
      this.materials.push({ front, back });
      this.leaves.push(leaf);
      this.body.add(leaf.front, leaf.back);
    }
    const [edge, ctx] = canvas(8, 256);
    for (let y = 0; y < 256; y++) {
      const t = 196 + ((y * 73) % 41);
      ctx.fillStyle = `rgb(${t},${t - 10},${t - 32})`;
      ctx.fillRect(0, y, 8, 1);
    }
    const sideMap = canvasTexture(edge, true);
    const topMap = sideMap.clone();
    sideMap.center.set(0.5, 0.5);
    sideMap.rotation = Math.PI / 2;
    const side = new MeshStandardMaterial({ map: sideMap, roughness: 0.92, envMapIntensity: 0.4 });
    const ends = new MeshStandardMaterial({ map: topMap, roughness: 0.92, envMapIntensity: 0.4 });
    const face = new MeshStandardMaterial({ color: '#e6dcc8', roughness: 0.9, envMapIntensity: 0.4 });
    const box = new BoxGeometry(1, 1, 1);
    const materials = [side, side, ends, ends, face, face];
    this.rightBlock = new Mesh(box, materials);
    this.leftBlock = new Mesh(box, materials);
    this.spine = new Mesh(box, new MeshPhysicalMaterial({ color: '#2b1210', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }));
    this.body.add(this.rightBlock, this.leftBlock, this.spine);
    this.group.add(this.body);
    watch('leaf', (leaf) => {
      this.leaves.forEach((l, i) => (l.turn.target = i < leaf ? Math.PI : 0));
      if (leaf > 0) this.loadPages();
      this.idle = 0;
    });
  }

  /** The cover must be ready before first paint. Inner pages wait until someone opens it. */
  async loadCover(): Promise<void> {
    const [cover, back, moth] = await Promise.all([
      loadImage('tex/page-1.webp'),
      loadImage('tex/page-72.webp'),
      loadImage('tex/moth.svg'),
    ]);
    this.stamp(this.materials[0].front, cover, moth, [0.5, 0.862, 0.21], false);
    this.stamp(this.materials[LEAVES - 1].back, back, moth, [0.5, 0.44, 0.68], true);
    this.dirty = true;
  }

  loadPages(): void {
    if (this.pagesRequested) return;
    this.pagesRequested = true;
    SPREADS.forEach(({ pages: [left, right] }, i) => {
      void this.page(this.materials[i].back, left, true);
      void this.page(this.materials[i + 1].front, right, false);
    });
  }

  private async page(material: MeshPhysicalMaterial, n: number, mirrored: boolean): Promise<void> {
    const img = await loadImage(`tex/page-${n}.webp`);
    const [c, ctx] = canvas(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    // Light falls away into the gutter.
    const g = mirrored ? ctx.createLinearGradient(c.width, 0, 0, 0) : ctx.createLinearGradient(0, 0, c.width, 0);
    g.addColorStop(0, '#6d5a50');
    g.addColorStop(0.05, '#c3b5a6');
    g.addColorStop(0.17, '#f7f1e6');
    g.addColorStop(1, '#fbf6ec');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    this.setMap(material, c, mirrored);
    material.color.set('#ffffff');
    material.needsUpdate = true;
  }

  private setMap(material: MeshPhysicalMaterial, c: HTMLCanvasElement, mirrored: boolean): void {
    material.map = canvasTexture(mirrored ? flip(c) : c, true);
  }

  /** Prints the art, then foils the moth into it: colour, metalness and roughness all change under the stamp. */
  private stamp(
    material: MeshPhysicalMaterial,
    art: HTMLImageElement,
    moth: HTMLImageElement,
    [cx, cy, size]: [number, number, number],
    mirrored: boolean,
  ): void {
    const w = art.naturalWidth;
    const h = art.naturalHeight;
    const mw = w * size;
    const mh = (mw * moth.naturalHeight) / moth.naturalWidth;
    const box: [number, number, number, number] = [cx * w - mw / 2, cy * h - mh / 2, mw, mh];

    const [foil, f] = canvas(w, h);
    f.drawImage(moth, ...box);
    f.globalCompositeOperation = 'source-in';
    f.fillStyle = '#e9c57c';
    f.fillRect(0, 0, w, h);

    const [colour, c] = canvas(w, h);
    c.drawImage(art, 0, 0);
    c.shadowColor = 'rgba(0,0,0,.75)';
    c.shadowBlur = size * 14;
    c.shadowOffsetY = size * 4;
    c.drawImage(foil, 0, 0);

    // Green is roughness, blue is metalness.
    const [surface, s] = canvas(w, h);
    s.fillStyle = 'rgb(0,130,0)';
    s.fillRect(0, 0, w, h);
    f.fillStyle = 'rgb(0,58,255)';
    f.fillRect(0, 0, w, h);
    s.drawImage(foil, 0, 0);

    this.setMap(material, colour, mirrored);
    const orm = canvasTexture(mirrored ? flip(surface) : surface);
    material.color.set('#ffffff');
    material.metalnessMap = material.roughnessMap = orm;
    material.metalness = 1;
    material.roughness = 1;
    material.clearcoat = 0.55;
    material.clearcoatRoughness = 0.32;
    material.normalScale.set(0.35, 0.35);
    material.envMapIntensity = 0.95;
    material.needsUpdate = true;
  }

  // ---- interaction -------------------------------------------------------

  hit(raycaster: Raycaster): Intersection | null {
    return raycaster.intersectObject(this.body, true)[0] ?? null;
  }

  /** Grabbing near a fore-edge peels that page. Grabbing anywhere else turns the whole book. */
  grab(raycaster: Raycaster): void {
    const hit = this.hit(raycaster);
    this.idle = 0;
    this.dragging = 'rotate';
    if (!hit || Math.abs(Math.sin(this.yaw)) > 0.72) return;
    const local = this.body.worldToLocal(hit.point.clone());
    if (Math.abs(local.x) < W * 0.66) return;
    const leaf = get('leaf');
    const index = local.x > 0 ? leaf : leaf - 1;
    if (index < 0 || index >= LEAVES) return;
    this.loadPages();
    this.heldIndex = index;
    this.heldLeaf = this.leaves[index];
    this.heldLeaf.held = this.heldLeaf.turn.value;
    this.dragging = 'page';
  }

  private readonly scratch = new Vector3();
  private readonly normal = new Vector3();

  dragPage(raycaster: Raycaster): void {
    if (!this.heldLeaf) return;
    // Where the pointer's ray meets the plane of the open book.
    const { origin, direction } = raycaster.ray;
    const o = this.body.worldToLocal(this.scratch.copy(origin));
    const d = this.normal.copy(direction).transformDirection(this.body.matrixWorld.clone().invert());
    const t = -o.z / (d.z || -1);
    this.heldLeaf.held = Math.acos(clamp((o.x + d.x * t) / W, -1, 1));
  }

  rotateBy(dx: number, dy: number): void {
    this.yawVelocity = dx * 7;
    this.pitchVelocity = dy * 4;
    this.yaw += dx * 0.12;
    this.pitch = clamp(this.pitch + dy * 0.07, -0.75, 0.75);
    this.idle = 0;
  }

  release(): void {
    if (this.heldLeaf) {
      const over = this.heldLeaf.turn.value + this.heldLeaf.turn.velocity * 0.12 > Math.PI / 2;
      this.heldLeaf.held = null;
      this.heldLeaf.turn.target = over ? Math.PI : 0;
      this.heldLeaf = null;
      set('leaf', over ? this.heldIndex + 1 : this.heldIndex);
    }
    this.dragging = 'none';
  }

  /** Spins to show the other cover, or comes back round. */
  turnOver(): void {
    const facingBack = Math.cos(this.yaw) < 0;
    this.targetYaw = facingBack ? this.restYaw() : this.restYaw() + Math.PI;
    this.settling = true;
  }

  private targetYaw = 0;
  private settling = false;

  private restYaw(): number {
    const turns = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2;
    return turns + lerp(-0.42, 0, this.openness);
  }

  faceReader(): void {
    this.targetYaw = this.restYaw();
    this.settling = true;
  }

  update(dt: number, pointer: { x: number; y: number }, still: boolean): void {
    let moving = this.dirty;
    let turned = 0;
    for (const leaf of this.leaves) {
      moving = leaf.step(dt) || moving;
      turned += clamp(leaf.turn.value / Math.PI);
    }
    this.openness = clamp(Math.min(turned, LEAVES - turned));

    if (moving) {
      this.dirty = false;
      this.needsShadow = true;
      const q = clamp((turned - 1) / (LEAVES - 2));
      const right = THICKNESS * (1 - q);
      const left = THICKNESS * q;
      this.leaves.forEach((leaf, i) => {
        const under = 0.0022;
        const restRight = i === LEAVES - 1 ? -right - 0.004 : -under * i;
        const restLeft = i === 0 ? -left - 0.004 : -under * (LEAVES - 1 - i);
        const a = clamp(leaf.turn.value / Math.PI);
        leaf.shape(lerp(restRight, restLeft, a), restRight, restLeft, i === 0 || i === LEAVES - 1 ? 0 : this.openness ** 3);
      });
      this.block(this.rightBlock, 1, right);
      this.block(this.leftBlock, -1, left);
      const top = -Math.min(left, right);
      const bottom = -Math.max(left, right);
      this.spine.scale.set(0.012, H, Math.max(0.0001, top - bottom + 0.006));
      this.spine.position.set(-0.003 * Math.sign(right - left || 1), 0, (top + bottom) / 2);
      const centre = clamp(turned) + clamp(turned - (LEAVES - 1));
      this.body.position.x = (W / 2) * (centre - 1);
      this.body.position.z = THICKNESS / 2;
    }

    if (this.dragging !== 'rotate') {
      this.yaw += this.yawVelocity * dt;
      this.pitch = clamp(this.pitch + this.pitchVelocity * dt, -0.75, 0.75);
      const drag = Math.exp(-2.6 * dt);
      this.yawVelocity *= drag;
      this.pitchVelocity *= drag;
      this.idle += dt;
      if (this.settling) {
        this.yaw = damp(this.yaw, this.targetYaw, 4.2, dt);
        this.pitch = damp(this.pitch, lerp(0.1, -0.24, this.openness), 4, dt);
        this.yawVelocity = 0;
        if (Math.abs(this.yaw - this.targetYaw) < 0.002) this.settling = false;
      } else if (this.openness > 0.4 && Math.abs(this.yawVelocity) < 0.2 && Math.cos(this.yaw) > 0) {
        // An open spread eases back to something readable.
        this.yaw = damp(this.yaw, this.restYaw(), 1.6, dt);
        this.pitch = damp(this.pitch, -0.24, 1.6, dt);
      }
    } else {
      this.settling = false;
    }

    const sway = still || this.dragging !== 'none' ? 0 : 1;
    const breathe = Math.sin(this.idle * 0.5) * 0.035 * sway * (1 - this.openness * 0.7);
    this.group.rotation.set(this.pitch + pointer.y * 0.05 * sway, this.yaw + breathe + pointer.x * 0.09 * sway, 0);
    if (sway || this.dragging !== 'none') this.needsShadow = true;
  }

  private block(mesh: Mesh, side: 1 | -1, depth: number): void {
    mesh.visible = depth > 0.002;
    mesh.scale.set(W * 0.985, H * 0.985, Math.max(0.0001, depth - 0.006));
    mesh.position.set((side * W * 0.985) / 2, 0, -depth / 2 - 0.007);
  }
}

const flip = (c: HTMLCanvasElement): HTMLCanvasElement => {
  const [out, ctx] = canvas(c.width, c.height);
  ctx.translate(c.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(c, 0, 0);
  return out;
};

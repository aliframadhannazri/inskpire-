import { BufferAttribute, BufferGeometry, Mesh, type Material } from 'three';
import { clamp, damp, Spring } from './math';

/** Page size in scene units. */
export const W = 2.1;
export const H = 2.97;
const SEG_X = 26;
const SEG_Y = 8;

/**
 * One leaf. Its shape is an arc walked outwards from the spine: every step adds
 * to a direction angle, so the page can lag, lead and flutter without stretching.
 */
export class Leaf {
  readonly geometry = new BufferGeometry();
  readonly turn = new Spring(0, 30, 8.6);
  readonly bend = new Spring(0, 95, 9);
  readonly front: Mesh;
  readonly back: Mesh;
  /** Turn angle forced by a finger or cursor, or null when the page is free. */
  held: number | null = null;
  private readonly positions: BufferAttribute;
  private readonly normals: BufferAttribute;
  private readonly stiffness: number;

  constructor(front: Material, back: Material, isCover: boolean) {
    this.stiffness = isCover ? 0.4 : 1;
    const count = (SEG_X + 1) * (SEG_Y + 1);
    this.positions = new BufferAttribute(new Float32Array(count * 3), 3);
    this.normals = new BufferAttribute(new Float32Array(count * 3), 3);
    const uv = new Float32Array(count * 2);
    const index: number[] = [];
    for (let j = 0, k = 0; j <= SEG_Y; j++) {
      for (let i = 0; i <= SEG_X; i++, k++) {
        uv[k * 2] = i / SEG_X;
        uv[k * 2 + 1] = j / SEG_Y;
        if (i < SEG_X && j < SEG_Y) {
          const a = k;
          const b = k + 1;
          const c = k + SEG_X + 1;
          index.push(a, b, c, b, c + 1, c);
        }
      }
    }
    this.geometry.setAttribute('position', this.positions);
    this.geometry.setAttribute('normal', this.normals);
    this.geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    this.geometry.setIndex(index);
    this.front = new Mesh(this.geometry, front);
    this.back = new Mesh(this.geometry, back);
    this.front.castShadow = true;
    this.front.receiveShadow = this.back.receiveShadow = true;
    this.front.frustumCulled = this.back.frustumCulled = false;
  }

  step(dt: number): boolean {
    if (this.held !== null) {
      const before = this.turn.value;
      this.turn.value = damp(before, this.held, 18, dt);
      this.turn.velocity = clamp((this.turn.value - before) / Math.max(dt, 0.004), -9, 9);
      // The middle of the page trails the edge being pulled.
      this.bend.target = -0.9 * Math.sin(this.turn.value) * this.stiffness;
    } else {
      this.turn.step(dt);
      this.bend.target = clamp(this.turn.velocity * 0.36, -1.5, 1.5) * this.stiffness;
    }
    this.bend.step(dt);
    return this.held !== null || !this.turn.settled || !this.bend.settled;
  }

  shape(baseZ: number, floorRight: number, floorLeft: number, open: number): void {
    const turn = clamp(this.turn.value, 0, Math.PI);
    const bend = this.bend.value;
    const p = this.positions.array as Float32Array;
    const n = this.normals.array as Float32Array;
    const ds = W / SEG_X;
    const lying = Math.abs(Math.cos(turn)) ** 6;
    for (let j = 0, k = 0; j <= SEG_Y; j++) {
      const v = j / SEG_Y;
      // The lower corner gives first, so the page twists slightly as it lifts.
      const curl = bend * (1.18 - v * 0.42);
      let x = 0;
      let z = 0;
      for (let i = 0; i <= SEG_X; i++, k++) {
        const s = i / SEG_X;
        const angle = turn - curl * (s ** 1.4 * 1.25 - 0.18);
        // A bound page swells a little where it leaves the gutter.
        const swell = open * lying * 0.024 * Math.sin(Math.PI * Math.min(1, s ** 0.55));
        const floor = x >= 0 ? floorRight : floorLeft;
        const o = k * 3;
        p[o] = x;
        p[o + 1] = (v - 0.5) * H;
        p[o + 2] = Math.max(baseZ + z, floor) + swell;
        n[o] = -Math.sin(angle);
        n[o + 1] = 0;
        n[o + 2] = Math.cos(angle);
        x += Math.cos(angle) * ds;
        z += Math.sin(angle) * ds;
      }
    }
    this.positions.needsUpdate = this.normals.needsUpdate = true;
    this.geometry.computeBoundingSphere();
  }
}

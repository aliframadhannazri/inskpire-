import {
  DataTexture,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
} from 'three';
import { MOTIFS, SETS, type SetName, type StageSet } from './backdrops';
import { clamp, damp, lerp } from './math';
import { backdropFragment, backdropVertex } from './shaders';
import { loadTexture } from './textures';

interface Section {
  set: StageSet;
  top: number;
  height: number;
  el: HTMLElement;
}

/** Tiling cloud noise, baked once so the shader never has to work it out per pixel. */
const cloud = (size = 128): DataTexture => {
  const data = new Uint8Array(size * size * 4);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ch = 0; ch < 4; ch++) {
    const sum = new Float32Array(size * size);
    for (const [cells, weight] of [[4, 0.5], [8, 0.27], [16, 0.15], [32, 0.08]]) {
      const grid = Float32Array.from({ length: cells * cells }, rnd);
      const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const [gx, gy] = [(x / size) * cells, (y / size) * cells];
          const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
          const ease = (t: number) => t * t * (3 - 2 * t);
          const [fx, fy] = [ease(gx - ix), ease(gy - iy)];
          sum[y * size + x] += weight * lerp(lerp(at(ix, iy), at(ix + 1, iy), fx), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
        }
      }
    }
    sum.forEach((v, i) => (data[i * 4 + ch] = v * 255));
  }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
};

/**
 * The lit cloth behind the whole page. Each section has its own lamp, colours,
 * motif and puppets (see backdrops.ts); a seam between two of them travels with the
 * page as it scrolls.
 */
export class Backdrop {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly material: ShaderMaterial;
  private readonly sections: Section[];
  private width = 1;
  private height = 1;
  private lastScroll = 0;
  /** Scroll speed in screens per second, eased. */
  velocity = 0;
  /** Where the next section begins, as a share of the screen from the top. */
  seam = 2;

  constructor() {
    this.sections = [...document.querySelectorAll<HTMLElement>('[data-set]')].map((el) => ({
      el,
      set: SETS[el.dataset.set as SetName],
      top: 0,
      height: 1,
    }));
    const pair = <T>(make: () => T): [T, T] => [make(), make()];
    this.material = new ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      depthTest: false,
      depthWrite: false,
      // The first set adds light over the page, the rest replace it.
      blending: NoBlending,
      uniforms: {
        uCloud: { value: cloud() },
        uGunungan: { value: null },
        uPrince: { value: null },
        uDancer: { value: null },
        uSize: { value: new Vector2(1, 1) },
        uAspect: { value: 1 },
        uTime: { value: 0 },
        uSeam: { value: 2 },
        uSway: { value: 0 },
        uPointer: { value: new Vector2() },
        uDeep: { value: pair(() => new Vector3()) },
        uMid: { value: pair(() => new Vector3()) },
        uGlow: { value: pair(() => new Vector3()) },
        uLamp: { value: pair(() => new Vector4()) },
        uGun: { value: pair(() => new Vector4()) },
        uFar: { value: pair(() => new Vector4()) },
        uPrinceAt: { value: pair(() => new Vector4()) },
        uDancerAt: { value: pair(() => new Vector4()) },
        uSolid: { value: [0, 1] },
        uSmoke: { value: [0, 0] },
        uMotif: { value: [0, 0] },
      },
    });
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), this.material));
  }

  async load(): Promise<void> {
    const u = this.material.uniforms;
    const [g, p, d] = await Promise.all(['gunungan', 'prince', 'dancer'].map((n) => loadTexture(`shadow/${n}.webp`)));
    for (const t of [g, p, d]) {
      // Sampled at several offsets per pixel, where mipmaps would leave seams.
      t.generateMipmaps = false;
      t.minFilter = LinearFilter;
      t.needsUpdate = true;
    }
    [u.uGunungan.value, u.uPrince.value, u.uDancer.value] = [g, p, d];
  }

  measure(width: number, height: number): void {
    this.width = width;
    this.height = height;
    for (const s of this.sections) {
      const box = s.el.getBoundingClientRect();
      s.top = box.top + window.scrollY;
      s.height = box.height;
    }
  }

  /** Loads one section's set into slot 0 (above the seam) or 1 (below it). */
  private dress(slot: 0 | 1, section: Section | undefined, scroll: number): void {
    const u = this.material.uniforms;
    if (!section) return;
    const { set } = section;
    const narrow = this.width < this.height * 0.9;
    // -1 as the section comes in from below, 1 as it leaves at the top.
    const p = clamp((scroll + this.height / 2 - section.top - section.height / 2) / ((section.height + this.height) / 2), -1, 1);
    const half = this.width / this.height / 2;
    (u.uDeep.value[slot] as Vector3).fromArray(set.deep);
    (u.uMid.value[slot] as Vector3).fromArray(set.mid);
    (u.uGlow.value[slot] as Vector3).fromArray(set.glow);
    const lamp = (narrow && set.narrow?.lamp) || set.lamp;
    (u.uLamp.value[slot] as Vector4).set(lamp[0] * half, lamp[1] + p * 0.1, lamp[2], lamp[3]);
    const place = (name: string, at: StageSet['gunungan'], depth: number) => {
      const v = u[name].value[slot] as Vector4;
      if (at) v.set(at[0] * half, at[1] + p * depth, at[2], at[3]);
      else v.set(0, 0, 1, 0);
    };
    const pick = narrow && set.narrow ? set.narrow : set;
    place('uGun', pick.gunungan, 0.26);
    place('uFar', pick.far, 0.12);
    place('uPrinceAt', pick.prince, 0.36);
    place('uDancerAt', pick.dancer, 0.42);
    u.uSolid.value[slot] = set.solid === false ? 0 : 1;
    u.uSmoke.value[slot] = set.smoke ?? 0.5;
    u.uMotif.value[slot] = MOTIFS[set.motif];
  }

  update(time: number, dt: number, scroll: number, pointer: { x: number; y: number }): void {
    const u = this.material.uniforms;
    const speed = dt > 0 ? clamp((scroll - this.lastScroll) / this.height / dt, -4, 4) : 0;
    this.lastScroll = scroll;
    this.velocity = damp(this.velocity, speed, 4, dt);
    let i = this.sections.findIndex((s) => scroll < s.top + s.height - 0.5);
    if (i < 0) i = this.sections.length - 1;
    const next = this.sections[i + 1];
    this.seam = next ? (next.top - scroll) / this.height : 2;
    this.dress(0, this.sections[i], scroll);
    this.dress(1, next, scroll);
    u.uTime.value = time;
    u.uSeam.value = this.seam;
    u.uSway.value = this.velocity;
    u.uAspect.value = this.width / this.height;
    (u.uSize.value as Vector2).set(this.width, this.height);
    (u.uPointer.value as Vector2).set(pointer.x, -pointer.y);
  }

  render(renderer: WebGLRenderer): void {
    renderer.render(this.scene, this.camera);
  }
}

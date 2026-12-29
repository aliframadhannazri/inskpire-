import {
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  type Texture,
  TubeGeometry,
  CatmullRomCurve3,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import type { Chamber as ChamberData } from '../../data/houses';
import type { House } from '../../types';
import { additive } from '../blending';
import { damp } from '../math';
import { planeVertex } from '../shaders';
import { clothFragment, flameFragment, floorFragment, floorVertex, shaftFragment } from './shaders';
import { loadTexture } from '../textures';

/** Lamplight on cotton and painted hide. */
const PLUM = new Color('#140A14');
const OXBLOOD = new Color('#5E0B15');
const PARCHMENT = new Color('#E8DEC8');
const GOLD = new Color('#C5A059');

const SCREEN_W = 6.2;
const SCREEN_H = 4.13;
const FLOOR = -2.05;
const CLOTH_ZOOM = 1.36;

/** Dark timber shared by all three frames, and the gold hairline that edges them. */
const timber = new MeshStandardMaterial({ color: '#2a1318', roughness: 0.62, metalness: 0.05, envMapIntensity: 0.12 });
const hairline = new MeshStandardMaterial({ color: GOLD, roughness: 0.32, metalness: 1, envMapIntensity: 0.7 });

const poly = (points: [number, number][]): Path => new Path(points.map(([x, y]) => new Vector2(x, y)));
const rect = (x: number, y: number, w: number, h: number): Path =>
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const diamond = (x: number, y: number, w: number, h: number): Path =>
  poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]]);

const petals = (x: number, y: number, r: number, n = 4): Path[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    const p = new Path();
    p.absellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, r * 0.2, 0, Math.PI * 2, false, a);
    return p;
  });

interface Architecture {
  wall: Shape;
  opening: Vector3[];
}

/** Kampung house: a wide window under a pierced kerawang panel, below a pitched roof. */
const malayWall = (): Architecture => {
  const wall = new Shape([
    [-7.2, FLOOR], [7.2, FLOOR], [7.2, 2.7], [0, 5.9], [-7.2, 2.7],
  ].map(([x, y]) => new Vector2(x, y)));
  const L = 2.78;
  const opening: [number, number][] = [[-L, -1.82], [L, -1.82], [L, 1.72], [-L, 1.72]];
  wall.holes.push(poly(opening));
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.62;
    wall.holes.push(...petals(x, 2.24, 0.27), diamond(x, 2.24, 0.055, 0.055));
    if (i < 8) wall.holes.push(diamond(x + 0.31, 2.24, 0.05, 0.2));
  }
  for (let i = 0; i < 5; i++) wall.holes.push(...petals((i - 2) * 0.66, 3.2, 0.24, 6));
  wall.holes.push(...petals(0, 4.1, 0.42, 8));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) wall.holes.push(rect(s * 4.55 - 0.62, -1.7 + i * 0.3, 1.24, 0.13));
    for (let i = 0; i < 3; i++) wall.holes.push(...petals(s * 4.55 + (i - 1) * 0.42, 2.05, 0.2));
  }
  return { wall, opening: loop(opening) };
};

/** Chinese house: a round moon gate between two fretwork windows. */
const chineseWall = (): Architecture => {
  const wall = new Shape([
    [-7.2, FLOOR], [7.2, FLOOR], [7.2, 3.9], [-7.2, 3.9],
  ].map(([x, y]) => new Vector2(x, y)));
  const r = 2.72;
  const cy = 0.18;
  const gate: [number, number][] = [];
  const start = Math.asin((FLOOR + 0.18 - cy) / r);
  for (let i = 0; i <= 72; i++) {
    const a = start + ((Math.PI - 2 * start) * i) / 72;
    gate.push([Math.cos(a) * r, Math.sin(a) * r + cy]);
  }
  wall.holes.push(poly(gate));
  for (const s of [-1, 1]) {
    const cx = s * 4.7;
    const c = 0.44;
    // Broken-grid fretwork: a pinwheel of slots repeated down the panel.
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 3; col++) {
        const x = cx + (col - 1) * c * 1.14;
        const y = -1.2 + row * c * 1.14;
        wall.holes.push(
          rect(x - 0.21, y + 0.07, 0.28, 0.13),
          rect(x + 0.1, y - 0.07, 0.11, 0.27),
          rect(x - 0.07, y - 0.21, 0.28, 0.11),
          rect(x - 0.21, y - 0.21, 0.11, 0.25),
        );
      }
    }
  }
  for (let i = 0; i < 13; i++) wall.holes.push(rect((i - 6) * 0.98 - 0.36, 3.3, 0.72, 0.16));
  return { wall, opening: gate.map(([x, y]) => new Vector3(x, y, 0)) };
};

/** Indian house: a cusped temple arch on slim pillars. */
const indianWall = (): Architecture => {
  const wall = new Shape([
    [-7.2, FLOOR], [7.2, FLOOR], [7.2, 3.6], [1.6, 3.6], [1.25, 4.3], [0.7, 4.55], [0.35, 5.2],
    [-0.35, 5.2], [-0.7, 4.55], [-1.25, 4.3], [-1.6, 3.6], [-7.2, 3.6],
  ].map(([x, y]) => new Vector2(x, y)));
  const arch = (half: number, spring: number, rise: number, cusps: number, cx = 0): [number, number][] => {
    const pts: [number, number][] = [[cx - half, FLOOR + 0.2], [cx + half, FLOOR + 0.2], [cx + half, spring]];
    const n = cusps * 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const a = t * Math.PI;
      const lobe = Math.abs(Math.sin(t * Math.PI * cusps));
      const k = 0.88 + 0.12 * Math.sqrt(lobe);
      const point = Math.exp(-(((t - 0.5) * 16) ** 2)) * 0.16;
      pts.push([cx + Math.cos(a) * half * k, spring + Math.sin(a) * rise * k + point]);
    }
    pts.push([cx - half, spring]);
    return pts;
  };
  const opening = arch(2.72, 0.25, 1.95, 9);
  wall.holes.push(poly(opening));
  for (const s of [-1, 1]) {
    wall.holes.push(poly(arch(0.72, 0.5, 0.8, 5, s * 4.55)));
    wall.holes.push(...petals(s * 2.55, 2.55, 0.34, 8), ...petals(s * 4.55, 2.35, 0.3, 8));
  }
  for (let i = 0; i < 17; i++) wall.holes.push(diamond((i - 8) * 0.5, 3.05, 0.1, 0.16));
  wall.holes.push(...petals(0, 3.95, 0.36, 8));
  return { wall, opening: opening.map(([x, y]) => new Vector3(x, y, 0)) };
};

const loop = (pts: [number, number][]): Vector3[] =>
  pts.flatMap(([x, y], i) => {
    const [nx, ny] = pts[(i + 1) % pts.length];
    // Extra points beside each corner keep the hairline square.
    return [0.004, 0.5, 0.996].map((t) => new Vector3(x + (nx - x) * t, y + (ny - y) * t, 0));
  });

const WALLS: Record<House, () => Architecture> = { malay: malayWall, chinese: chineseWall, indian: indianWall };

const instance = (geometry: BufferGeometry, material: Material, at: [number, number, number, number?][]): InstancedMesh => {
  const mesh = new InstancedMesh(geometry, material, at.length);
  const m = new Matrix4();
  const q = new Quaternion();
  at.forEach(([x, y, z, s = 1], i) => mesh.setMatrixAt(i, m.compose(new Vector3(x, y, z), q, new Vector3(s, s, s))));
  mesh.frustumCulled = false;
  return mesh;
};

export class Chamber {
  readonly group = new Group();
  /** Where the lamp sits, in world space. Lights and dust follow it. */
  readonly lamp = new Vector3();
  private readonly uniforms;
  private readonly textures: Texture[] = [];
  private readonly stories: string[];
  private requested = false;
  private wake = 0;
  private current = 0;
  private incoming = -1;

  constructor(data: ChamberData, position: Vector3, yaw: number, shafts: number) {
    this.stories = data.beats.map((b) => b.story);
    this.group.position.copy(position);
    this.group.rotation.y = yaw;
    this.uniforms = {
      uA: { value: null as Texture | null },
      uB: { value: null as Texture | null },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uWake: { value: 0 },
      uAspect: { value: SCREEN_W / SCREEN_H },
      uZoom: { value: data.house === 'malay' ? 1 : CLOTH_ZOOM },
      uLamp: { value: new Vector2(data.house === 'indian' ? 0.6 : 0.5, 0.56) },
      uGold: { value: GOLD },
      uOxblood: { value: OXBLOOD },
      uPlum: { value: PLUM },
      uParchment: { value: PARCHMENT },
    };

    const zoom = this.uniforms.uZoom.value;
    const cloth = new Mesh(
      new PlaneGeometry(SCREEN_W * zoom, SCREEN_H * zoom),
      new ShaderMaterial({ vertexShader: planeVertex, fragmentShader: clothFragment, uniforms: this.uniforms }),
    );
    cloth.position.set(0, (SCREEN_H * (zoom - 1)) / 2, -0.35);
    this.group.add(cloth);

    const slice = new PlaneGeometry(SCREEN_W, SCREEN_H);
    for (let i = 0; i < shafts; i++) {
      const depth = (i + 1) / shafts;
      const mesh = new Mesh(
        slice,
        new ShaderMaterial({
          vertexShader: planeVertex,
          fragmentShader: shaftFragment,
          ...additive,
          side: DoubleSide,
          uniforms: { ...this.uniforms, uDepth: { value: depth }, uStrength: { value: 1.05 / shafts } },
        }),
      );
      mesh.position.set(0, -depth * 0.42, -0.2 + depth * 4.4);
      mesh.scale.setScalar(1 + depth * 0.34);
      mesh.renderOrder = 5 + i;
      this.group.add(mesh);
    }

    const floor = new Mesh(
      new PlaneGeometry(20, 17),
      new ShaderMaterial({
        vertexShader: floorVertex,
        fragmentShader: floorFragment,
        uniforms: this.uniforms,
        transparent: true,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    // The shader expects the cloth at local y = 6.
    floor.position.set(0, FLOOR, 5.65);
    floor.renderOrder = -1;
    this.group.add(floor);

    this.buildWall(data.house);
    this.dress(data.house);
    this.group.updateMatrixWorld(true);
    this.lamp.set(0, 0.35, 0.55).applyMatrix4(this.group.matrixWorld);
    this.group.visible = false;
  }

  private buildWall(house: House): void {
    const { wall, opening } = WALLS[house]();
    const geometry = new ExtrudeGeometry(wall, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 14,
    });
    const mesh = new Mesh(geometry, timber);
    mesh.position.z = 1.15;
    this.group.add(mesh);
    const edge = new TubeGeometry(new CatmullRomCurve3(opening, true, 'catmullrom', 0.0), 320, 0.013, 6, true);
    const line = new Mesh(edge, hairline);
    line.position.z = 1.44;
    this.group.add(line);
  }

  /** Objects in the near dark: oil lamps, lanterns, or diyas and strung marigolds. */
  private dress(house: House): void {
    const flames: [number, number, number, number?][] = [];
    if (house === 'malay') {
      const profile = [[0, 0], [0.2, 0.01], [0.25, 0.06], [0.19, 0.11], [0.05, 0.14], [0.04, 0.4], [0.17, 0.46], [0.2, 0.52], [0.06, 0.58], [0.045, 0.66], [0, 0.66]];
      const body = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 28);
      const at: [number, number, number, number?][] = [[-2.35, FLOOR, 2.9, 1.05], [2.7, FLOOR, 3.5, 1.25], [3.25, FLOOR, 2.7, 0.8]];
      this.group.add(instance(body, hairline, at));
      at.forEach(([x, y, z, s = 1]) => flames.push([x, y + 0.86 * s, z, s]));
    } else if (house === 'chinese') {
      const silk = new MeshStandardMaterial({ color: OXBLOOD, emissive: '#7d1420', emissiveIntensity: 1.1, roughness: 0.75, envMapIntensity: 0.2 });
      const lantern = new SphereGeometry(0.4, 36, 20);
      const p = lantern.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const rib = 1 + 0.035 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 14);
        p.setXYZ(i, p.getX(i) * rib, p.getY(i) * 0.8, p.getZ(i) * rib);
      }
      lantern.computeVertexNormals();
      const at: [number, number, number, number?][] = [[-3.35, 1.35, 2.1, 0.95], [-2.75, 2.05, 2.9, 0.62], [3.1, 1.7, 1.9, 0.8], [4.1, 1.05, 2.3, 1]];
      const offset = (dy: number): [number, number, number, number?][] => at.map(([x, y, z, s = 1]) => [x, y + dy * s, z, s]);
      this.group.add(
        instance(lantern, silk, at),
        instance(new CylinderGeometry(0.17, 0.17, 0.07, 24), hairline, offset(0.33)),
        instance(new CylinderGeometry(0.17, 0.17, 0.07, 24), hairline, offset(-0.33)),
        instance(new CylinderGeometry(0.006, 0.006, 3, 5), hairline, offset(1.85)),
        instance(new CylinderGeometry(0.035, 0.012, 0.5, 8), hairline, offset(-0.62)),
      );
    } else {
      const bowl = new LatheGeometry([[0, 0], [0.13, 0.01], [0.21, 0.09], [0.225, 0.13], [0.18, 0.12], [0.08, 0.06], [0, 0.05]].map(([x, y]) => new Vector2(x, y)), 24);
      const at: [number, number, number, number?][] = Array.from({ length: 9 }, (_, i) => {
        const a = ((i - 4) / 4) * 1.15;
        return [Math.sin(a) * 2.7, FLOOR, 5 - Math.cos(a) * 2.4, 0.9];
      });
      this.group.add(instance(bowl, hairline, at));
      at.forEach(([x, y, z]) => flames.push([x, y + 0.24, z, 0.6]));
      const bloom = new SphereGeometry(0.075, 9, 7);
      const strings: [number, number, number, number?][][] = [[], []];
      for (let s = 0; s < 11; s++) {
        const x = (s - 5) * 0.62;
        const n = 7 + Math.round(Math.abs(s - 5) * 1.9);
        for (let i = 0; i < n; i++) strings[(i + s) % 3 === 0 ? 1 : 0].push([x, 3.1 - i * 0.135, 1.95, 1 - (i % 2) * 0.14]);
      }
      this.group.add(
        instance(bloom, new MeshStandardMaterial({ color: '#a8742c', roughness: 0.95, envMapIntensity: 0.25 }), strings[0]),
        instance(bloom, new MeshStandardMaterial({ color: '#7a1220', roughness: 0.95, envMapIntensity: 0.25 }), strings[1]),
      );
    }
    if (flames.length) {
      const flame = instance(
        new PlaneGeometry(0.9, 0.9),
        new ShaderMaterial({
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main(){
              vUv = uv;
              vec4 mv = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
              mv.xy += position.xy * length(instanceMatrix[0].xyz);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: flameFragment,
          ...additive,
          uniforms: { uTime: this.uniforms.uTime, uWake: this.uniforms.uWake },
        }),
        flames,
      );
      flame.renderOrder = 18;
      this.group.add(flame);
    }
  }

  load(): void {
    if (this.requested) return;
    this.requested = true;
    this.stories.forEach((id, i) => {
      void loadTexture(`${id}.webp`).then((t) => {
        this.textures[i] = t;
        if (i === 0) this.uniforms.uA.value = this.uniforms.uB.value = t;
      });
    });
  }

  /**
   * @param nearness 0 when this house is far from the reader, 1 when it is on stage.
   * @returns how awake the lamp is, for the shared point light.
   */
  update(time: number, dt: number, nearness: number, beat: number, still: boolean): number {
    if (nearness > 0) this.load();
    this.group.visible = nearness > 0.001 && this.uniforms.uA.value !== null;
    if (!this.group.visible) return 0;
    this.wake = damp(this.wake, nearness > 0.45 ? 1 : 0.42, 1.7, dt);
    const u = this.uniforms;
    u.uTime.value = still ? 2 : time;
    u.uWake.value = this.wake;
    if (this.incoming < 0 && beat !== this.current && this.textures[beat]) {
      this.incoming = beat;
      u.uA.value = this.textures[this.current];
      u.uB.value = this.textures[beat];
      u.uMix.value = 0;
    }
    if (this.incoming >= 0) {
      u.uMix.value = Math.min(1, u.uMix.value + dt / (still ? 0.01 : 1.25));
      if (u.uMix.value >= 1) {
        this.current = this.incoming;
        this.incoming = -1;
        u.uA.value = this.textures[this.current];
        u.uMix.value = 0;
      }
    }
    return this.wake * nearness;
  }
}

import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Texture,
} from 'three';
import { clamp, smooth } from '../math';
import { canvas, canvasTexture, loadImage, paperGrain } from '../textures';

/**
 * Moves a model between its studio pose (t = 0) and being used (t = 1).
 * `t` runs evenly; each part eases over its own stretch of it.
 */
export type Use = (t: number, dt: number) => void;

/** Eased progress over the stretch of `t` between two points. */
export const part = (t: number, from: number, to: number): number => smooth((t - from) / (to - from));

// ---- paper -----------------------------------------------------------------

const PAPER = '#f6ecd6';

/** Laid cream paper, ruled for the journal or left plain for the pen. */
export const paper = async (ruled: boolean): Promise<MeshStandardMaterial> => {
  const [c, ctx] = canvas(700, 1080);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 700, 1080);
  for (let i = 0; i < 1500; i++) {
    const [x, y, a] = [Math.random() * 700, Math.random() * 1080, Math.random() * 6.28];
    const long = 4 + Math.random() * 14;
    ctx.strokeStyle = i % 3 ? 'rgb(150 112 60 / 0.13)' : 'rgb(255 255 255 / 0.4)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * long, y + Math.sin(a) * long, x + Math.cos(a + 0.5) * long * 1.6, y + Math.sin(a + 0.5) * long * 1.6);
    ctx.stroke();
  }
  if (ruled) {
    ctx.fillStyle = 'rgb(94 11 21 / 0.26)';
    for (let y = 150; y < 960; y += 45) ctx.fillRect(60, y, 580, 1.6);
    const moth = await loadImage('tex/moth.svg');
    const w = 74;
    ctx.globalAlpha = 0.5;
    ctx.drawImage(moth, 350 - w / 2, 58, w, (w * moth.naturalHeight) / moth.naturalWidth);
    ctx.globalAlpha = 1;
  }
  return new MeshStandardMaterial({ map: canvasTexture(c, true), normalMap: paperGrain(128), normalScale: new Vector2(0.5, 0.5), roughness: 0.95, envMapIntensity: 0.7, side: DoubleSide });
};

// ---- journal ---------------------------------------------------------------

/** A sheet hinged at x = 0 that can stand, curl and lie down on either side. */
export const leaf = (length: number, height: number, material: MeshStandardMaterial): { mesh: Mesh; turn: (angle: number, curl: number) => void } => {
  const n = 18;
  const g = new PlaneGeometry(length, height, n, 1);
  const p = g.attributes.position;
  const turn = (angle: number, curl: number) => {
    let [x, z] = [0, 0];
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      p.setXYZ(i, x, height / 2, z);
      p.setXYZ(i + n + 1, x, -height / 2, z);
      // Paper leaves the binding upright, then settles.
      const settle = Math.PI / 2 + (angle - Math.PI / 2) * smooth(0.35 + s * 4);
      const a = settle - curl * s;
      x += (Math.cos(a) * length) / n;
      z += (Math.sin(a) * length) / n;
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  turn(0, 0);
  const mesh = new Mesh(g, material);
  mesh.frustumCulled = false;
  return { mesh, turn };
};

/** A satin ribbon through the given points, facing the reader. */
export const ribbonOf = (points: [number, number, number][], width: number): BufferGeometry => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const steps = 40;
  const position: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const { x, y, z } = curve.getPoint(i / steps);
    const notch = i === steps ? width / 2 : 0;
    position.push(x - width / 2, y, z, x, y + notch, z + 0.004, x + width / 2, y, z);
    if (i) {
      const p = i * 3;
      index.push(p - 3, p, p - 2, p - 2, p, p + 1, p - 2, p + 1, p - 1, p - 1, p + 1, p + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
};

// ---- candle ----------------------------------------------------------------

export interface Flame {
  group: Group;
  /** Draws one moment of the flame and returns how bright it is, 0 to 1. */
  burn: (strength: number, dt: number) => number;
}

export const flame = (): Flame => {
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uLit: { value: 0 } },
    // Always faces the reader, whichever way the jar is turned.
    vertexShader: `varying vec2 vP;
      void main() {
        vP = position.xy;
        gl_Position = projectionMatrix * (modelViewMatrix * vec4(0., 0., 0., 1.) + vec4(position.xy, 0., 0.));
      }`,
    fragmentShader: `uniform float uTime, uLit; varying vec2 vP;
      void main() {
        vec2 p = vP / vec2(.17, .62 * (.35 + .65 * uLit) * (1. + .05 * sin(uTime * 9.1) + .04 * sin(uTime * 14.7)));
        float h = clamp(p.y, 0., 1.);
        p.x += h * h * (.32 * sin(uTime * 2.3 + h * 2.) + .14 * sin(uTime * 6.7 + h * 5.));
        float wide = pow(max(h, 0.), .42) * pow(max(1. - h, 0.), .72) * 1.62;
        float edge = wide - abs(p.x);
        float body = smoothstep(0., .3, edge) * step(0., p.y) * step(p.y, 1.);
        float core = smoothstep(.12, .75, edge);
        vec3 c = mix(vec3(1., .42, .07), vec3(1., .83, .42), core);
        c = mix(c, vec3(1., .97, .86), smoothstep(.45, .95, core) * smoothstep(.12, .4, h));
        c = mix(vec3(.2, .28, .85), c, smoothstep(.0, .2, h));
        float a = body * mix(.35, 1., smoothstep(.0, .22, h));
        // The air around it.
        float halo = .42 * exp(-3.6 * length((vP - vec2(0., .22)) / vec2(.62, .72)));
        float fade = smoothstep(1.1, .5, length((vP - vec2(0., .22)) / vec2(.8, .95)));
        gl_FragColor = vec4(mix(vec3(1., .5, .14), c, a), max(a, halo * fade) * smoothstep(0., .25, uLit));
      }`,
  });
  const quad = new PlaneGeometry(1.7, 2);
  quad.translate(0, 0.2, 0);
  const mesh = new Mesh(quad, material);
  mesh.renderOrder = 5;
  mesh.frustumCulled = false;
  const light = new PointLight('#ff9a3c', 0, 7, 1.6);
  light.position.y = 0.34;
  const group = new Group();
  group.add(mesh, light);
  let time = 0;
  return {
    group,
    burn: (strength, dt) => {
      time += dt;
      const flicker = 0.88 + 0.07 * Math.sin(time * 8.3) + 0.05 * Math.sin(time * 13.9 + 1);
      material.uniforms.uTime.value = time;
      material.uniforms.uLit.value = strength;
      mesh.visible = strength > 0.001;
      light.intensity = 5 * strength * flicker;
      return strength * flicker;
    },
  };
};

// ---- pen -------------------------------------------------------------------

/** "sirat" in one joined hand, then the dot and the cross stroke. Units are the height of a small letter. */
const HAND: [number, number][][] = [
  [[0, 0.02], [0.3, 0.5], [0.52, 1.14], [0.6, 0.72], [0.64, 0.3], [0.46, 0], [0.24, 0.1], [0.62, 0.02], [0.92, 0.42], [1.16, 1], [1.12, 0.45], [1.22, 0.04], [1.48, 0.32], [1.72, 1.08], [1.86, 0.9], [2.1, 0.92], [2.06, 0.45], [2.16, 0.03], [2.4, 0.2], [2.68, 0.86], [2.98, 0.96], [2.66, 0.94], [2.48, 0.5], [2.6, 0.05], [2.88, 0.24], [3.08, 0.96], [3.05, 0.4], [3.17, 0.03], [3.42, 0.38], [3.74, 1.72], [3.68, 0.8], [3.76, 0.08], [4.02, 0.06], [4.4, 0.4]],
  [[1.2, 1.42], [1.25, 1.47]],
  [[3.36, 1.16], [3.8, 1.2], [4.3, 1.32]],
];

/** Paper on a desk, and ink that appears as the pen passes. */
export const desk = async (): Promise<{ group: Group; write: (k: number) => Vector3 }> => {
  const group = new Group();
  const sheet = new Mesh(new PlaneGeometry(2.7, 1.9), await paper(false));
  sheet.position.set(0.1, 0, -0.004);
  group.add(sheet);
  const size = 0.36;
  const at = ([x, y]: [number, number]) => new Vector3((x - 2.45) * size, (y - 0.75) * size, 0);
  const position: number[] = [];
  const index: number[] = [];
  /** Where the nib is at each step, how high it is lifted, and how much ink is down. */
  const path: { p: Vector3; ink: number }[] = [];
  HAND.forEach((stroke, n) => {
    const curve = new CatmullRomCurve3(stroke.map(at), false, 'centripetal');
    const steps = n ? 12 : 320;
    if (n) {
      const from = path[path.length - 1].p;
      const to = curve.getPoint(0);
      for (let i = 1; i <= 26; i++) {
        const p = from.clone().lerp(to, smooth(i / 26));
        p.z = Math.sin((i / 26) * Math.PI) * 0.16;
        path.push({ p, ink: index.length });
      }
    }
    for (let i = 0; i <= steps; i++) {
      const p = curve.getPointAt(i / steps);
      const d = curve.getTangentAt(i / steps);
      // Down strokes press harder than up strokes, as with a flexible nib.
      const half = 0.0085 + 0.0115 * clamp(-d.y * 1.2) + (n === 1 ? 0.008 : 0);
      position.push(p.x - d.y * half, p.y + d.x * half, 0.002, p.x + d.y * half, p.y - d.x * half, 0.002);
      if (i) {
        const k = position.length / 3;
        index.push(k - 4, k - 3, k - 2, k - 2, k - 3, k - 1);
      }
      path.push({ p, ink: index.length });
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const ink = new Mesh(g, new MeshPhysicalMaterial({ color: '#4a0710', roughness: 0.3, side: DoubleSide }));
  group.add(ink);
  return {
    group,
    write: (k) => {
      const step = path[Math.round(clamp(k) * (path.length - 1))];
      g.setDrawRange(0, step.ink);
      ink.visible = step.ink > 0;
      return step.p;
    },
  };
};

const [X, Y, Z, M] = [new Vector3(), new Vector3(), new Vector3(), new Matrix4()];

/** The turn that points a pen's long axis along `axis` with the top of its nib facing `up`. */
export const grip = (axis: Vector3, up: Vector3, out: Quaternion): Quaternion => {
  Y.copy(axis).normalize();
  Z.copy(up).addScaledVector(Y, -up.dot(Y)).normalize();
  X.crossVectors(Y, Z);
  return out.setFromRotationMatrix(M.makeBasis(X, Y, Z));
};

// ---- jacket ----------------------------------------------------------------

/** A tailor's form in a plain tee, for wearing the jacket. */
export const dressForm = (gold: MeshPhysicalMaterial): Group => {
  const group = new Group();
  const tee = new MeshStandardMaterial({ color: '#17120f', roughness: 0.95, envMapIntensity: 0.5 });
  const linen = new MeshStandardMaterial({ color: '#e2d2b6', roughness: 0.9, normalMap: paperGrain(128), envMapIntensity: 0.8 });
  const turned = (points: [number, number][], material: MeshStandardMaterial, deep: number) => {
    const mesh = new Mesh(new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 56), material);
    mesh.scale.z = deep;
    group.add(mesh);
    return mesh;
  };
  turned([[0.5, -1.2], [0.52, -0.4], [0.56, 0.2], [0.58, 0.5], [0.53, 0.72], [0.42, 0.86], [0.31, 0.95], [0.262, 1.02]], tee, 0.7);
  // The ribbed neckline.
  turned([[0.262, 1.0], [0.276, 1.02], [0.272, 1.05], [0.25, 1.055]], tee, 0.76);
  turned([[0.2, 0.9], [0.225, 1.0], [0.196, 1.1], [0.178, 1.22], [0.176, 1.4], [0.18, 1.44]], linen, 0.86);
  turned([[0.182, 1.435], [0.19, 1.45], [0.19, 1.472], [0.178, 1.485], [0.055, 1.503], [0.04, 1.53], [0.056, 1.565], [0.044, 1.6], [0, 1.612]], gold, 0.86);
  const pole = new Mesh(new CylinderGeometry(0.035, 0.035, 0.75, 20), gold);
  pole.position.y = -1.4;
  const foot = new Mesh(new LatheGeometry([[0, 0.07], [0.12, 0.06], [0.42, 0.02], [0.44, 0], [0, 0]].map(([r, y]) => new Vector2(r, y)).reverse(), 56), gold);
  foot.position.y = -1.76;
  group.add(pole, foot);
  return group;
};

// ---- mirror ----------------------------------------------------------------

/** Old shadow figures that surface in the glass as it tilts away from the reader. */
export const apparition = (textures: Texture[]): { mesh: Mesh; show: (k: number, tilt: number, dt: number) => void } => {
  const [tree, prince, dancer] = textures;
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTree: { value: tree }, uPrince: { value: prince }, uDancer: { value: dancer }, uShow: { value: 0 }, uTilt: { value: 0 }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uTree, uPrince, uDancer; uniform float uShow, uTilt, uTime; varying vec2 vP;
      float cut(sampler2D t, vec2 p, vec2 at, float size, float flip) {
        vec2 q = (p - at) / size;
        q.x *= flip;
        vec2 uv = vec2(q.x / .75, q.y) + .5;
        vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.));
        return smoothstep(.25, .6, texture2D(t, uv).r) * inside.x * inside.y;
      }
      void main() {
        // The glass is taller than it is wide.
        vec2 p = vP * vec2(.74, 1.);
        float ripple = .012 * sin(p.y * 13. + uTime * 1.7);
        // Reflections slide against the frame as it turns.
        float slide = uTilt * .55;
        float tree = cut(uTree, p + vec2(ripple, 0.), vec2(-slide * .5, .08), 1.5, 1.);
        float a = cut(uPrince, p + vec2(ripple, 0.), vec2(-.34 - slide, -.2), 1.12, 1.);
        float b = cut(uDancer, p + vec2(ripple, 0.), vec2(.34 - slide, -.2), 1.12, -1.);
        float figure = max(max(a, b), tree * .62);
        // A band of lamplight sweeps across with the tilt.
        float band = p.x * .8 + p.y * .45 - uTilt * 2.1;
        float sweep = exp(-band * band * 2.2);
        float woken = smoothstep(.06, .34, abs(uTilt));
        float light = uShow * woken * (.6 + .4 * sweep) * smoothstep(1.02, .8, length(vP));
        float glint = pow(max(0., sin(band * 9. + uTime * .8)), 22.) * sweep * .5;
        vec3 lamp = mix(vec3(.93, .55, .2), vec3(1., .84, .55), sweep) + glint;
        vec3 c = mix(lamp, vec3(.13, .02, .03), figure);
        gl_FragColor = vec4(c, light * mix(.72, .94, figure));
      }`,
  });
  const mesh = new Mesh(new CircleGeometry(1, 96), material);
  mesh.renderOrder = 3;
  return {
    mesh,
    show: (k, tilt, dt) => {
      material.uniforms.uShow.value = k;
      material.uniforms.uTilt.value = tilt;
      material.uniforms.uTime.value += dt;
      mesh.visible = k > 0.001;
    },
  };
};

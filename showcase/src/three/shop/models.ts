import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  MathUtils,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  MirroredRepeatWrapping,
  Path,
  Quaternion,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type InterleavedBufferAttribute,
  type Material,
  type Texture,
} from 'three';
import outline from '../../data/pin-outline.json';
import { clamp, lerp } from '../math';
import { canvas, canvasTexture, loadImage, loadTexture } from '../textures';
import { apparition, desk, dressForm, flame, grip, leaf, paper, part, ribbonOf, type Use } from './inuse';
import { loadShape, relief } from './relief';

/** Each builder returns a model about 3 units tall, centred on its turning axis. */
export type Build = (columns: number) => Promise<Group>;

const shop = (name: string, color = false): Promise<Texture> => loadTexture(`shop/${name}.webp`, color);

const brightGold = () => new MeshPhysicalMaterial({ color: '#e9bd68', metalness: 1, roughness: 0.2, envMapIntensity: 1.1 });

/** Maps a flat face straight onto a texture that covers w by h around the origin. */
const flatUv = (g: BufferGeometry, w: number, h: number, mirror = false): BufferGeometry => {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5;
    uv.set([mirror ? 1 - u : u, p.getY(i) / h + 0.5], i * 2);
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
};

/** Leather that repeats, at a grain size that suits the object. */
const leatherOf = async (repeat: number, color = '#ffffff'): Promise<MeshPhysicalMaterial> => {
  const [map, bumpMap] = await Promise.all([shop('leather', true), shop('leather')]);
  const [a, b] = [map.clone(), bumpMap.clone()];
  for (const t of [a, b]) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(repeat, repeat);
  }
  return new MeshPhysicalMaterial({ map: a, bumpMap: b, bumpScale: 1.4, color, roughness: 0.5, envMapIntensity: 0.75 });
};

/** Fine lines for the cut edge of a stack of paper. */
const pageEdge = (vertical: boolean): Texture => {
  const [c, ctx] = canvas(128, 128);
  ctx.fillStyle = '#d8c39a';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i++) {
    ctx.fillStyle = `rgb(74 48 20 / ${(0.06 + 0.3 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1)).toFixed(3)})`;
    if (vertical) ctx.fillRect(i, 0, 1, 128);
    else ctx.fillRect(0, i, 128, 1);
  }
  return canvasTexture(c, true);
};

// ---- the magazine ----------------------------------------------------------

const bind = (front: MeshPhysicalMaterial, back: MeshPhysicalMaterial): Group => {
  const [w, h, t] = [2.1, 2.97, 0.13];
  const side = new MeshStandardMaterial({ map: pageEdge(true), color: '#efe4cd', roughness: 0.9 });
  const cap = new MeshStandardMaterial({ map: pageEdge(false), color: '#efe4cd', roughness: 0.9 });
  const spine = new MeshPhysicalMaterial({ color: '#2a0a10', roughness: 0.45, clearcoat: 0.3 });
  const group = new Group();
  // Pages sit a hair inside the cover, as they do once a perfect-bound issue is trimmed.
  const block = new Mesh(new BoxGeometry(w - 0.012, h - 0.012, t - 0.016), [side, side, cap, cap, side, side]);
  const sheet = new BoxGeometry(w, h, 0.008);
  const cover = new Mesh(sheet, [side, spine, spine, spine, front, spine]);
  cover.position.z = t / 2 - 0.004;
  const rear = new Mesh(sheet, [spine, side, spine, spine, spine, back]);
  rear.position.z = -t / 2 + 0.004;
  const binding = new Mesh(new BoxGeometry(0.01, h, t), spine);
  binding.position.x = -w / 2;
  group.add(block, cover, rear, binding);
  return group;
};

const coated = (map: Texture | null, color = '#ffffff') =>
  new MeshPhysicalMaterial({ map, color, roughness: 0.42, clearcoat: 0.28, clearcoatRoughness: 0.3, envMapIntensity: 0.65 });

const magazine: Build = async () => {
  const [front, back] = await Promise.all([loadTexture('page-1.webp', true), loadTexture('page-72.webp', true)]);
  return bind(coated(front), coated(back));
};

/** An issue still to come: a dark cover that gives away nothing but the moth, in foil. */
const sealed = (issue: string, ink: string, foilColour: string): Build => async () => {
  const [moth] = await Promise.all([loadImage('tex/moth.svg'), document.fonts.load('500 200px "Playfair Display"')]);
  const [w, h] = [840, 1188];
  const [foil, f] = canvas(w, h);
  f.drawImage(moth, 90, 470, 660, (660 * moth.naturalHeight) / moth.naturalWidth);
  f.textAlign = 'center';
  f.font = '500 208px "Playfair Display", serif';
  f.fillText('SIRAT', w / 2, 300);
  f.font = '500 60px "Playfair Display", serif';
  f.fillText(issue, w / 2, 1060);
  f.globalCompositeOperation = 'source-in';
  f.fillStyle = foilColour;
  f.fillRect(0, 0, w, h);
  const [colour, c] = canvas(w, h);
  c.fillStyle = ink;
  c.fillRect(0, 0, w, h);
  c.drawImage(foil, 0, 0);
  // Green is roughness, blue is metalness.
  const [surface, s] = canvas(w, h);
  s.fillStyle = 'rgb(0 205 0)';
  s.fillRect(0, 0, w, h);
  f.fillStyle = 'rgb(0 70 255)';
  f.fillRect(0, 0, w, h);
  s.drawImage(foil, 0, 0);
  const cover = coated(canvasTexture(colour, true));
  cover.roughnessMap = cover.metalnessMap = canvasTexture(surface);
  cover.roughness = cover.metalness = 1;
  cover.envMapIntensity = 0.7;
  const back = coated(null, ink);
  back.envMapIntensity = 0.3;
  return bind(cover, back);
};

const next = sealed('02', '#2c040a', '#f5f2eb');
/** Further off, so its foil has barely caught the light. */
const later = sealed('03', '#0a090a', '#a81a1c');

// ---- moth pin --------------------------------------------------------------

/** Bright white metal, for the emblem that belongs to the page rather than the shop. */
const ivory = () => new MeshPhysicalMaterial({ color: '#f7f3ee', metalness: 0.35, roughness: 0.3, clearcoat: 0.6, envMapIntensity: 0.95 });

const moth = async (plate: [number, number, number], metal: () => MeshPhysicalMaterial): Promise<Group> => {
  const [photo, mask, normalMap] = await Promise.all([loadImage('tex/shop/pin.webp'), loadShape('pin-mask'), shop('pin-n')]);
  const [W, H] = [2.5, 1.477];
  const shape = new Shape((outline as [number, number][]).map(([x, y]) => new Vector2((x - 0.5) * W, (0.5 - y) * H)));
  const [colour, ctx] = canvas(photo.naturalWidth, photo.naturalHeight);
  ctx.drawImage(photo, 0, 0);
  const img = ctx.getImageData(0, 0, colour.width, colour.height);
  const [surface, sctx] = canvas(colour.width, colour.height);
  const orm = sctx.createImageData(colour.width, colour.height);
  // Plate the metal and leave the enamel as photographed.
  for (let i = 0; i < img.data.length; i += 4) {
    const m = mask.data[i + 2] / 255;
    const [r, g, b] = [img.data[i], img.data[i + 1], img.data[i + 2]];
    const l = clamp((r * 0.4 + g * 0.45 + b * 0.15) / 150 + 0.18, 0, 1.12);
    img.data[i] = r * (1 - m) + plate[0] * l * m;
    img.data[i + 1] = g * (1 - m) + plate[1] * l * m;
    img.data[i + 2] = b * (1 - m) + plate[2] * l * m;
    orm.data[i + 1] = 255 * (0.42 * (1 - m) + 0.24 * m);
    orm.data[i + 2] = 255 * m;
    orm.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  sctx.putImageData(orm, 0, 0);
  const gold = metal();
  const body = new Mesh(
    new ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.014, bevelSegments: 3, curveSegments: 4 }),
    gold,
  );
  body.position.z = -0.022;
  const surfaceMap = canvasTexture(surface);
  const enamel = new Mesh(
    flatUv(new ShapeGeometry(shape), W, H),
    new MeshPhysicalMaterial({
      map: canvasTexture(colour, true),
      metalnessMap: surfaceMap,
      roughnessMap: surfaceMap,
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
  group.add(body, enamel);
  for (const x of [-0.42, 0.42]) {
    const post = new Mesh(new CylinderGeometry(0.022, 0.022, 0.2, 12), gold);
    post.rotation.x = Math.PI / 2;
    post.position.set(x, 0.1, -0.14);
    const clutch = new Mesh(new CylinderGeometry(0.1, 0.12, 0.09, 28), gold);
    clutch.rotation.x = Math.PI / 2;
    clutch.position.set(x, 0.1, -0.2);
    group.add(post, clutch);
  }
  return group;
};

// ---- diary -----------------------------------------------------------------

let struck: Promise<Group> | undefined;
/** Struck once, then shared by the gift card and the jacket. */
const pin: Build = async () => (await (struck ??= moth([246, 200, 118], brightGold))).clone();

const diary: Build = async () => {
  const [front, frontBump, orm, back, backBump, leather, sheet] = await Promise.all([
    shop('diary-front', true),
    shop('diary-front'),
    shop('diary-orm'),
    shop('diary-back', true),
    shop('diary-back'),
    leatherOf(0.75),
    paper(true),
  ]);
  const [w, h, t] = [1.84, 2.88, 0.46];
  const board = 0.05;
  const z = t / 2;
  const group = new Group();

  const r = 0.03;
  const card = new Shape();
  card.moveTo(-w / 2, -h / 2);
  card.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  card.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  card.lineTo(-w / 2, h / 2);
  const bevel = 0.014;
  const slab = new ExtrudeGeometry(card, { depth: board - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 });
  slab.translate(0, 0, bevel);
  const face = flatUv(new ShapeGeometry(card), w, h);
  face.scale(1 - (bevel * 2) / w, 1 - (bevel * 2) / h, 1);
  const cloth = (map: Texture, bumpMap: Texture, gilt: boolean) =>
    new MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 1.7,
      roughness: gilt ? 1 : 0.5,
      metalness: gilt ? 1 : 0,
      roughnessMap: gilt ? orm : null,
      metalnessMap: gilt ? orm : null,
      envMapIntensity: 0.8,
    });
  const hinge = new Group();
  for (const side of [1, -1] as const) {
    const cover = new Group();
    const skin = new Mesh(face, side === 1 ? cloth(front, frontBump, true) : cloth(back, backBump, false));
    skin.position.z = board + 0.0008;
    cover.add(new Mesh(slab, leather), skin);
    if (side === 1) {
      // The front board swings on its hinge, with the endpaper on the inside.
      const lining = new Mesh(new BoxGeometry(w - 0.1, h - 0.1, 0.004), sheet);
      lining.position.z = -0.002;
      cover.add(lining);
      cover.position.x = w / 2;
      hinge.position.set(-w / 2, 0, z);
      hinge.add(cover);
      group.add(hinge);
      continue;
    }
    cover.position.z = side * z;
    cover.rotation.y = Math.PI;
    group.add(cover);
  }

  const page = [0, 1, 2, 3].map((i) => new MeshStandardMaterial({ map: pageEdge(i < 2), color: '#f0e2c2', roughness: 0.85 }));
  const block = new Mesh(new BoxGeometry(w - 0.02, h - 0.1, t - 0.03), [page[0], page[1], page[2], page[3], sheet, page[0]]);
  block.position.x = -0.06;
  group.add(block);

  // The spine: from one board, down into the hinge, round the back and up again.
  const x0 = -w / 2;
  const top = z + board;
  const profile: [number, number][] = [[x0 + 0.02, top], [x0 - 0.02, top - 0.012], [x0 - 0.05, top - 0.045], [x0 - 0.085, top - 0.012], [x0 - 0.12, top]];
  const arc = 18;
  for (let i = 1; i < arc; i++) {
    const a = (i / arc) * Math.PI;
    profile.push([x0 - 0.12 - Math.sin(a) * 0.17, Math.cos(a) * top]);
  }
  profile.push(...profile.slice(0, 5).reverse().map(([x, y]): [number, number] => [x, -y]));
  const bands = [0.2, 0.335, 0.795];
  const swell = (v: number) => bands.reduce((s, b) => s + 0.03 * Math.exp(-(((v - b) / 0.013) ** 2)), 0);
  const strip = (from: number, to: number, v0: number, v1: number, rows: number, lift: number): BufferGeometry => {
    const pts = profile.slice(from, to);
    const position: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (let j = 0; j <= rows; j++) {
      const v = v0 + ((v1 - v0) * j) / rows;
      let run = 0;
      pts.forEach(([x, y], i) => {
        if (i) run += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
        const k = i + from;
        const round = k > 4 && k < profile.length - 5 ? Math.sin(((k - 4) / arc) * Math.PI) ** 0.5 : 0;
        const out = swell(v) * round + lift;
        const a = Math.atan2(y / top, 1.2);
        position.push(x - Math.cos(a) * out, h * (0.5 - v), y + Math.sin(a) * out);
        uv.push(run, v * h);
        if (i && j) {
          const p = j * pts.length + i;
          index.push(p, p - 1, p - pts.length, p - 1, p - pts.length - 1, p - pts.length);
        }
      });
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  const wrap = leather.clone();
  wrap.side = DoubleSide;
  group.add(new Mesh(strip(0, profile.length, 0, 1, 120, 0), wrap));
  const gilt = brightGold();
  gilt.side = DoubleSide;
  for (const [v, thick] of [[0.045, 0.007], [0.058, 0.0028], [0.178, 0.0028], [0.222, 0.0028], [0.313, 0.0028], [0.357, 0.0028], [0.773, 0.0028], [0.817, 0.0028], [0.942, 0.0028], [0.955, 0.007]]) {
    group.add(new Mesh(strip(6, profile.length - 6, v - thick / 2, v + thick / 2, 1, 0.003), gilt));
  }
  // Closes the hollow between the pages and the spine.
  const head = new Shape(profile.map(([x, y]) => new Vector2(x, y)));
  for (const s of [1, -1]) {
    const cap = new Mesh(new ShapeGeometry(head), new MeshStandardMaterial({ color: '#3a0d12', roughness: 0.9, side: DoubleSide }));
    cap.rotation.x = -Math.PI / 2;
    cap.scale.y = -1;
    cap.position.y = s * (h / 2 - 0.05);
    group.add(cap);
  }

  // The ribbon marks the page: tucked under the cover, loose below it.
  const top0 = z - 0.011;
  const ribbon = ribbonOf([[-0.62, h / 2 - 0.05, top0], [-0.6, 0.6, top0], [-0.5, -0.5, top0], [-0.46, -h / 2 + 0.1, top0], [-0.43, -h / 2 - 0.04, top0 - 0.03], [-0.36, -h / 2 - 0.3, top0 - 0.1]], 0.1);
  group.add(new Mesh(ribbon, new MeshPhysicalMaterial({ color: '#6e0f1c', roughness: 0.55, sheen: 0.6, sheenColor: new Color('#c4475a'), side: DoubleSide })));

  const leaves = [0, 1, 2, 3, 4].map((i) => {
    const l = leaf(w - 0.1, h - 0.1, sheet);
    l.mesh.position.set(-w / 2 + 0.01, 0, z - 0.008);
    l.mesh.visible = false;
    group.add(l.mesh);
    return { ...l, i };
  });
  group.children.forEach((c) => (c.position.x += 0.12));
  // Everything sits in one holder, so the open book still turns about its middle.
  const book = new Group();
  book.add(...group.children);
  group.add(book);
  const use: Use = (t) => {
    const open = part(t, 0, 0.72);
    hinge.rotation.y = -open * 2.86;
    book.position.x = open * 0.72;
    for (const { mesh, turn, i } of leaves) {
      const k = part(t, 0.16 + i * 0.06, 0.74 + i * 0.065);
      mesh.visible = k > 0.002;
      turn(k * (2.8 - i * 0.05), Math.sin(k * Math.PI) * 0.9);
    }
  };
  group.userData.use = use;
  return group;
};

// ---- candle ----------------------------------------------------------------

const lit = new Color('#ff9a45');

const candle: Build = async () => {
  const labelMap = await shop('label', true);
  const [R, H] = [0.96, 2.1];
  const group = new Group();
  const jar = new Group();
  const y = (v: number) => v - H / 2;
  const wall = 0.055;
  const waxTop = 1.72;

  const inner = new MeshPhysicalMaterial({ color: '#7a1420', transparent: true, opacity: 0.66, roughness: 0.08, side: BackSide, envMapIntensity: 0.9, depthWrite: false });
  const lining = new Mesh(new CylinderGeometry(R - wall, R - wall, H - waxTop, 72, 1, true), inner);
  lining.position.y = y((H + waxTop) / 2);
  const shell = new Mesh(new CylinderGeometry(R, R, H - waxTop, 72, 1, true), inner);
  shell.position.y = lining.position.y;

  // Wax seen through red glass: lit near the surface, almost black at the foot.
  const [c, ctx] = canvas(8, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#a32a1f');
  g.addColorStop(0.14, '#7c1318');
  g.addColorStop(0.8, '#560a11');
  g.addColorStop(0.815, '#2a0408');
  g.addColorStop(0.86, '#4d0a10');
  g.addColorStop(1, '#22040a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 256);
  const glow = canvasTexture(c, true);
  const body = new Mesh(
    new LatheGeometry([[0, 0], [R - 0.1, 0], [R - 0.03, 0.03], [R - 0.006, 0.1], [R - 0.006, waxTop]].map(([a, b]) => new Vector2(a, b)), 96),
    new MeshPhysicalMaterial({ map: glow, emissiveMap: glow, emissive: '#ffffff', emissiveIntensity: 0.28, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.9 }),
  );
  // The gradient runs by height, not by distance along the profile.
  const uv = body.geometry.attributes.uv;
  const p = body.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, p.getY(i) / waxTop);
  body.position.y = y(0);

  const wax = new Mesh(
    new CircleGeometry(R - wall, 64),
    new MeshPhysicalMaterial({ color: '#f3dfc0', roughness: 0.55, sheen: 0.4, sheenColor: new Color('#ffd9a0'), emissive: '#5a2a18', emissiveIntensity: 0.25 }),
  );
  wax.rotation.x = -Math.PI / 2;
  wax.position.y = y(waxTop);
  const outer = new Mesh(
    new CylinderGeometry(R, R, H - waxTop, 96, 1, true),
    new MeshPhysicalMaterial({ color: '#6a0d16', transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.1, depthWrite: false }),
  );
  outer.position.y = lining.position.y;
  outer.renderOrder = 2;
  const rim = new Mesh(
    new TorusGeometry(R - wall / 2, wall / 2 + 0.004, 14, 96),
    new MeshPhysicalMaterial({ color: '#6d1019', roughness: 0.05, clearcoat: 1, envMapIntensity: 1.3 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = y(H);
  const wick = new Mesh(new CylinderGeometry(0.026, 0.032, 0.24, 10), new MeshStandardMaterial({ color: '#e9cf9f', roughness: 0.95 }));
  wick.position.y = y(waxTop + 0.12);
  wick.rotation.z = -0.05;

  const span = MathUtils.degToRad(84.6);
  const label = new Mesh(
    new CylinderGeometry(R + 0.006, R + 0.006, 1.03, 48, 1, true, -span / 2, span),
    new MeshStandardMaterial({ map: labelMap, bumpMap: labelMap, bumpScale: 0.5, roughness: 0.86, envMapIntensity: 0.55 }),
  );
  label.position.y = y(H * 0.545);
  label.rotation.y = 0.05;
  jar.add(shell, lining, body, wax, wick, outer, rim, label);
  group.add(jar);

  // The lid leans on the jar, brushed in circles like the photographed one.
  const [bc, bctx] = canvas(512, 512);
  const cone = bctx.createConicGradient(0.4, 256, 256);
  for (let i = 0; i <= 16; i++) cone.addColorStop(i / 16, i % 4 === 0 ? '#fbe6b4' : i % 2 ? '#c49c55' : '#8f6b33');
  bctx.fillStyle = cone;
  bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 230; i++) {
    bctx.strokeStyle = i % 2 ? 'rgb(255 240 200 / 0.09)' : 'rgb(60 36 8 / 0.12)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.arc(256, 256, i * 1.12 + 1, 0, 7);
    bctx.stroke();
  }
  const brushed = new MeshPhysicalMaterial({ map: canvasTexture(bc, true), metalness: 0.45, roughness: 0.4, envMapIntensity: 0.9 });
  const edge = new MeshPhysicalMaterial({ color: '#c8a25c', metalness: 1, roughness: 0.3 });
  const under = new MeshPhysicalMaterial({ color: '#8f7038', metalness: 1, roughness: 0.45 });
  const [Rl, thick, lean] = [0.93, 0.26, MathUtils.degToRad(17)];
  const lid = new Group();
  const round = 0.03;
  lid.add(
    new Mesh(new LatheGeometry([[Rl - round, thick / 2], [Rl - round * 0.3, thick / 2 - round * 0.3], [Rl, thick / 2 - round], [Rl, -thick / 2]].reverse().map(([a, b]) => new Vector2(a, b)), 96), edge),
  );
  const disc = new CircleGeometry(Rl - round, 96);
  const faceUp = new Mesh(disc, brushed);
  faceUp.rotation.x = -Math.PI / 2;
  faceUp.position.y = thick / 2;
  const faceDown = new Mesh(new CircleGeometry(Rl, 96), under);
  faceDown.rotation.x = Math.PI / 2;
  faceDown.position.y = -thick / 2;
  lid.add(faceUp, faceDown);
  lid.rotation.set(0, 0, Math.PI / 2 - lean);
  const stand = new Group();
  stand.add(lid);
  const rest = { x: -(R + 0.02 + Rl * Math.sin(lean) + (thick / 2) * Math.cos(lean)), y: y(Rl * Math.cos(lean) + (thick / 2) * Math.sin(lean)) };
  stand.rotation.y = MathUtils.degToRad(24);
  group.add(stand);
  const fire = flame();
  fire.group.position.y = y(waxTop + 0.13);
  jar.add(fire.group);
  const use: Use = (t, dt) => {
    // Up and clear of the glass first, then over and down to lean on the jar.
    const up = part(t, 0, 0.26);
    const over = part(t, 0.16, 0.56);
    const down = part(t, 0.38, 0.8);
    lid.position.set(rest.x * over, lerp(y(H) + thick / 2 + up * 0.42, rest.y, down), 0);
    lid.rotation.z = (Math.PI / 2 - lean) * part(t, 0.2, 0.7);
    jar.position.x = stand.position.x = 0.36 * part(t, 0.1, 0.7);
    const glow = fire.burn(part(t, 0.76, 1), dt);
    wax.material.emissive.set('#5a2a18').lerp(lit, glow);
    wax.material.emissiveIntensity = 0.25 + glow * 0.55;
    body.material.emissiveIntensity = 0.28 + glow * 0.95;
    group.userData.glow = glow;
  };
  use(0, 0);
  group.userData.use = use;
  return group;
};

// ---- pen in its box --------------------------------------------------------

const BOX_W = 1.32;
const BOX_H = 2.145 * BOX_W;
const coffin = (inset: number): Vector2[] => {
  const k = 1 - inset / 0.62;
  return [[-0.257, 0.5], [0.257, 0.5], [0.5, 0.2566], [0.24, -0.5], [-0.24, -0.5], [-0.5, 0.2566]].map(
    ([x, y]) => new Vector2(x * BOX_W * k, y * (BOX_H - inset * 2)),
  );
};

/** Photo pixels to model units, for everything measured on the pen. */
const PX = 2.8 / 1659;

const buildPen = async (): Promise<{ group: Group; cap: Group }> => {
  const [nibMap, bandMap] = await Promise.all([shop('nib', true), shop('band', true)]);
  const s = PX;
  const group = new Group();
  const cap = new Group();
  group.add(cap);
  const lacquer = new MeshPhysicalMaterial({ color: '#4a0710', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.95 });
  const gold = brightGold();
  /** Radius and distance from the cap's top, measured in photo pixels. */
  const turn = (points: [number, number][], material: Material, into = group) => {
    const mesh = new Mesh(new LatheGeometry(points.map(([r, d]) => new Vector2(r * s, (700 - d) * s)).reverse(), 48), material);
    into.add(mesh);
    return mesh;
  };
  const domeTop: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    domeTop.push([Math.sin(a) * 68, 25 + (1 - Math.cos(a)) * 52]);
  }
  turn(domeTop, lacquer, cap);
  turn([[68, 76], [72, 78], [73.5, 85], [73.5, 92], [72, 98], [70, 100]], gold, cap);
  turn([[72, 99], [73, 200], [75, 400], [76, 506]], lacquer, cap);
  turn([[76, 504], [80, 505], [82, 510], [82, 516], [80, 520], [80, 582], [82, 586], [82, 598], [80, 608], [68, 612]], gold, cap);
  // The dark inside of the cap, seen once it is off.
  turn([[67, 611], [66, 110], [0, 90]], new MeshStandardMaterial({ color: '#120305', roughness: 0.8 }), cap);
  // The barrel's far end, which the cap covers when it is posted.
  turn([[0, 158], [30, 161], [50, 172], [59, 192], [61, 215], [64, 420], [65.5, 612]], lacquer);
  const bandGold = brightGold();
  bandGold.color.set('#ffffff');
  const relieved = bandMap.clone();
  relieved.wrapS = MirroredRepeatWrapping;
  relieved.repeat.set(4, 0.6);
  relieved.offset.y = 0.32;
  bandGold.map = relieved;
  bandGold.bumpMap = relieved;
  bandGold.bumpScale = 2;
  bandGold.roughness = 0.28;
  turn([[80.6, 521], [80.6, 581]], bandGold, cap);
  turn([[67, 610], [68, 700], [68, 800], [66, 903], [64.5, 906], [65, 909], [61, 1000], [59, 1070], [60, 1132]], lacquer);
  turn([[60, 1131], [63, 1134], [63.5, 1148], [62, 1160], [58, 1164]], gold);
  turn([[56, 1163], [52, 1178], [44, 1184], [0, 1186]], new MeshPhysicalMaterial({ color: '#0d0a0c', roughness: 0.3, clearcoat: 0.6 }));

  // The nib: a curved sheet cut to the photographed outline.
  const widths: [number, number][] = [[1176, 41], [1240, 45], [1300, 50], [1318, 49], [1360, 27], [1395, 9], [1404, 4], [1412, 3]];
  const wide = (d: number) => {
    const i = Math.max(1, widths.findIndex(([y]) => y >= d));
    const [[y0, w0], [y1, w1]] = [widths[i - 1], widths[i]];
    return w0 + ((w1 - w0) * (d - y0)) / (y1 - y0);
  };
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const [rows, cols] = [40, 12];
  for (let j = 0; j <= rows; j++) {
    const d = 1176 + (236 * j) / rows;
    for (let i = 0; i <= cols; i++) {
      const x = ((i / cols) * 2 - 1) * wide(d);
      position.push(x * s, (700 - d) * s, (Math.sqrt(58 * 58 - x * x) - 24 - (d - 1176) * 0.1) * s);
      uv.push((x + 51) / 108, 1 - (d - 1168) / 252);
      if (i && j) {
        const p = j * (cols + 1) + i;
        index.push(p, p - cols - 1, p - 1, p - 1, p - cols - 1, p - cols - 2);
      }
    }
  }
  const sheet = new BufferGeometry();
  sheet.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  sheet.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  sheet.setIndex(index);
  sheet.computeVertexNormals();
  group.add(
    new Mesh(sheet, new MeshPhysicalMaterial({ map: nibMap, color: '#fff1d2', metalness: 0.72, roughness: 0.28, bumpMap: nibMap, bumpScale: 1.5, side: DoubleSide })),
  );
  const feed = new Mesh(new CylinderGeometry(20 * s, 6 * s, 170 * s, 16), new MeshStandardMaterial({ color: '#0d0a0c', roughness: 0.5 }));
  feed.position.set(0, (700 - 1262) * s, 8 * s);
  group.add(feed);

  // The clip narrows, then ends in a rounded tab.
  const clip = new Shape();
  const at = (x: number, d: number): [number, number] => [x * s, (700 - d) * s];
  clip.moveTo(...at(-29, 88));
  clip.lineTo(...at(29, 88));
  clip.bezierCurveTo(...at(27, 130), ...at(20, 170), ...at(20, 230));
  clip.lineTo(...at(22, 435));
  clip.bezierCurveTo(...at(22, 462), ...at(-22, 462), ...at(-22, 435));
  clip.lineTo(...at(-20, 230));
  clip.bezierCurveTo(...at(-20, 170), ...at(-27, 130), ...at(-29, 88));
  const polished = brightGold();
  polished.metalness = 0.72;
  polished.envMapIntensity = 1.5;
  const blade = new Mesh(new ExtrudeGeometry(clip, { depth: 6 * s, bevelThickness: 5 * s, bevelSize: 5 * s, bevelOffset: -5 * s, bevelSegments: 4 }), polished);
  blade.position.z = 82 * s;
  cap.add(blade);
  return { group, cap };
};

const pen: Build = async () => {
  const [lidMap, lidBump, lidOrm, fleece, leather, { group: instrument, cap }, table] = await Promise.all([
    shop('box-lid', true),
    shop('box-lid'),
    shop('box-orm'),
    shop('fleece', true),
    leatherOf(0.8, '#cfb0b4'),
    buildPen(),
    desk(),
  ]);
  const group = new Group();
  const soft = { bevelThickness: 0.014, bevelSize: 0.014, bevelOffset: -0.014, bevelSegments: 3 };
  const depth = 0.32;
  const pile = fleece.clone();
  pile.wrapS = pile.wrapT = RepeatWrapping;
  pile.repeat.set(1.3, 1.3);
  const cream = new MeshPhysicalMaterial({ map: pile, color: '#fff6e4', roughness: 1, sheen: 0.7, sheenColor: new Color('#fff3da'), sheenRoughness: 0.6, envMapIntensity: 0.55 });

  const wallOf = (outer: number, inner: number, d: number, material: Material) => {
    const shape = new Shape(coffin(outer));
    shape.holes.push(new Path(coffin(inner).reverse()));
    return new Mesh(new ExtrudeGeometry(shape, { depth: d - 0.028, ...soft }), material);
  };
  const tray = new Group();
  const walls = wallOf(0, 0.062, depth, leather);
  walls.position.z = 0.014;
  const lining = wallOf(0.05, 0.115, depth - 0.05, cream);
  lining.position.z = 0.014;
  const base = new Mesh(new ExtrudeGeometry(new Shape(coffin(0)), { depth: 0.02, ...soft }), leather);
  base.position.z = -0.01;
  const bed = new Mesh(new ShapeGeometry(new Shape(coffin(0.09))), cream);
  bed.position.z = 0.06;
  tray.add(walls, lining, base, bed);

  const lid = new Group();
  const block = new Mesh(new ExtrudeGeometry(new Shape(coffin(0)), { depth: 0.2, ...soft }), leather);
  const plate = new Mesh(
    flatUv(new ShapeGeometry(new Shape(coffin(0.012))), BOX_W, BOX_H),
    new MeshPhysicalMaterial({ map: lidMap, bumpMap: lidBump, bumpScale: 1.6, metalness: 1, roughness: 1, metalnessMap: lidOrm, roughnessMap: lidOrm, envMapIntensity: 0.85 }),
  );
  plate.position.z = 0.2145;
  lid.add(block, plate);

  tray.position.set(-0.69, 0, -0.14);
  tray.rotation.z = 0.018;
  lid.position.set(0.69, 0, -0.1);
  lid.rotation.z = -0.03;
  table.group.rotation.x = -0.82;
  table.group.position.set(-0.1, -0.72, 0);
  table.group.updateMatrix();
  group.add(tray, lid, table.group, instrument);

  // In the box the cap covers the nib; in use it sits on the other end.
  const laid = { p: new Vector3(0, 0.18, 0.215).applyAxisAngle(new Vector3(0, 0, 1), tray.rotation.z).add(tray.position), q: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), tray.rotation.z) };
  const held = new Vector3(-0.35, 0.1, 0.75);
  const up = new Vector3(0, 0, 1).transformDirection(table.group.matrix);
  const axis = new Vector3(0.3, 0.5, 0.78).transformDirection(table.group.matrix);
  const writing = grip(axis, up, new Quaternion());
  const tip = new Vector3(0, (700 - 1412) * PX, 10 * PX);
  const [nib, home] = [new Vector3(), new Vector3()];
  let written = 0;
  const use: Use = (t, dt) => {
    const away = part(t, 0.04, 0.34);
    for (const [box, dir] of [[tray, -1], [lid, 1]] as const) {
      box.visible = away < 0.999;
      box.scale.setScalar(Math.max(0.001, 1 - away));
      box.position.set(dir * (0.69 + away * 1.1), -away * 0.5, -0.12 - away * 1.6);
    }
    const page = part(t, 0.42, 0.78);
    table.group.visible = page > 0.001;
    table.group.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * page));
    table.group.position.y = lerp(-3.4, -0.72, page);
    table.group.updateMatrix();

    // Off along the barrel, round the side, and on to the far end.
    const off = part(t, 0.24, 0.46);
    const round = part(t, 0.4, 0.64);
    const post = part(t, 0.6, 0.76);
    cap.position.set(Math.sin(round * Math.PI) * 0.55, lerp((-112 - off * 640) * PX, (1 - post) * 640 * PX, round), Math.sin(round * Math.PI) * 0.35);
    cap.rotation.z = Math.PI * (1 - round);

    written = t < 1 ? 0 : Math.min(1, written + dt / 6.5);
    nib.copy(table.write(written));
    nib.z += 0.012 + 0.5 * (1 - part(t, 0.8, 1));
    nib.applyMatrix4(table.group.matrix);
    const lift = part(t, 0.02, 0.24);
    const set = part(t, 0.62, 0.98);
    instrument.quaternion.copy(laid.q).slerp(writing, set);
    home.copy(tip).applyQuaternion(writing);
    instrument.position.copy(laid.p).lerp(held, lift).lerp(nib.sub(home), set);
  };
  use(0, 0);
  group.userData.use = use;
  /** While the nib is moving, every frame counts. */
  group.userData.busy = () => written > 0 && written < 1;
  return group;
};

// ---- jacket ----------------------------------------------------------------

/** How far the zip is pulled down, as a share of the jacket's height, and how wide it falls open at the neck. */
const ZIP = { from: 0.12, to: 0.5, gap: 0.15 };

/** Adds the worn shape: a rounder body, a fuller sleeve and the front falling open. */
const wear = (g: BufferGeometry, side: 1 | -1, w: number, h: number, columns: number): void => {
  const rest = g.attributes.position;
  const shape = new Float32Array(rest.count * 3);
  for (let i = 0; i < rest.count; i++) {
    let [x, y, z] = [rest.getX(i), rest.getY(i), rest.getZ(i)];
    const [u, v] = [x / w, 0.5 - y / h];
    // Chest and back round out; the hem gathers in a little.
    const body = Math.max(0, 1 - (u / 0.32) ** 2);
    // The far side of the hood shows through the neck, so it has to stay behind the form.
    const neck = side === 1 ? clamp(((0.2 - v) * 1.02 - Math.abs(u)) / 0.012) * clamp((v - 0.05) / 0.05) : 0;
    z = lerp(z * (1.28 + 0.24 * body * (1 - 0.5 * v)), -0.27, neck);
    if (side === 1) {
      const k = clamp((ZIP.to - v) / (ZIP.to - ZIP.from));
      const near = Math.exp(-((u / 0.13) ** 2));
      const open = ZIP.gap * k ** 1.25 * near;
      if (Math.abs(u) > 0.5 / columns) x += Math.sign(u) * open * w * 0.5;
      z += open * 0.22;
    }
    shape.set([x, y, z], i * 3);
  }
  const worn = g.clone();
  worn.setAttribute('position', new BufferAttribute(shape, 3));
  g.morphAttributes.position = [worn.attributes.position as BufferAttribute];
};

/** The depth of the cloth nearest a point on the front. */
const surfaceAt = (p: BufferAttribute | InterleavedBufferAttribute, x: number, y: number): number => {
  let [near, z] = [Infinity, 0];
  for (let i = 0; i < p.count; i++) {
    const d = (p.getX(i) - x) ** 2 + (p.getY(i) - y) ** 2;
    if (d < near) [near, z] = [d, p.getZ(i)];
  }
  return z;
};

/** Cuts the front along the zip once it is open, so the layer underneath shows. */
const unzip = (material: MeshPhysicalMaterial, columns: number, worn: { value: number }): void => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWorn = worn;
    shader.fragmentShader = `uniform float uWorn;\n${shader.fragmentShader}`.replace(
      '#include <map_fragment>',
      `if (uWorn > .02 && abs(vMapUv.x - .5) < ${(1 / columns).toFixed(5)} && 1. - vMapUv.y < ${ZIP.to.toFixed(3)}) discard;
      #include <map_fragment>`,
    );
  };
};

const jacket: Build = async (columns) => {
  const group = new Group();
  const H = 2.9;
  const W = (H * 892) / 1114;
  const worn = { value: 0 };
  const cloth: Mesh[] = [];
  const [badge] = await Promise.all([
    pin(columns),
    ...([['front', 1], ['back', -1]] as const).map(async ([name, side]) => {
      const [shape, map, bumpMap, orm] = await Promise.all([
        loadShape(`jacket-${name}-shape`),
        shop(`jacket-${name}`, true),
        shop(`jacket-${name}`),
        shop(`jacket-${name}-orm`),
      ]);
      const geometry = relief(shape, W, H, 0.34, side, columns);
      wear(geometry, side, W, H, columns);
      const material = new MeshPhysicalMaterial({
            map,
            bumpMap,
            bumpScale: 2.2,
            roughness: 1,
            metalness: 0.75,
            roughnessMap: orm,
            metalnessMap: orm,
            sheen: 0.35,
            sheenRoughness: 0.5,
            sheenColor: new Color('#8d3346'),
            envMapIntensity: 0.8,
            side: DoubleSide,
          });
      if (side === 1) unzip(material, columns, worn);
      const mesh = new Mesh(geometry, material);
      cloth[side === 1 ? 0 : 1] = mesh;
      group.add(mesh);
    }),
  ]);
  const form = dressForm(brightGold());
  group.add(form);
  // Opposite the INKSPIRE crest.
  const front = cloth[0].geometry.morphAttributes.position![0];
  const [left, middle, right] = [-0.55, -0.4, -0.25].map((x) => surfaceAt(front, x, 0.5));
  const chest = Math.max(middle, (left + right) / 2) + 0.045;
  badge.position.set(-0.4, 0.5, chest);
  badge.rotation.set(-0.06, -Math.atan2(right - left, 0.3) * 0.5, 0.08);
  group.add(badge);
  const use: Use = (t) => {
    // The form rises into the jacket, which then fills out around it.
    const rise = part(t, 0, 0.6);
    form.visible = rise > 0.001;
    form.position.y = (1 - rise) * -0.5;
    form.scale.set(lerp(0.7, 1, rise), lerp(0.7, 1, rise), lerp(0.35, 1, rise));
    worn.value = part(t, 0.18, 0.78);
    for (const m of cloth) if (m.morphTargetInfluences) m.morphTargetInfluences[0] = worn.value;
    const pinned = part(t, 0.74, 1);
    badge.visible = pinned > 0.001;
    badge.scale.setScalar(0.155 * pinned + 0.0001);
    badge.position.z = chest + (1 - pinned) * 0.5;
  };
  use(0, 0);
  group.userData.use = use;
  return group;
};

// ---- mirror ----------------------------------------------------------------

const mirror: Build = async (columns) => {
  const [shape, map, bumpMap, ...figures] = await Promise.all([
    loadShape('mirror-shape'),
    shop('mirror', true),
    shop('mirror'),
    ...['gunungan', 'prince', 'dancer'].map((n) => loadTexture(`shadow/${n}.webp`)),
  ]);
  const H = 2.98;
  const W = (H * 1042) / 2122;
  const brass = new MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 2.4,
    color: '#fffaf0',
    metalness: 0.6,
    roughness: 0.42,
    envMapIntensity: 1.6,
    side: DoubleSide,
  });
  const group = new Group();
  for (const side of [1, -1] as const) group.add(new Mesh(relief(shape, W, H, 0.062, side, Math.max(170, Math.round(columns * 1.3)), true), brass));
  const oval = new CircleGeometry(1, 96);
  const place = (mesh: Mesh, z: number) => {
    mesh.scale.set(0.3795 * W, 0.2545 * H, 1);
    mesh.position.set(0, 0.1706 * H, z);
    group.add(mesh);
    return mesh;
  };
  // Silvered glass: a soft daylight sheen of its own, under the reflections of the room.
  const [c, ctx] = canvas(256, 256);
  const sheen = ctx.createLinearGradient(40, 0, 216, 256);
  sheen.addColorStop(0, '#efebe4');
  sheen.addColorStop(0.45, '#b9b4ae');
  sheen.addColorStop(1, '#8a8480');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 256);
  const silver = new MeshPhysicalMaterial({ map: canvasTexture(c, true), metalness: 0.55, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.2 });
  place(new Mesh(oval, silver), 0.01);
  place(new Mesh(oval, new MeshPhysicalMaterial({ color: '#94794f', metalness: 0.8, roughness: 0.45 })), -0.01).rotation.y = Math.PI;
  const ghosts = apparition(figures);
  place(ghosts.mesh, 0.014);
  const use: Use = (t, dt) => ghosts.show(part(t, 0.1, 1), Math.atan2(Math.sin(group.rotation.y), Math.cos(group.rotation.y)) + group.rotation.x * 0.7, dt);
  use(0, 0);
  group.userData.use = use;
  return group;
};

// ---- sound wave ------------------------------------------------------------

/**
 * The podcast's sound as rows of red reeds. The front row is what is playing
 * now, and each row behind it is a moment earlier.
 */
const wave: Build = async (columns) => {
  const [across, rows] = columns > 120 ? [48, 11] : [36, 8];
  const [width, depth] = [4.9, 1.9];
  const reed = new CylinderGeometry(0.028, 0.028, 1, 8);
  const reeds = new InstancedMesh(reed, new MeshStandardMaterial({ color: '#ffffff', metalness: 0.75, roughness: 0.34 }), across * rows);
  reeds.instanceMatrix.setUsage(DynamicDrawUsage);
  reeds.frustumCulled = false;
  const [near, away, tint] = [new Color('#e32626'), new Color('#4a040e'), new Color()];
  const past: Float32Array[] = Array.from({ length: rows }, () => new Float32Array(across).fill(0.02));
  for (let r = 0; r < rows; r++) for (let i = 0; i < across; i++) reeds.setColorAt(r * across + i, tint.copy(near).lerp(away, (r / (rows - 1)) ** 0.7));
  const m = new Matrix4();
  const group = new Group();
  group.add(reeds);
  let clock = 0;
  let carry = 0;
  const pose = (dt: number, levels: Float32Array | null): void => {
    clock += dt;
    carry += dt;
    if (carry > 0.07) {
      carry %= 0.07;
      const oldest = past.pop() as Float32Array;
      oldest.set(past[0]);
      past.unshift(oldest);
    }
    const front = past[0];
    for (let i = 0; i < across; i++) {
      const mid = Math.abs(i / (across - 1) - 0.5) * 2;
      // Speech sits low in the range, so the low notes go to the middle.
      const heard = levels ? levels[Math.floor(mid * (levels.length - 1))] : 0;
      const rest = 0.17 + 0.15 * Math.sin(i * 0.42 + clock * 1.3) * Math.sin(i * 0.17 - clock * 0.7);
      const goal = Math.max(rest, heard * (1 - mid * 0.45) * 1.25);
      front[i] += (goal - front[i]) * Math.min(1, dt * (goal > front[i] ? 26 : 9));
    }
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < across; i++) {
        const h = 0.05 + past[r][i] * 1.5 * (1 - (r / rows) * 0.45);
        m.makeScale(1, h, 1).setPosition((i / (across - 1) - 0.5) * width, 0, depth / 2 - (r / (rows - 1)) * depth);
        reeds.setMatrixAt(r * across + i, m);
      }
    }
    reeds.instanceMatrix.needsUpdate = true;
  };
  // A shape to start from, so it never opens as a flat grid.
  for (let i = 0; i < 40; i++) pose(0.08, null);
  group.userData.tick = pose;
  return group;
};

// ---- emblem ----------------------------------------------------------------

/** The moth and its ring, struck in white enamel, for the back of the About section. */
const emblem: Build = async () => {
  const wings = await moth([250, 246, 240], ivory);
  const group = new Group();
  wings.scale.setScalar(0.92);
  group.add(wings);
  for (const [r, tube, tilt] of [[1.52, 0.018, 0], [1.62, 0.008, 0]]) {
    const ring = new Mesh(new TorusGeometry(r, tube, 10, 160), ivory());
    ring.rotation.x = tilt;
    group.add(ring);
  }
  const orbit = new Mesh(new TorusGeometry(1.86, 0.011, 10, 180), ivory());
  orbit.rotation.set(1.15, 0.4, 0);
  group.add(orbit);
  group.userData.tick = (dt: number) => {
    orbit.rotation.z += dt * 0.12;
  };
  return group;
};

export const BUILDERS = { magazine, next, later, pin, diary, candle, pen, jacket, mirror, wave, emblem } satisfies Record<string, Build>;
export type ModelId = keyof typeof BUILDERS;

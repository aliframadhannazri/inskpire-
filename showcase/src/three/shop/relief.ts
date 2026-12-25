import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { clamp } from '../math';
import { canvas, loadImage } from '../textures';

/** Red is coverage, green is height, blue is the signed distance to the outline. */
export type Shape = ImageData;

export const loadShape = async (name: string): Promise<Shape> => {
  const img = await loadImage(`tex/shop/${name}.webp`);
  const [, ctx] = canvas(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
};

/** Pixels either side of the outline that the distance channel covers. */
const REACH = 24;

/**
 * One side of an object, raised from its height field. Vertices just outside
 * the outline are pulled onto it, so the edge is real geometry and two sides
 * meet in a clean seam. `flip` shows the picture reversed on the far side.
 */
export const relief = (shape: Shape, w: number, h: number, depth: number, side: 1 | -1, columns: number, flip = false): BufferGeometry => {
  const rows = Math.round((columns * h) / w);
  const sample = (u: number, v: number, channel: 0 | 1 | 2): number => {
    const x = clamp(u) * (shape.width - 1);
    const y = clamp(v) * (shape.height - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, shape.width - 1);
    const y1 = Math.min(y0 + 1, shape.height - 1);
    const at = (px: number, py: number) => shape.data[(py * shape.width + px) * 4 + channel];
    const fx = x - x0;
    const fy = y - y0;
    return ((at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy) / 255;
  };
  const count = (columns + 1) * (rows + 1);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  /** 0 outside, 1 on the outline, 2 inside. */
  const kind = new Uint8Array(count);
  const inside = (i: number, j: number) => i >= 0 && j >= 0 && i <= columns && j <= rows && sample(i / columns, j / rows, 2) > 0.5;
  const n = new Vector3();
  const e = 1.2 / columns;
  const [du, dv] = [1.5 / shape.width, 1.5 / shape.height];
  for (let j = 0, k = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++, k++) {
      let u = i / columns;
      let v = j / rows;
      if (inside(i, j)) kind[k] = 2;
      else if (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1) || inside(i - 1, j - 1) || inside(i + 1, j + 1) || inside(i - 1, j + 1) || inside(i + 1, j - 1)) kind[k] = 1;
      else continue;
      if (kind[k] === 1) {
        let gx = 0;
        let gy = 0;
        for (let step = 0; step < 4; step++) {
          gx = sample(u + du, v, 2) - sample(u - du, v, 2);
          gy = sample(u, v + dv, 2) - sample(u, v - dv, 2);
          const length = Math.hypot(gx, gy) || 1;
          const away = (0.5 - sample(u, v, 2)) * REACH * 2;
          u += ((gx / length) * away) / shape.width;
          v += ((gy / length) * away) / shape.height;
        }
        n.set(-gx, gy, 0.001).normalize();
      } else {
        const gx = ((sample(u + e, v, 1) - sample(u - e, v, 1)) * depth) / (2 * e * w);
        const gy = ((sample(u, v - e, 1) - sample(u, v + e, 1)) * depth) / (2 * e * h);
        n.set(-gx, -gy, 1).normalize();
      }
      const z = kind[k] === 1 ? 0 : sample(u, v, 1) * depth;
      position.set([(u - 0.5) * w, (0.5 - v) * h, side * z], k * 3);
      normal.set([n.x, n.y, side * n.z], k * 3);
      uv.set([side === 1 || flip ? u : 1 - u, 1 - v], k * 2);
    }
  }
  const index: number[] = [];
  const add = (a: number, b: number, c: number) => {
    if (!kind[a] || !kind[b] || !kind[c] || kind[a] + kind[b] + kind[c] === 3) return;
    if (side === 1) index.push(a, b, c);
    else index.push(a, c, b);
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const a = j * (columns + 1) + i;
      const c = a + columns + 1;
      // Split the square along whichever diagonal stays inside the outline.
      if (kind[a] + kind[c + 1] >= kind[a + 1] + kind[c]) {
        add(a, c, c + 1);
        add(a, c + 1, a + 1);
      } else {
        add(a, c, a + 1);
        add(a + 1, c, c + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
};

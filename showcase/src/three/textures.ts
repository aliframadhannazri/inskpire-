import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from 'three';

const loader = new TextureLoader();
const cache = new Map<string, Promise<Texture>>();

export const loadTexture = (name: string, color = false): Promise<Texture> => {
  const key = `${name}:${color}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = loader.loadAsync(`tex/${name}`).then((t) => {
      t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
      t.anisotropy = 8;
      t.minFilter = LinearMipmapLinearFilter;
      t.magFilter = LinearFilter;
      return t;
    });
    cache.set(key, hit);
  }
  return hit;
};

export const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });

export const canvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2D canvas is not available');
  return [c, ctx];
};

export const canvasTexture = (c: HTMLCanvasElement, color = false): CanvasTexture => {
  const t = new CanvasTexture(c);
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Uncoated paper: fine tooth plus a few longer fibres, as a tiling normal map. */
export const paperGrain = (size = 256): CanvasTexture => {
  const height = new Float32Array(size * size);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < height.length; i++) height[i] = rnd() * 0.55;
  for (let f = 0; f < 420; f++) {
    let x = rnd() * size;
    let y = rnd() * size;
    let a = rnd() * 6.28;
    const lift = 0.35 + rnd() * 0.5;
    for (let s = 0; s < 16; s++) {
      height[(((y | 0) + size) % size) * size + (((x | 0) + size) % size)] += lift;
      a += (rnd() - 0.5) * 0.5;
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  const [c, ctx] = canvas(size, size);
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      img.data[i] = 128 + (at(x - 1, y) - at(x + 1, y)) * 60;
      img.data[i + 1] = 128 + (at(x, y + 1) - at(x, y - 1)) * 60;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = canvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(5, 7);
  return t;
};

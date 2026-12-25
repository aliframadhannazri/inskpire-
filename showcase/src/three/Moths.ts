import { DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, type CanvasTexture } from 'three';
import { damp } from './math';
import { canvas, canvasTexture, loadImage } from './textures';

interface Moth {
  group: Group;
  size: number;
  left: Group;
  right: Group;
  phase: number;
  orbit: Vector3;
}

const COUNT = 3;

/** The drawing in one flat colour. */
const paint = (image: HTMLImageElement, colour: string): HTMLCanvasElement => {
  const [c, ctx] = canvas(512, 256);
  ctx.drawImage(image, 0, 0, 512, 256);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 512, 256);
  return c;
};

/** Three white moths that keep near the reader's light. */
export class Moths {
  readonly group = new Group();
  private readonly moths: Moth[] = [];
  private readonly lure = new Vector3(0, 0, 1.2);
  private readonly next = new Vector3();

  async load(): Promise<void> {
    const [line, solid] = await Promise.all([loadImage('tex/moth.svg'), loadImage('tex/moth-solid.svg')]);
    const [c, ctx] = canvas(512, 256);
    ctx.drawImage(paint(solid, '#6b0f1a'), 0, 0);
    ctx.drawImage(paint(line, '#f5f2eb'), 0, 0);
    const map: CanvasTexture = canvasTexture(c, true);
    const material = new MeshStandardMaterial({
      map,
      alphaTest: 0.4,
      side: DoubleSide,
      roughness: 0.42,
      metalness: 0.55,
      emissive: '#F5F2EB',
      emissiveMap: map,
      emissiveIntensity: 0.35,
    });
    const wing = (side: 0 | 1) => {
      const g = new PlaneGeometry(0.5, 0.5);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + side * 0.5);
      g.translate(side ? 0.25 : -0.25, 0, 0);
      return g;
    };
    const geometries = [wing(0), wing(1)];
    for (let i = 0; i < COUNT; i++) {
      const group = new Group();
      const left = new Group();
      const right = new Group();
      left.add(new Mesh(geometries[0], material));
      right.add(new Mesh(geometries[1], material));
      group.add(left, right);
      this.moths.push({ group, size: 0.34 + i * 0.1, left, right, phase: i * 2.4, orbit: new Vector3(1.5 + i * 0.35, 0.9 + i * 0.22, 0.7) });
      this.group.add(group);
    }
  }

  update(time: number, dt: number, light: { x: number; y: number }, still: boolean, size = 1): void {
    this.lure.x = damp(this.lure.x, light.x * 2.1, 0.9, dt);
    this.lure.y = damp(this.lure.y, light.y * 1.2, 0.9, dt);
    for (const m of this.moths) {
      const t = (still ? 3 : time * 0.42) + m.phase;
      this.next.set(
        this.lure.x + Math.sin(t) * m.orbit.x + Math.sin(t * 2.7) * 0.3,
        this.lure.y + Math.cos(t * 1.24) * m.orbit.y + Math.sin(t * 3.9) * 0.14,
        this.lure.z + Math.sin(t * 0.8 + 1) * m.orbit.z,
      );
      const dx = this.next.x - m.group.position.x;
      m.group.position.lerp(this.next, still ? 1 : 1 - Math.exp(-3 * dt));
      m.group.rotation.set(-0.55, 0, Math.max(-0.8, Math.min(0.8, -dx * 1.8)));
      const flap = still ? 0.5 : Math.sin(time * 11 + m.phase * 5) * 0.75 + 0.35;
      m.group.scale.setScalar(m.size * size);
      m.left.rotation.y = flap;
      m.right.rotation.y = -flap;
    }
  }
}

import { PerspectiveCamera, PointLight, Scene, Vector2, Vector3, type Texture, type WebGLRenderer } from 'three';
import { CHAMBERS } from '../../data/houses';
import { clamp, lerp, smooth } from '../math';
import { Chamber } from './Chamber';

const FOV = 32;
const TAN = Math.tan((FOV * Math.PI) / 360);

/** Three houses set along a bend, so leaving one brings the next into view. */
const SITES: { position: Vector3; yaw: number; from: number; to: number; side: 1 | -1 }[] = [
  { position: new Vector3(-6, 0, -20), yaw: 0.26, from: -0.36, to: 0.3, side: 1 },
  { position: new Vector3(7, 0, -46), yaw: -0.3, from: 0.36, to: -0.32, side: -1 },
  { position: new Vector3(-5, 0, -72), yaw: 0.24, from: -0.34, to: 0.34, side: 1 },
];

interface Pose {
  position: Vector3;
  target: Vector3;
  /** How far the picture is pushed aside for the words, as a share of the screen. */
  shift: Vector2;
}

interface Track {
  element: HTMLElement;
  start: number;
  end: number;
}

const newPose = (): Pose => ({ position: new Vector3(), target: new Vector3(), shift: new Vector2() });

/** Three shadow screens. Scrolling walks the camera round each and on to the next. */
export class Houses {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  private readonly lamp = new PointLight('#ffc27a', 0, 14, 1.35);
  private readonly chambers: Chamber[];
  private readonly tracks: Track[];
  private readonly pose = newPose();
  private readonly next = newPose();
  private width = 1;
  private height = 1;
  private aspect = 1;

  constructor(sections: HTMLElement[], shafts: number, environment: Texture | null) {
    this.tracks = sections.map((element) => ({ element, start: 0, end: 0 }));
    this.chambers = CHAMBERS.map((data, i) => new Chamber(data, SITES[i].position, SITES[i].yaw, shafts));
    this.chambers.forEach((c) => this.scene.add(c.group));
    this.scene.add(this.lamp);
    this.scene.environment = environment;
  }

  preload(): void {
    this.chambers[0].load();
  }

  measure(width: number, height: number): void {
    [this.width, this.height, this.aspect] = [width, height, width / height];
    this.camera.aspect = this.aspect;
    for (const track of this.tracks) {
      const box = track.element.getBoundingClientRect();
      track.start = box.top + window.scrollY;
      track.end = Math.max(track.start, track.start + box.height - height);
    }
  }

  /** Distance that fits a box of w by h into the given share of the view. */
  private fit(w: number, h: number, shareW: number, shareH: number): number {
    return Math.max(h / (2 * TAN * shareH), w / (2 * TAN * this.aspect * shareW));
  }

  private stand(i: number, p: number, out: Pose): void {
    const site = SITES[i];
    const portrait = this.aspect < 0.9;
    const angle = site.yaw + lerp(site.from, site.to, p);
    const near = portrait ? this.fit(6.2, 4.13, 1.28, 0.62) : Math.max(8.4, this.fit(6.2, 4.13, 0.72, 0.8));
    const r = near * (1.16 - 0.2 * Math.sin(p * Math.PI));
    out.position.set(site.position.x + Math.sin(angle) * r, 0.05 + 0.5 * p, site.position.z + Math.cos(angle) * r);
    out.target.set(site.position.x, portrait ? 0 : 0.12, site.position.z);
    if (portrait) out.shift.set(0, 0.17);
    else out.shift.set(0.198 * site.side, 0);
  }

  private solve(y: number): void {
    const { tracks, pose, next } = this;
    let i = tracks.length - 1;
    while (i > 0 && y < tracks[i].start) i--;
    const a = tracks[i];
    const b = tracks[i + 1];
    this.stand(i, clamp((y - a.start) / Math.max(1, a.end - a.start)), pose);
    if (!b || y <= a.end) return;
    const t = smooth((y - a.end) / Math.max(1, b.start - a.end));
    this.stand(i + 1, 0, next);
    pose.position.lerp(next.position, t);
    pose.target.lerp(next.target, t);
    pose.shift.lerp(next.shift, t);
    // Swing wide between houses rather than cutting through a wall.
    pose.position.y += Math.sin(t * Math.PI) * 0.7;
  }

  /** 1 while a house is on stage, fading over the screen either side of it. */
  private presence({ start, end }: Track, y: number): number {
    if (y < start) return clamp(1 - (start - y) / this.height);
    return y > end ? clamp(1 - (y - end) / this.height) : 1;
  }

  frame(renderer: WebGLRenderer, time: number, dt: number, scroll: number, pointer: { x: number; y: number }, still: boolean): void {
    const first = this.tracks[0].start - scroll;
    const last = this.tracks[this.tracks.length - 1].end + this.height - scroll;
    const near = first < this.height * 2 && last > -this.height;
    if (!near) return;

    this.solve(scroll);
    this.camera.position.copy(this.pose.position);
    this.camera.position.x += pointer.x * 0.16;
    this.camera.position.y -= pointer.y * 0.1;
    this.camera.lookAt(this.pose.target);
    const { shift } = this.pose;
    this.camera.setViewOffset(this.width, this.height, -shift.x * this.width, shift.y * this.height, this.width, this.height);
    this.camera.updateMatrixWorld();

    let brightest = 0;
    this.lamp.intensity = 0;
    this.chambers.forEach((chamber, i) => {
      const { start, end } = this.tracks[i];
      const beat = Math.min(2, Math.floor(clamp((scroll - start) / Math.max(1, end - start)) * 3));
      const power = chamber.update(time, dt, this.presence(this.tracks[i], scroll), beat, still);
      if (power <= brightest) return;
      brightest = power;
      this.lamp.position.copy(chamber.lamp);
      this.lamp.intensity = 26 * power;
    });

    // The sections above and below slide past like sheets, so the houses stop at their seams.
    const top = clamp(first / this.height) * this.height;
    const bottom = clamp(last / this.height) * this.height;
    if (bottom - top < 1) return;
    renderer.setScissorTest(true);
    renderer.setScissor(0, this.height - bottom, this.width, bottom - top);
    renderer.render(this.scene, this.camera);
    renderer.setScissorTest(false);
  }
}

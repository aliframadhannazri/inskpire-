import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, type Texture, type WebGLRenderer } from 'three';

/**
 * A small dark room with three softboxes, baked once. Gold needs something
 * bright to reflect and something dark beside it, which a plain sky can't give.
 * `daylight` drains the lamplight colour, for objects whose own colour matters.
 */
export const buildEnvironment = (renderer: WebGLRenderer, daylight = 0): Texture => {
  const scene = new Scene();
  const box = new BoxGeometry(1, 1, 1);
  const tone = (color: string): Color => {
    const c = new Color(color);
    const grey = c.r * 0.3 + c.g * 0.6 + c.b * 0.1;
    return c.lerp(new Color(grey, grey, grey), daylight);
  };
  const add = (color: string, power: number, pos: [number, number, number], size: [number, number, number], side = 0) => {
    const material = new MeshBasicMaterial({ color: tone(color).multiplyScalar(power) });
    if (side) material.side = BackSide;
    const mesh = new Mesh(box, material);
    mesh.position.set(...pos);
    mesh.scale.set(...size);
    scene.add(mesh);
  };
  add('#1c1016', 1, [0, 0, 0], [20, 14, 20], 1);
  add('#ffe9c4', 11, [-6, 5, 4], [3.4, 4.6, 0.1]);
  add('#ffd79a', 9, [7, 1.5, 3], [0.1, 8, 1.3]);
  add('#fff3df', 6, [0, 6.6, -1], [7, 0.1, 2]);
  add('#7a1420', 5, [-7, -3, -4], [0.1, 5, 6]);
  add('#b9ab9b', 0.75, [2.5, 1.5, 9], [6, 9, 0.1]);
  add('#e8dec8', 2.4, [4.6, 2, 8.6], [1.1, 7, 0.1]);
  add('#ffdfae', 5, [3, 2.5, -6], [5, 3, 0.1]);
  add('#c5a059', 2.2, [0, -6.4, 3], [10, 0.1, 3]);
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  box.dispose();
  return target.texture;
};

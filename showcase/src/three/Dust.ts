import { BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector3 } from 'three';
import { additive } from './blending';
import { WHITE } from './palette';
import { dustFragment, dustVertex } from './shaders';

export class Dust {
  readonly points: Points;
  private readonly material: ShaderMaterial;

  constructor(count: number) {
    const seeds = new Float32Array(count * 3).map(() => Math.random());
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('aSeed', new BufferAttribute(seeds, 3));
    this.material = new ShaderMaterial({
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      ...additive,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 26 },
        uRise: { value: 0 },
        uCamera: { value: new Vector3() },
        uLight: { value: new Vector3() },
        uLightPower: { value: 0.6 },
        uMote: { value: WHITE },
      },
    });
    this.points = new Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 20;
  }

  update(time: number, camera: Vector3, light: Vector3, power: number, pixels: number, rise: number): void {
    const u = this.material.uniforms;
    u.uTime.value = time;
    u.uCamera.value.copy(camera);
    u.uLight.value.copy(light);
    u.uLightPower.value = power;
    u.uSize.value = pixels * 0.03;
    u.uRise.value = rise;
  }
}

import { AddEquation, CustomBlending, OneFactor, ZeroFactor, type ShaderMaterialParameters } from 'three';

/**
 * Adds light without touching alpha, so beams and dust also glow over the page
 * behind the canvas.
 */
export const additive = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} satisfies ShaderMaterialParameters;

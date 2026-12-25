import { NOISE } from '../shaders';

/** The shadow screens. Their textures are distance fields: 0.5 is the edge of the leather. */
const PUPPET = /* glsl */ `
uniform sampler2D uA, uB;
uniform float uMix, uTime, uWake;
uniform vec3 uGold, uOxblood, uPlum, uParchment;
varying vec2 vUv;

vec2 lift(vec2 uv, float away, float phase){
  // A puppet drawn back from the cloth grows, drifts and sways.
  uv = (uv - vec2(.5, .3)) / (1. + away * .22) + vec2(.5, .3);
  float s = sin(uTime * .9 + phase) * .0035 + away * .05;
  return uv + vec2(s * (uv.y + .2), sin(uTime * .7 + phase) * .0015);
}
/** 1 inside the leather, 0 outside, softened by distance from the cloth. */
float shade(sampler2D map, vec2 uv, float away, float extraBlur){
  float bias = away * 5. + extraBlur;
  float d = texture2D(map, uv, bias).r;
  float w = .05 + away * .3 + extraBlur * .07;
  return smoothstep(.5 - w, .5 + w, d);
}
float shadow(vec2 uv, float extraBlur){
  float a = smoothstep(0., .62, uMix), b = 1. - smoothstep(.38, 1., uMix);
  float sa = shade(uA, lift(uv, a, 0.), a, extraBlur) * (1. - a);
  float sb = shade(uB, lift(uv, b, 2.), b, extraBlur) * (1. - b);
  return max(sa, sb);
}
float flicker(){ return .93 + .05 * sin(uTime * 7.3) * sin(uTime * 3.1) + .02 * sin(uTime * 17.); }
`;

export const clothFragment = /* glsl */ `
${NOISE}
${PUPPET}
uniform vec2 uLamp;
uniform float uAspect, uZoom;
void main(){
  // Tall openings need more cloth than the scene is wide; the extra hangs above and beside it.
  vec2 cloth = vec2((vUv.x - .5) * uZoom + .5, vUv.y * uZoom);
  vec2 p = (cloth - uLamp) * vec2(uAspect, 1.);
  float r = length(p);
  float reach = mix(.05, 1., uWake);
  float glow = exp(-r * r * 3.1 / (reach * reach)) * flicker();
  float core = exp(-r * r * 26.);
  // Cotton: a loose weave with slubs, and creases that catch the lamp.
  vec2 t = cloth * vec2(uAspect, 1.) * 210.;
  float weave = .9 + .1 * sin(t.x * 2.2) * sin(t.y * 2.2) + (noise(vec2(t.x * .16, t.y * 3.)) - .5) * .09;
  float crease = fbm(vec2(vUv.x * 5. + vUv.y * 1.2, vUv.y * 1.1)) - .5;
  vec3 col = mix(uPlum * .8, uOxblood * 1.15, smoothstep(.0, .3, glow));
  col = mix(col, uGold * .92, smoothstep(.24, .84, glow));
  col = mix(col, uParchment * .98, smoothstep(.7, 1.3, glow + core * .3));
  col *= weave * (1. + crease * .22);
  float s = shadow(cloth, 0.);
  float soft = shadow(cloth, 2.6);
  // Painted buffalo hide lets a little red through where the lamp is close.
  vec3 hide = mix(uPlum * .5, uOxblood * .5, glow * (.25 + .5 * noise(cloth * 34.)));
  float rim = s * (1. - smoothstep(.55, .98, soft)) * glow;
  hide += uGold * rim * .22;
  col = mix(col * (1. - soft * .3), hide, s);
  float vig = smoothstep(0., .05, vUv.x) * smoothstep(0., .05, 1. - vUv.x) * smoothstep(0., .04, vUv.y) * smoothstep(0., .06, 1. - vUv.y);
  gl_FragColor = vec4(col * mix(.25, 1., vig) * mix(.05, 1., uWake), 1.);
  #include <colorspace_fragment>
}
`;

/** One slice of lit air. Stacked slices read as beams with the puppets cut out of them. */
export const shaftFragment = /* glsl */ `
${NOISE}
${PUPPET}
uniform float uDepth, uStrength;
uniform vec2 uLamp;
void main(){
  float s = shadow(vUv, 2.4 + uDepth * 2.2);
  float r = length((vUv - uLamp) * vec2(1.5, 1.));
  float haze = fbm(vUv * vec2(3., 2.4) + vec2(uTime * .035, uDepth * 3. - uTime * .02));
  float edge = smoothstep(0., .22, vUv.x) * smoothstep(0., .22, 1. - vUv.x) * smoothstep(0., .2, vUv.y) * smoothstep(0., .25, 1. - vUv.y);
  float a = (1. - s * .92) * exp(-r * r * 3.2) * edge * (.35 + haze * 1.1) * (1. - uDepth * .72);
  vec3 col = mix(uGold, uOxblood * 1.6, uDepth * .75);
  // Written in display space on purpose: slices are summed by the blender.
  gl_FragColor = vec4(col * a * uStrength * uWake * flicker(), 0.);
}
`;

/** Floorboards that carry a smeared reflection of the lit cloth. */
export const floorVertex = /* glsl */ `
varying vec2 vUv; varying vec3 vLocal;
void main(){ vUv = uv; vLocal = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }
`;
export const floorFragment = /* glsl */ `
${NOISE}
${PUPPET}
varying vec3 vLocal;
void main(){
  // Plane is laid flat: local x across, local y back towards the cloth.
  float dist = 6. - vLocal.y;
  float spread = 1. + dist * .1;
  vec2 ruv = vec2(vLocal.x / (6.2 * spread) + .5, .03 + dist * .13);
  float plank = smoothstep(.0, .035, abs(fract(vLocal.x * 1.35) - .5) - .012 + .0);
  float grain = fbm(vec2(vLocal.x * 9., vLocal.y * .55)) ;
  float s = shadow(clamp(ruv, 0., 1.), 3.2 + dist * .35);
  float inside = smoothstep(.0, .25, ruv.x) * smoothstep(.0, .25, 1. - ruv.x) * smoothstep(1.02, .1, ruv.y) * step(0., dist);
  vec3 lit = mix(uOxblood, uGold, inside * .75) * inside * (1. - s * .8);
  vec3 col = uPlum * (.7 + grain * .5) + lit * (.16 + grain * .5) * uWake * flicker();
  col *= mix(.45, 1., plank);
  float fade = smoothstep(9.5, 4.5, length(vec2(vLocal.x * .85, vLocal.y - 1.)));
  gl_FragColor = vec4(col, fade);
  #include <colorspace_fragment>
}
`;

export const flameFragment = /* glsl */ `
uniform float uTime, uWake;
varying vec2 vUv;
void main(){
  vec2 p = (vUv - vec2(.5, .3)) * vec2(2., 1.6);
  float sway = sin(uTime * 3.7) * .05 * vUv.y;
  p.x += sway;
  float body = smoothstep(.17, .0, length(vec2(p.x * (1.5 + max(p.y, 0.) * 2.4), p.y * .62 - .04)));
  float halo = exp(-dot(p, p) * 7.) * .34;
  vec3 col = vec3(1., .86, .6) * body * 1.3 + vec3(.77, .5, .2) * halo;
  gl_FragColor = vec4(col * uWake * (.9 + .1 * sin(uTime * 9.)), 0.);
  #include <colorspace_fragment>
}
`;

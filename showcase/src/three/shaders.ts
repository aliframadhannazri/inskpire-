/** Shared GLSL. */
export const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }
`;

export const planeVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }
`;

/** Lattice light thrown on the wall behind the magazine, like the window on the cover. */
export const latticeFragment = /* glsl */ `
${NOISE}
uniform float uTime, uStrength;
uniform vec3 uGold, uOxblood;
varying vec2 vUv;
void main(){
  vec2 p = (vUv - .5) * vec2(2.2, 1.5);
  p = mat2(.94, .22, -.36, .92) * p;
  p.x += p.y * .28;
  float win = 0.;
  for (int i = 0; i < 3; i++) {
    vec2 q = p - vec2(float(i - 1) * .52, 0.);
    float pane = smoothstep(.235, .205, abs(q.x)) * smoothstep(.62, .57, abs(q.y));
    vec2 g = vec2(q.x + q.y, q.x - q.y) * 5.6;
    vec2 c = abs(fract(g) - .5);
    float holes = smoothstep(.05, .13, min(.5 - c.x, .5 - c.y));
    float lower = smoothstep(-.12, -.09, q.y);
    float bars = smoothstep(.0, .03, abs(fract(q.y * 7.) - .5) - .09);
    win += pane * mix(bars, holes, lower);
  }
  float leaves = smoothstep(.34, .72, fbm(p * 2.4 + vec2(uTime * .03, sin(uTime * .21) * .12)));
  float fall = exp(-dot(vUv - vec2(.52, .54), vUv - vec2(.52, .54)) * 6.5);
  vec3 col = mix(uOxblood, uGold, .12 + leaves * .3) * win * (.1 + leaves * .62) * fall;
  col += uOxblood * fall * .3;
  gl_FragColor = vec4(col * uStrength, 0.);
  #include <colorspace_fragment>
}
`;

export const dustVertex = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime, uSize;
uniform vec3 uCamera, uLight;
uniform float uLightPower;
varying float vGlow;
const vec3 BOX = vec3(13., 7., 13.);
void main(){
  vec3 drift = vec3(sin(uTime * .11 + aSeed.z * 40.) * .5, uTime * (.03 + aSeed.x * .05), cos(uTime * .09 + aSeed.x * 40.) * .5);
  vec3 p = aSeed * BOX + drift;
  // Wrap the cloud around the camera so it never runs out.
  p = mod(p - uCamera + BOX * .5, BOX) - BOX * .5 + uCamera;
  vec4 mv = viewMatrix * vec4(p, 1.);
  float d = distance(p, uLight);
  float near = smoothstep(.5, 2.2, -mv.z);
  float twinkle = .55 + .45 * sin(uTime * (.6 + aSeed.y) + aSeed.x * 90.);
  vGlow = (uLightPower / (1. + d * d * .16)) * near * twinkle;
  gl_PointSize = uSize * (.5 + aSeed.y * 1.3) / -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;
export const dustFragment = /* glsl */ `
uniform vec3 uGold;
varying float vGlow;
void main(){
  float r = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .05, r);
  gl_FragColor = vec4(uGold * a * a * vGlow, 0.);
  #include <colorspace_fragment>
}
`;


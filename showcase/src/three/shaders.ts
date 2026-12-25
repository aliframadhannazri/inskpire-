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
uniform float uTime, uSize, uRise;
uniform vec3 uCamera, uLight;
uniform float uLightPower;
varying float vGlow;
varying float vEmber;
const vec3 BOX = vec3(13., 7., 13.);
void main(){
  vec3 drift = vec3(sin(uTime * .11 + aSeed.z * 40.) * .5, uTime * (.03 + aSeed.x * .05), cos(uTime * .09 + aSeed.x * 40.) * .5);
  vec3 p = aSeed * BOX + drift;
  // Nearer specks pass faster as the page scrolls.
  p.y += uRise;
  vEmber = step(.8, fract(aSeed.z * 7.));
  // Wrap the cloud around the camera so it never runs out.
  p = mod(p - uCamera + BOX * .5, BOX) - BOX * .5 + uCamera;
  vec4 mv = viewMatrix * vec4(p, 1.);
  float d = distance(p, uLight);
  float near = smoothstep(.5, 2.2, -mv.z);
  float twinkle = .55 + .45 * sin(uTime * (.6 + aSeed.y) + aSeed.x * 90.);
  vGlow = (uLightPower / (1. + d * d * .16)) * near * twinkle * (1. + vEmber * .7);
  gl_PointSize = uSize * (.5 + aSeed.y * 1.3) / -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;
export const dustFragment = /* glsl */ `
uniform vec3 uGold;
varying float vGlow;
varying float vEmber;
void main(){
  vec2 q = gl_PointCoord - .5;
  // One in five is a scrap of burning paper: narrower and redder.
  float r = length(mix(q, mat2(.8, -.6, .6, .8) * q * vec2(1., 2.1), vEmber));
  float a = smoothstep(.5, .05, r);
  gl_FragColor = vec4(mix(uGold, vec3(1., .22, .04), vEmber) * a * a * vGlow, 0.);
  #include <colorspace_fragment>
}
`;


export const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

/**
 * Shadow theatre: a lamp behind woven cloth, with cut leather between the two.
 * Colours are worked out in display space, so nothing is converted at the end.
 */
export const backdropFragment = /* glsl */ `
uniform sampler2D uCloud, uGunungan, uPrince, uDancer;
uniform vec2 uSize, uPointer;
uniform float uAspect, uTime, uSeam, uSway;
uniform vec3 uDeep[2], uMid[2], uGlow[2];
uniform vec4 uLamp[2], uGun[2], uFar[2], uPrinceAt[2], uDancerAt[2];
uniform float uSolid[2], uSmoke[2], uMotif[2];
varying vec2 vUv;

/** How much of the lamp a puppet stops. The textures hold distance to the cut edge. */
float puppet(sampler2D map, vec2 q, vec4 at, float flip, float phase, float soft, float depth){
  if (at.w <= 0.) return 0.;
  vec2 p = q - at.xy - uPointer * vec2(.03, .018) * depth;
  float swing = sin(uTime * .37 + phase) * .026 + uPointer.x * .02 * depth + uSway * .02 * depth;
  // Held by a rod from below, so it leans from the foot.
  p.x -= (p.y / at.z + .5) * swing;
  p.x += p.y * swing * .4;
  p.y -= sin(uTime * .29 + phase * 2.) * .005;
  vec2 uv = p / (at.z * vec2(.75 * flip, 1.)) + .5;
  float inside = step(abs(uv.x - .5), .5) * step(uv.y, 1.);
  uv.y = max(uv.y, .004);
  return smoothstep(.5 - soft, .5 + soft, texture2D(map, uv).r) * inside * at.w;
}

/**
 * How far the cloth is pushed towards the light (above 0) or the dark (below 0)
 * by the section's motif. l is the lamp, d the distance from it in its own reach.
 */
float motif(float kind, vec2 q, vec2 l, float d){
  vec2 p = q - l;
  if (kind < .5) return 0.;
  if (kind < 1.5) {
    // Three carved panes, thrown long across the paper by a low sun.
    p = mat2(.96, .2, -.42, .9) * (q - vec2(uAspect * .16, .02) - uPointer * .02);
    float win = 0.;
    for (int i = 0; i < 3; i++) {
      vec2 c = p - vec2(float(i - 1) * .44, 0.);
      float pane = smoothstep(.2, .185, abs(c.x)) * smoothstep(.56, .53, abs(c.y));
      vec2 g = abs(fract(vec2(c.x + c.y, c.x - c.y) * 6.5) - .5);
      float cut = smoothstep(.03, .07, min(.5 - g.x, .5 - g.y)) * smoothstep(.1, .13, length(g));
      win += pane * mix(1., cut, step(-.16, c.y));
    }
    float leaves = texture2D(uCloud, q * .7 + vec2(uTime * .006, sin(uTime * .2) * .01)).r;
    return win * smoothstep(.3, .62, leaves) - .16;
  }
  if (kind < 2.5) {
    // Kawung: four seeds to a cell, a dot where they meet.
    vec2 g = (q + uPointer * .008) * 7.;
    vec2 c = abs(fract(g) - .5);
    vec2 a = vec2(c.x + c.y, c.x - c.y) * .7071;
    float seed = length((a - vec2(.35, 0.)) / vec2(.31, .15));
    float line = smoothstep(.1, .02, abs(seed - 1.)) + smoothstep(.45, .3, seed) * .5;
    line += smoothstep(.055, .035, length(c));
    float wear = texture2D(uCloud, q * .9).g;
    return line * (.16 + .5 * smoothstep(1.7, .2, d)) * smoothstep(.2, .7, wear);
  }
  if (kind < 3.5) {
    // Folds hang straight and gather a little towards the floor.
    float x = q.x * (1. + (q.y + .5) * .06) + (texture2D(uCloud, vec2(q.x * .3, q.y * .12 + uTime * .004)).r - .5) * .12;
    float fold = sin(x * 34. + sin(x * 11.) * 1.6);
    float fine = sin(x * 96. + q.y * 2.);
    return fold * .42 + fine * .06 - .16;
  }
  if (kind < 4.5) {
    // Songket: diamonds within diamonds, in thread a shade darker than the cloth.
    vec2 g = vec2(q.x * 9., q.y * 9.);
    vec2 c = abs(fract(g + vec2(step(1., mod(g.y, 2.)) * .5, 0.)) - .5);
    float m = c.x + c.y;
    float t = smoothstep(.03, .0, abs(m - .44)) + smoothstep(.03, .0, abs(m - .3)) * .7 + smoothstep(.1, .07, m);
    return -t * .3 * smoothstep(-.1, .9, abs(q.x) / uAspect * 2.);
  }
  if (kind < 5.5) {
    // Rings leave the speaker, thinning as they go.
    float r = length(p);
    float rough = texture2D(uCloud, vec2(atan(p.y, p.x) * .32, uTime * .02)).r;
    float ring = pow(.5 + .5 * sin(r * 62. - uTime * 1.5), 5.);
    return ring * (.25 + rough) * exp(-r * 2.1) * .95;
  }
  if (kind < 6.5) {
    float a = atan(p.y, p.x) + uTime * .02;
    float r = length(p);
    float ray = smoothstep(-.12, .12, sin(a * 24.)) - .5;
    float petal = smoothstep(.012, 0., abs(r - .4 - .035 * abs(sin(a * 12.)))) + smoothstep(.01, 0., abs(r - .47 - .02 * abs(sin(a * 24.))));
    return ray * .34 * smoothstep(.1, .5, r) + petal * .5;
  }
  if (kind < 7.5) {
    // A full moon behind slow cloud.
    float r = length(p);
    float disc = smoothstep(.172, .168, r);
    float face = .62 + .5 * texture2D(uCloud, p * 1.7 + .2).r - .3 * smoothstep(.4, .7, texture2D(uCloud, p * 3.1).g);
    float drift = texture2D(uCloud, vec2(q.x * .22 - uTime * .006, q.y * .75)).r * .6 + texture2D(uCloud, vec2(q.x * .5 - uTime * .01, q.y * 1.6)).g * .4;
    float veil = smoothstep(.44, .66, drift);
    float halo = exp(-r * 4.6) * .34;
    return disc * face * (1. - veil * .8) + halo * (1. - disc) + veil * exp(-r * 2.4) * .2;
  }
  // Seven blades, breathing.
  float open = .24 + .035 * sin(uTime * .35) + uSway * .02;
  float best = -1.;
  float second = -1.;
  float which = 0.;
  for (int i = 0; i < 7; i++) {
    float a = float(i) * .8976 + .3 + uTime * .015;
    float h = dot(p, vec2(cos(a), sin(a)));
    if (h > best) { second = best; best = h; which = float(i); }
    else if (h > second) second = h;
  }
  float a = which * .8976 + .3 + uTime * .015;
  float along = dot(p, vec2(-sin(a), cos(a)));
  float blade = smoothstep(open - .002, open + .002, best);
  // Each blade lies over the next, so it is bright at one edge and dark at the other.
  float sheen = .1 - .5 * along - .55 * (best - open);
  float rim = smoothstep(.006, 0., abs(best - open)) + smoothstep(.004, 0., best - second) * .3;
  return blade * (clamp(sheen, -.3, .34) - .1) + rim * .6;
}

vec4 cloth(float kind, vec2 q, vec3 deep, vec3 mid, vec3 glow, vec4 lamp, vec4 gun, vec4 far, vec4 pr, vec4 da, float solid, float smoke){
  vec2 l = lamp.xy + uPointer * vec2(.1, .06);
  float flicker = .95 + .05 * texture2D(uCloud, vec2(uTime * .19, .3)).r + .05 * (texture2D(uCloud, vec2(.7, uTime * .07)).g - .5);
  float d = length((q - l) * vec2(.82, 1.)) / lamp.z;
  float pool = exp(-d * d * 1.5) * lamp.w * flicker;
  vec3 lit = mix(deep, mid, smoothstep(2.1, .1, d));
  lit = mix(lit, glow, pool);
  float m = motif(kind, q, l, d);
  lit = m > 0. ? mix(lit, glow, min(m, 1.)) : mix(lit, deep, min(-m, 1.));
  // Pale sets are paper, not a stage: their edges stay light.
  float pale = smoothstep(.55, .8, mid.g);
  vec3 dark = deep * mix(.42, .5, pool);

  float s0 = puppet(uGunungan, q, far, 1., 1.7, .24, .5);
  float s1 = puppet(uGunungan, q, gun, 1., 0., .045, 1.);
  float s2 = max(puppet(uPrince, q, pr, 1., 3.1, .05, 1.5), puppet(uDancer, q, da, -1., 4.6, .05, 1.5));
  // Shadows wash out a little right in front of the lamp.
  float shade = 1. - (1. - s0 * .62) * (1. - s1) * (1. - s2);
  vec3 col = mix(lit, dark, shade * (1. - pool * .1));

  // Incense: two veils of cloud pulled into threads as they rise.
  vec2 w = vec2(q.x * .55 + uPointer.x * .02, q.y * .32 - uTime * .018);
  float bend = texture2D(uCloud, w * .8 + 3.).r - .5;
  float veil = texture2D(uCloud, vec2(w.x * 1.7 + bend * .55, w.y)).g;
  float thread = smoothstep(.07, .0, abs(veil - .5)) * smoothstep(.36, .72, texture2D(uCloud, w * .6 + vec2(.4, uTime * .004)).b);
  col += mix(glow, vec3(.91, .87, .78), .25) * thread * smoke * (.07 + pool * .1) * smoothstep(-.6, .1, q.y + .3);

  // Woven cloth: threads, slubs and a slow unevenness.
  vec2 px = vUv * uSize;
  float weave = sin(px.x * 2.1) * sin(px.y * 2.1);
  float slub = texture2D(uCloud, px / vec2(900., 46.)).a + texture2D(uCloud, px / vec2(46., 900.)).b - 1.;
  float mottle = texture2D(uCloud, px / 620.).r - .5;
  col *= 1. + (weave * .035 + slub * .15 + mottle * .32) * (1. - pale * .72);

  float edge = length((vUv - .5) * vec2(1.05, 1.));
  col = mix(col, deep * mix(.45, .97, pale), smoothstep(.42, .86, edge) * .8);
  return vec4(col, solid);
}

void main(){
  vec2 q = vec2((vUv.x - .5) * uAspect, vUv.y - .5);
  float y = 1. - vUv.y;
  vec4 c = y < uSeam
    ? cloth(uMotif[0], q, uDeep[0], uMid[0], uGlow[0], uLamp[0], uGun[0], uFar[0], uPrinceAt[0], uDancerAt[0], uSolid[0], uSmoke[0])
    : cloth(uMotif[1], q, uDeep[1], uMid[1], uGlow[1], uLamp[1], uGun[1], uFar[1], uPrinceAt[1], uDancerAt[1], uSolid[1], uSmoke[1]);
  // The cloth darkens into the frame where two sections meet.
  float fold = smoothstep(0., .11, abs(y - uSeam));
  float light = smoothstep(.55, .8, y < uSeam ? uMid[0].g : uMid[1].g);
  c.rgb *= mix(mix(.16, .8, light), 1., fold);
  // A touch of dither, so the long dark gradients don't band.
  c.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  gl_FragColor = c;
}
`;

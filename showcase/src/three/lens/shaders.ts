export const panelVertex = /* glsl */ `
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}`;

/**
 * One reel. From the front it is the picture itself; from behind it is a hide
 * screen with the light coming through, so the picture turns to red shadow.
 */
export const panelFragment = /* glsl */ `
uniform sampler2D uStill;
uniform sampler2D uFilm;
uniform float uPlaying;
uniform float uLight;
uniform float uFade;
uniform vec2 uDepth;
varying vec2 vUv;
varying float vDepth;

const vec3 CRIMSON = vec3(0.485, 0.012, 0.012);
const vec3 BURGUNDY = vec3(0.069, 0.001, 0.004);
const vec3 WHITE = vec3(0.913, 0.887, 0.831);

void main() {
  // The reels carry their own title and caption; the crop goes past both.
  vec2 at = vec2(0.5, 0.513) + (vUv - 0.5) * vec2(0.82, 0.686);
  vec3 picture = mix(texture2D(uStill, at).rgb, texture2D(uFilm, at).rgb, uPlaying);
  vec2 edge = min(vUv, 1.0 - vUv) * vec2(1.343, 2.0);
  float line = 1.0 - smoothstep(0.012, 0.018, min(edge.x, edge.y));
  float far = smoothstep(uDepth.x, uDepth.y, vDepth);
  vec3 colour;
  if (gl_FrontFacing) {
    colour = picture * mix(0.32, 1.0, uLight);
    colour = mix(colour, mix(CRIMSON, WHITE, uLight), line);
  } else {
    float shape = dot(picture, vec3(0.3, 0.59, 0.11));
    colour = mix(BURGUNDY * 0.5, CRIMSON * 0.9, smoothstep(0.0, 0.5, shape));
    colour = mix(colour, CRIMSON, line);
  }
  colour = mix(colour, BURGUNDY * 0.35, far * 0.86);
  gl_FragColor = vec4(colour, uFade);
  #include <colorspace_fragment>
}`;

export const shaftVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vUv = uv;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalMatrix * normal;
  vView = -view.xyz;
  gl_Position = projectionMatrix * view;
}`;

/** A beam of light in smoke: brightest at the lamp, soft at its sides. */
export const shaftFragment = /* glsl */ `
uniform vec3 uColour;
uniform float uPower;
uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float side = pow(abs(dot(normalize(vNormal), normalize(vView))), 2.6);
  float length_ = smoothstep(0.0, 0.5, vUv.y) * (0.25 + 0.75 * vUv.y * vUv.y);
  float ray = 0.72 + 0.28 * sin(vUv.x * 50.0 + uTime * 0.23) * sin(vUv.x * 87.0 - uTime * 0.31);
  gl_FragColor = vec4(uColour * side * length_ * ray * uPower, 0.0);
  #include <colorspace_fragment>
}`;

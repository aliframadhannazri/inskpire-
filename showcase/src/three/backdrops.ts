type Rgb = [number, number, number];
/** x runs from -1 (left edge) to 1, y from -0.5 (foot) to 0.5; then height in screens, then how dark. */
type Place = [x: number, y: number, height: number, strength: number];

interface Cast {
  /** x, y, reach, brightness */
  lamp: [number, number, number, number];
  gunungan?: Place;
  /** A second gunungan, further from the cloth, so larger and softer. */
  far?: Place;
  prince?: Place;
  /** The dancer always faces left. */
  dancer?: Place;
}

export interface StageSet extends Cast {
  deep: Rgb;
  mid: Rgb;
  glow: Rgb;
  smoke?: number;
  /** false lets the page show through, for the headline behind the magazine. */
  solid?: boolean;
  /** Where things stand on a tall, narrow screen. */
  narrow?: Cast;
}

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

/**
 * One set per section. The puppets stand where the words are not, and the light
 * behind dark sections stays low enough for parchment text to read easily.
 */
export const SETS = {
  hero: {
    deep: rgb('#000000'),
    mid: rgb('#1c0509'),
    glow: rgb('#5a2410'),
    lamp: [0.1, 0.02, 0.62, 0.8],
    gunungan: [0.66, 0.02, 1.02, 0.95],
    far: [-0.72, -0.06, 1.3, 0.7],
    smoke: 0.7,
    solid: false,
    narrow: { lamp: [0.1, 0.05, 0.5, 0.8], gunungan: [0.5, 0.06, 0.62, 0.9], far: [-0.7, -0.1, 0.8, 0.7] },
  },
  feature: {
    deep: rgb('#9a4f1d'),
    mid: rgb('#d99f58'),
    glow: rgb('#f2dcae'),
    lamp: [0.1, 0.1, 0.95, 1],
    gunungan: [0.86, 0.2, 1.05, 0.27],
    far: [-0.86, 0.12, 1.3, 0.2],
    dancer: [0.4, 0.02, 0.8, 0.1],
    smoke: 0.2,
    narrow: { lamp: [0, 0.05, 0.75, 1], gunungan: [0.85, 0.2, 0.6, 0.26], far: [-0.9, -0.2, 0.7, 0.18] },
  },
  collection: {
    deep: rgb('#1a0307'),
    mid: rgb('#5e0b15'),
    glow: rgb('#a8481a'),
    lamp: [-0.42, 0.02, 0.6, 0.9],
    gunungan: [-0.46, 0, 1.5, 0.85],
    far: [0.9, 0.06, 1.4, 0.6],
    narrow: { lamp: [0, 0.2, 0.5, 0.6], gunungan: [0.55, 0.12, 0.66, 0.6], far: [-0.8, -0.2, 0.9, 0.5] },
  },
  merch: {
    deep: rgb('#0a0a0c'),
    mid: rgb('#33101a'),
    glow: rgb('#7e3416'),
    lamp: [0.3, 0.12, 0.6, 0.62],
    gunungan: [0.94, 0, 1.1, 0.8],
    far: [-0.7, 0.02, 1.35, 0.6],
    dancer: [0.12, -0.08, 0.96, 0.42],
    smoke: 0.8,
    narrow: { lamp: [0.2, 0.18, 0.5, 0.6], gunungan: [0.7, 0.12, 0.62, 0.7], far: [-0.8, -0.18, 0.8, 0.5] },
  },
  shorts: {
    deep: rgb('#140a14'),
    mid: rgb('#4a0d18'),
    glow: rgb('#a24a1c'),
    lamp: [0.45, 0.22, 0.6, 0.7],
    gunungan: [0.56, 0.12, 0.94, 0.85],
    far: [-0.62, 0.02, 1.4, 0.55],
    prince: [0.16, 0.1, 0.72, 0.6],
    dancer: [0.93, 0.1, 0.72, 0.7],
    narrow: { lamp: [0.4, 0.26, 0.45, 0.7], gunungan: [0.6, 0.2, 0.52, 0.8], far: [-0.6, -0.24, 0.9, 0.5] },
  },
  stories: {
    deep: rgb('#0d0609'),
    mid: rgb('#3d0a13'),
    glow: rgb('#8b3a17'),
    lamp: [0.5, 0.22, 0.66, 0.6],
    gunungan: [0.92, 0.08, 1.05, 0.75],
    far: [-0.86, -0.04, 1.3, 0.55],
    smoke: 0.7,
    narrow: { lamp: [0.3, 0.24, 0.5, 0.6], gunungan: [0.75, 0.16, 0.6, 0.7], far: [-0.8, -0.2, 0.8, 0.5] },
  },
  unlock: {
    deep: rgb('#24040a'),
    mid: rgb('#6b0e18'),
    glow: rgb('#d07a2c'),
    lamp: [0.58, 0.02, 0.52, 0.95],
    gunungan: [0.58, 0, 1.12, 0.94],
    far: [-0.9, 0, 1.5, 0.4],
    smoke: 0.7,
    narrow: { lamp: [0.45, 0.3, 0.32, 0.55], gunungan: [0.62, 0.2, 0.6, 0.55], far: [-0.8, -0.2, 0.9, 0.4] },
  },
  podcast: {
    deep: rgb('#0a0a0c'),
    mid: rgb('#2f0b16'),
    glow: rgb('#8a3c18'),
    lamp: [0.62, 0.14, 0.52, 0.72],
    gunungan: [-0.92, 0.04, 1.15, 0.7],
    far: [0.2, 0.06, 1.4, 0.5],
    prince: [0.72, 0.06, 0.9, 0.7],
    smoke: 0.9,
    narrow: { lamp: [0.4, 0.24, 0.42, 0.65], prince: [0.6, 0.16, 0.6, 0.55], far: [-0.7, -0.2, 0.9, 0.5] },
  },
  about: {
    deep: rgb('#140a14'),
    mid: rgb('#480b16'),
    glow: rgb('#8e3a16'),
    lamp: [0.34, 0.08, 0.7, 0.6],
    gunungan: [-0.98, 0, 1.1, 0.7],
    far: [0.98, 0, 1.3, 0.6],
    smoke: 0.6,
    narrow: { lamp: [0.2, 0.2, 0.5, 0.5], gunungan: [-0.9, 0.1, 0.6, 0.6], far: [0.9, -0.16, 0.8, 0.5] },
  },
  submit: {
    deep: rgb('#2a0609'),
    mid: rgb('#8c2c14'),
    glow: rgb('#f0b45c'),
    lamp: [0.5, 0.04, 0.5, 1],
    gunungan: [0.5, 0.05, 0.86, 0.9],
    far: [-0.86, 0, 1.4, 0.45],
    prince: [0.16, -0.05, 0.84, 0.95],
    dancer: [0.84, -0.05, 0.84, 0.95],
    smoke: 0.8,
    narrow: { lamp: [0.05, 0.24, 0.32, 0.95], gunungan: [0.02, 0.25, 0.36, 0.85], prince: [-0.62, 0.22, 0.38, 0.95], dancer: [0.64, 0.22, 0.38, 0.95] },
  },
  contact: {
    deep: rgb('#0a0a0c'),
    mid: rgb('#2a0c14'),
    glow: rgb('#74300f'),
    lamp: [0.1, 0, 0.6, 0.6],
    gunungan: [0.06, 0, 1, 0.75],
    far: [-0.85, 0, 1.3, 0.5],
    narrow: { lamp: [0.3, 0.2, 0.45, 0.55], gunungan: [0.6, 0.14, 0.6, 0.65] },
  },
} satisfies Record<string, StageSet>;

export type SetName = keyof typeof SETS;

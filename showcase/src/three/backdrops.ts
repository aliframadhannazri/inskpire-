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

/** What is drawn into the light, besides the puppets. The numbers are the ones in shaders.ts. */
export const MOTIFS = { theatre: 0, window: 1, batik: 2, velvet: 3, songket: 4, sound: 5, rays: 6, moon: 7, aperture: 8 } as const;

export interface StageSet extends Cast {
  motif: keyof typeof MOTIFS;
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
 * One set per section, and no two alike: each has its own colours and its own
 * motif, so a reader knows where they are from the background alone. The
 * puppets stand where the words are not.
 */
export const SETS = {
  /** Black stage, burgundy glow, gunungan in the wings. */
  hero: {
    motif: 'theatre',
    deep: rgb('#000000'),
    mid: rgb('#1c0509'),
    glow: rgb('#5a1a14'),
    lamp: [0.1, 0.02, 0.62, 0.8],
    gunungan: [0.66, 0.02, 1.02, 0.95],
    far: [-0.72, -0.06, 1.3, 0.7],
    smoke: 0.7,
    solid: false,
    narrow: { lamp: [0.1, 0.05, 0.5, 0.8], gunungan: [0.5, 0.06, 0.62, 0.9], far: [-0.7, -0.1, 0.8, 0.7] },
  },
  /** Paper, with daylight through a carved window. */
  feature: {
    motif: 'window',
    deep: rgb('#d2c9bd'),
    mid: rgb('#e9e3d9'),
    glow: rgb('#fffdf8'),
    lamp: [0.3, 0.12, 0.95, 0.7],
    smoke: 0,
  },
  /** Seen only at the edges: the three panels cover it. */
  segments: {
    motif: 'theatre',
    deep: rgb('#09090b'),
    mid: rgb('#1a0306'),
    glow: rgb('#4a040e'),
    lamp: [0, 0, 0.6, 0.6],
    smoke: 0,
  },
  /** Matte black cloth, block-printed in burgundy. */
  stories: {
    motif: 'batik',
    deep: rgb('#09090b'),
    mid: rgb('#0f0a0c'),
    glow: rgb('#7d1220'),
    lamp: [0.5, 0.2, 0.7, 0.35],
    smoke: 0,
  },
  /** A velvet curtain behind the magazine. */
  collection: {
    motif: 'velvet',
    deep: rgb('#1f0206'),
    mid: rgb('#5a0713'),
    glow: rgb('#9c1626'),
    lamp: [-0.42, 0.06, 0.7, 0.75],
    smoke: 0.2,
    narrow: { lamp: [0, 0.2, 0.6, 0.6] },
  },
  /** White songket. */
  merch: {
    motif: 'songket',
    deep: rgb('#dcd8d2'),
    mid: rgb('#f2efe9'),
    glow: rgb('#ffffff'),
    lamp: [0, 0.2, 1, 0.8],
    smoke: 0,
  },
  /** Looking into a lens. */
  shorts: {
    motif: 'aperture',
    deep: rgb('#060607'),
    mid: rgb('#26262c'),
    glow: rgb('#b3191d'),
    lamp: [0.06, 0.02, 0.5, 0.95],
    smoke: 0.2,
    narrow: { lamp: [0, 0.04, 0.4, 0.9] },
  },
  /** Rings of sound. */
  podcast: {
    motif: 'sound',
    deep: rgb('#0c0104'),
    mid: rgb('#2b040b'),
    glow: rgb('#c11f22'),
    lamp: [-0.3, 0.06, 0.5, 0.4],
    smoke: 0,
    narrow: { lamp: [0, 0.14, 0.42, 0.4] },
  },
  /** Burgundy, with rays turning behind the emblem. */
  about: {
    motif: 'rays',
    deep: rgb('#33020a'),
    mid: rgb('#5c0713'),
    glow: rgb('#8a1323'),
    lamp: [0.56, 0, 0.8, 0.8],
    smoke: 0,
    narrow: { lamp: [0, 0.1, 0.6, 0.7] },
  },
  /** The shadow play itself: red lamp, black figures. */
  submit: {
    motif: 'theatre',
    deep: rgb('#1c0204'),
    mid: rgb('#8a0f14'),
    glow: rgb('#ff5a3c'),
    lamp: [0.5, 0.04, 0.5, 1],
    gunungan: [0.5, 0.05, 0.86, 0.9],
    far: [-0.86, 0, 1.4, 0.45],
    prince: [0.16, -0.05, 0.84, 0.95],
    dancer: [0.84, -0.05, 0.84, 0.95],
    smoke: 0.8,
    narrow: { lamp: [0.05, 0.24, 0.32, 0.95], gunungan: [0.02, 0.25, 0.36, 0.85], prince: [-0.62, 0.22, 0.38, 0.95], dancer: [0.64, 0.22, 0.38, 0.95] },
  },
  /** Night, once the play is over. */
  contact: {
    motif: 'moon',
    deep: rgb('#050506'),
    mid: rgb('#101015'),
    glow: rgb('#e9e3d9'),
    lamp: [0.68, 0.2, 0.3, 0.1],
    smoke: 0,
    narrow: { lamp: [0.55, 0.32, 0.2, 0.08] },
  },
} satisfies Record<string, StageSet>;

export type SetName = keyof typeof SETS;

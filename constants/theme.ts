// SIRAT showcase palette (Alif, 2026-12-25): crimson, burgundy, off-white and black only. No gold.
// Same hex codes as the website (showcase/src/styles/base.css). Photos and products keep their own colours.
export const palette = {
  crimson: '#B91C1C',
  red: '#DC2626',
  burgundy: '#4A040E',
  wine: '#6B0F1A',
  white: '#F5F2EB', // off-white paper
  ink: '#09090B', // near black
  coal: '#141416',
};

/** Same backgrounds as the website: black into burgundy. */
export const gradients = {
  brand: { colors: [palette.ink, palette.burgundy, palette.wine], locations: [0, 0.6, 1] },
  header: { colors: [palette.ink, palette.burgundy], locations: [0, 1] },
  blush: { colors: ['#F3E6E6', palette.white], locations: [0, 1] },
} as const;

export const colors = {
  bg: palette.white,
  card: '#FBFAF7',
  ink: palette.ink,
  muted: '#5E5957',
  line: '#E2DCD6', // hairline rules
  accent: palette.crimson,
  accentSoft: '#F3E3E3',
  plum: palette.burgundy,
  plumDeep: palette.coal,
  rose: palette.wine,
  deep: palette.ink,
  crimson: palette.crimson,
  red: palette.red,
  burgundy: palette.burgundy,
  // "gold" kept as a name so older screens still compile; it is now the bright red accent used on dark grounds.
  gold: '#EF4444',
  goldSoft: '#F3E3E3',
  parchment: palette.white,
  success: '#2E6B47',
  danger: '#B91C1C',
};

// Editorial serif for headings, clean sans for reading. Loaded in app/_layout.tsx.
export const fonts = {
  display: 'PlayfairDisplay_700Bold',
  displaySemi: 'PlayfairDisplay_600SemiBold',
  displayRegular: 'PlayfairDisplay_400Regular',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40 };
export const radius = 4;
/** Reading column width on wide screens (web / tablets). */
export const maxWidth = 960;

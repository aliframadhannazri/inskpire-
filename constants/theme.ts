// "Warisan Editorial" brand palette. Same hex codes as the Canva posters and the print magazine.
export const palette = {
  plum: '#3A1025', // Deep Burgundy / Midnight Plum
  parchment: '#F6F1E7', // Warm Parchment Beige
  gold: '#C6A15B', // Antique Gold
  ink: '#1C1917', // Charcoal Ink
  // Burgundy gradient (Alif, 2026-12-19): #2D030B → #5E0B15 → #800020, accents #3B0712 / #6E0D1B.
  rose: '#800020', // burgundy, the bright end of the gradient
  deep: '#2D030B', // darkest end of the gradient
};

/** Same gradients as the website. */
export const gradients = {
  // linear-gradient(135deg, #2D030B 0%, #5E0B15 50%, #800020 100%)
  brand: { colors: [palette.deep, '#5E0B15', palette.rose], locations: [0, 0.5, 1] },
  header: { colors: ['#3B0712', '#6E0D1B'], locations: [0, 1] },
  blush: { colors: ['#f6e7e8', palette.parchment], locations: [0, 1] },
} as const;

export const colors = {
  bg: palette.parchment,
  card: '#FBF8F1', // a shade lighter than the paper
  ink: palette.ink,
  muted: '#6B6158',
  line: '#E2D7C3', // hairline rules
  accent: palette.plum,
  accentSoft: '#EFE4E2',
  plum: palette.plum,
  plumDeep: '#2A0B1A',
  rose: palette.rose,
  deep: palette.deep,
  gold: palette.gold,
  goldSoft: '#F1E6CF',
  parchment: palette.parchment,
  success: '#2E6B47',
  danger: '#A3261E',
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

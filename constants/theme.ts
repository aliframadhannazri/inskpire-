// "Warisan Editorial" brand palette. Same hex codes as the Canva posters and the print magazine.
export const palette = {
  plum: '#3A1025', // Deep Burgundy / Midnight Plum
  parchment: '#F6F1E7', // Warm Parchment Beige
  gold: '#C6A15B', // Antique Gold
  ink: '#1C1917', // Charcoal Ink
};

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

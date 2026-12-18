/** Platform-neutral values: numbers are CSS pixels on web and density-independent units on React Native. */
export const designTokens = {
  colors: {
    background: '#0d1829',
    surface: '#182436',
    surfaceRaised: '#173454',
    text: '#e9eef5',
    muted: '#9baabe',
    border: '#425166',
    primary: '#03a9f4',
    secondary: '#8a64e7',
    success: '#00c6b3',
    warning: '#ffb800',
    info: '#39bde4',
    error: '#fa5c96',
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 6, md: 13, pill: 999 },
} as const;

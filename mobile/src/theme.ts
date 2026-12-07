// Muno "Aurora" theme — deep night ground, violet → magenta → peach gradients, glass surfaces.

export const colors = {
  bg: '#07070D',
  bgElevated: '#14121F',
  surface: 'rgba(255,255,255,0.06)',
  surfaceStrong: 'rgba(255,255,255,0.10)',
  border: 'rgba(255,255,255,0.10)',
  borderStrong: 'rgba(255,255,255,0.18)',
  text: '#FFFFFF',
  textMuted: 'rgba(255,255,255,0.68)',
  textDim: 'rgba(255,255,255,0.48)',
  lilac: '#C9B8FF',
  violet: '#8B6CFF',
  peach: '#FFB38A',
  pink: '#FF5C8A',
  ink: '#15131F',
} as const;

type Gradient = readonly [string, string, ...string[]];

export const gradients = {
  /** Buttons and active states — dark enough for white text (≥ 4.5:1). */
  primary: ['#5B3FF6', '#9B3BEA', '#C9307A'] as Gradient,
  /** Logo, avatar rings, decorative accents. */
  brand: ['#8B6CFF', '#E0407A', '#FFB35C'] as Gradient,
  violet: ['#5B3FF6', '#9B3BEA'] as Gradient,
  warm: ['#C9307A', '#FF8A5C'] as Gradient,
  cool: ['#22D3EE', '#5B3FF6'] as Gradient,
  mint: ['#10B981', '#0EA5E9'] as Gradient,
  amber: ['#F59E0B', '#EF4444'] as Gradient,
  gold: ['#FFB35C', '#FF5C8A'] as Gradient,
};

/**
 * Accent choices in Settings → Appearance. `primary` sits behind white text
 * (buttons, chips, switches), so every stop keeps ≥ 4.5:1 contrast with white.
 * `brand` is decorative (logo, avatar rings, badges).
 */
export const ACCENTS = {
  aurora: { label: 'Aurora', primary: gradients.primary, brand: gradients.brand },
  ocean: { label: 'Ocean', primary: ['#0E7490', '#1D4ED8', '#4338CA'] as Gradient, brand: ['#22D3EE', '#5B3FF6'] as Gradient },
  sunset: { label: 'Sunset', primary: ['#BE185D', '#C2410C'] as Gradient, brand: ['#FF5C8A', '#FFB35C'] as Gradient },
  mint: { label: 'Mint', primary: ['#047857', '#0E7490'] as Gradient, brand: ['#10B981', '#0EA5E9'] as Gradient },
};
export type AccentId = keyof typeof ACCENTS;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radius = { sm: 12, md: 16, lg: 20, xl: 24, xxl: 28 } as const;

export const shadow = (color = '#9B3BEA', opacity = 0.4, radiusPx = 18, y = 14) => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radiusPx,
  shadowOffset: { width: 0, height: y },
  elevation: 10,
});

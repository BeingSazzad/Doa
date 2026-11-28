import { Platform } from 'react-native';

export interface ThemePalette {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceSubtle: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  disabled: string;
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  background: '#FAFBF8',
  surface: '#FFFFFF',
  surfaceSubtle: '#E8F0E8',
  primary: '#174C3C',
  primaryForeground: '#FFFFFF',
  secondary: '#2B6853',
  accent: '#C4A76B',
  textPrimary: '#18251F',
  textSecondary: '#68736C',
  textMuted: '#88938D',
  border: '#E2E7E0',
  success: '#176647',
  warning: '#9A6B16',
  error: '#B33A3A',
  disabled: '#CFD7CF',
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  background: '#0F1714',
  surface: '#16221D',
  surfaceSubtle: '#1E2E27',
  primary: '#3D8B70',
  primaryForeground: '#0B120F',
  secondary: '#5AAE8E',
  accent: '#D1B47A',
  textPrimary: '#EEF2EE',
  textSecondary: '#A2AEA7',
  textMuted: '#6E7B74',
  border: '#273730',
  success: '#4EA882',
  warning: '#D6A044',
  error: '#E06C6C',
  disabled: '#2E3D36',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export const FONT_FAMILIES = {
  bengaliRegular: 'AnekBangla_400Regular',
  bengaliMedium: 'AnekBangla_500Medium',
  bengaliSemiBold: 'AnekBangla_600SemiBold',
  bengaliBold: 'AnekBangla_700Bold',
  arabicRegular: 'NotoNaskhArabic_400Regular',
  arabicMedium: 'NotoNaskhArabic_500Medium',
  arabicBold: 'NotoNaskhArabic_700Bold',
  latinRegular: 'Inter_400Regular',
  latinMedium: 'Inter_500Medium',
  latinSemiBold: 'Inter_600SemiBold',
} as const;

export const MIN_TOUCH_TARGET = 48;

/** Balanced modern mobile typography scale calibrated for Anek Bangla optical sizing. */
export const TYPOGRAPHY = {
  heroDisplay: { fontSize: 24, lineHeight: 31 },
  heroTimer: { fontSize: 21, lineHeight: 27 },
  pageTitle: { fontSize: 20, lineHeight: 28 },
  sectionTitle: { fontSize: 16, lineHeight: 23 },
  rowTitle: { fontSize: 15, lineHeight: 22 },
  body: { fontSize: 14, lineHeight: 21 },
  secondary: { fontSize: 13, lineHeight: 19 },
  caption: { fontSize: 12, lineHeight: 17 },
  micro: { fontSize: 11, lineHeight: 16 },
} as const;

export const WEB_NO_OUTLINE =
  Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as Record<string, unknown>) : {};

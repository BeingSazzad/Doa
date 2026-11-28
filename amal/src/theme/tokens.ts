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
  background: '#F3F5F2',
  surface: '#FFFFFF',
  surfaceSubtle: '#E9F2EE',
  primary: '#0E533A',
  primaryForeground: '#FFFFFF',
  secondary: '#1B6B4D',
  accent: '#C99B3B',
  textPrimary: '#16241D',
  textSecondary: '#647069',
  textMuted: '#88938D',
  border: '#E4EAE3',
  success: '#147A53',
  warning: '#A66E14',
  error: '#BA3A3A',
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
  bengaliRegular: 'NotoSansBengali_400Regular',
  bengaliMedium: 'NotoSansBengali_500Medium',
  bengaliSemiBold: 'NotoSansBengali_600SemiBold',
  bengaliBold: 'NotoSansBengali_700Bold',
  arabicRegular: 'NotoNaskhArabic_400Regular',
  arabicMedium: 'NotoNaskhArabic_500Medium',
  arabicBold: 'NotoNaskhArabic_700Bold',
  latinRegular: 'Inter_400Regular',
  latinMedium: 'Inter_500Medium',
  latinSemiBold: 'Inter_600SemiBold',
} as const;

export const MIN_TOUCH_TARGET = 48;

import { useColorScheme } from 'react-native';
import { useAppStore } from '../stores/useAppStore';
import { DARK_THEME, LIGHT_THEME, type ThemePalette } from './tokens';

export function useTheme(): ThemePalette {
  const systemScheme = useColorScheme();
  const themePref = useAppStore((s) => s.snapshot?.userPreferences.theme ?? 'light');

  if (themePref === 'dark') return DARK_THEME;
  if (themePref === 'light') return LIGHT_THEME;
  return systemScheme === 'dark' ? DARK_THEME : LIGHT_THEME;
}

export function useArabicFontSize(): number {
  return useAppStore((s) => s.snapshot?.userPreferences.arabicFontSize ?? 26);
}

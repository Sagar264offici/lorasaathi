import { useTheme as useBaseTheme, ThemeProvider as BaseThemeProvider } from '@/theme/ThemeContext';
import { themeColors, Theme, ThemeName } from '@/theme/theme';

export function useAppTheme() {
  const base = useBaseTheme();
  const themeName: ThemeName = base.isDark ? 'dark' : 'light';
  const theme = themeColors[themeName];

  return {
    ...base,
    theme: themeName,
    colors: theme,
    setTheme: () => {},
  };
}

export const ThemeProvider = BaseThemeProvider;

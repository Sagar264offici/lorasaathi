import { useTheme as useAppTheme } from '@/theme/ThemeContext';
import { themeColors, Theme, ThemeName } from '@/theme/theme';

export function useTheme() {
  const { isDark, toggleTheme, colors } = useAppTheme();
  const themeName: ThemeName = isDark ? 'dark' : 'light';
  const theme = themeColors[themeName];

  return {
    theme,
    colors,
    themeName,
    isDark,
    toggleTheme,
    setTheme: () => {},
  };
}

export { themeColors, ThemeName, Theme };

import { Palette } from './tokens';

export type ThemeName = 'light' | 'dark';

export function createTheme(name: ThemeName) {
  const dark = name === 'dark';
  const background = dark ? Palette.canvasDark : Palette.canvas;
  const surface = dark ? Palette.panelDark : Palette.white;
  const border = dark ? Palette.lineDark : Palette.line;
  const textPrimary = dark ? '#F3F7FC' : '#0F172A';
  const textSecondary = dark ? '#B8C8DA' : Palette.slate;
  const textTertiary = dark ? '#A0B2C8' : Palette.slateMuted;
  const primary = dark ? '#FFC287' : Palette.clay;
  const success = dark ? '#7BD8B0' : Palette.verifiedGreen;
  const warning = dark ? '#F0C37E' : Palette.saffron;
  const error = dark ? '#FF9BA3' : Palette.rescueRed;
  const info = dark ? '#9BC6F8' : Palette.infoBlue;
  const backgroundSecondary = dark ? '#1D2D42' : Palette.subtle;

  return {
    name,
    background,
    backgroundSecondary,
    bgPrimary: background,
    surface,
    textPrimary,
    textSecondary,
    textTertiary,
    primary,
    primaryLight: dark ? '#3D2C24' : Palette.clayTint,
    focusRing: dark ? '#9BC6F8' : '#245B9E',
    primaryDark: Palette.navyInk,
    success,
    warning,
    error,
    info,
    border,
    borderLight: border,
    statusHigh: error,
    statusMedium: warning,
    statusLow: success,
    statusSample: textTertiary,
    statusReported: warning,
    statusUnderReview: info,
    statusCorroborated: success,
    statusConfirmedClosure: error,
    statusResolved: success,
    statusRejected: textTertiary,
    cardBackground: surface,
    cardBorder: border,
    inputBackground: surface,
    inputBorder: dark ? '#51657D' : Palette.lineStrong,
    inputText: textPrimary,
    placeholderText: textTertiary,
    buttonPrimary: Palette.clay,
    buttonPrimaryText: Palette.white,
    buttonSecondary: backgroundSecondary,
    buttonSecondaryText: textPrimary,
    buttonOutline: border,
    buttonOutlineText: textPrimary,
    navBackground: surface,
    navActive: primary,
    navInactive: textTertiary,
    overlay: 'rgba(8, 18, 31, 0.68)',
    backdrop: 'rgba(8, 18, 31, 0.54)',
  };
}

export type Theme = ReturnType<typeof createTheme>;
export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');
export const themeColors: Record<ThemeName, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};

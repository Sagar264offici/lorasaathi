import { Platform } from 'react-native';

export const Palette = {
  navyInk: '#0B1829',
  navy: '#172C46',
  navyElevated: '#213B58',
  navyMuted: '#3F5877',
  navyTint: '#DCE8F4',
  canvas: '#F8FAFC',
  clay: '#B45309',
  clayPressed: '#92400E',
  clayTint: '#FFFBEB',
  canvasSecondary: '#E8EEF5',
  white: '#FFFFFF',
  canvasDark: '#101B2A',
  panelDark: '#172437',
  lineDark: '#334459',
  slate: '#475569',
  slateMuted: '#546982',
  lineStrong: '#ACBACB',
  line: '#E2E8F0',
  subtle: '#EDF2F8',
  rescueRed: '#B4232D',
  rescueRedLight: '#FCE7E9',
  rescueRedContainer: '#821922',
  saffron: '#9A520B',
  saffronLight: '#FFF1D5',
  saffronMuted: '#773C07',
  verifiedGreen: '#176448',
  verifiedGreenLight: '#E3F2E9',
  infoBlue: '#245B9E',
  infoBlueLight: '#E4EEF9',
  cobalt: '#2563EB',
  cobaltLight: '#EFF6FF',
  cobaltDark: '#1D4ED8',
  terracotta: '#E15B2D',
  terracottaLight: '#FFF7ED',
  amberGold: '#F59E0B',
  amberGoldLight: '#FEF3C7',
  warmCream: '#FBF9F5',
  cardDarkOverlay: 'rgba(11, 18, 30, 0.88)',
};

export const FontFamily = {
  display: 'BricolageGrotesque_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
} as const;

export const Colors = {
  // Surfaces
  background: '#F6F5EF',       // Warm neutral off-white substrate
  surface: '#FFFFFF',          // Elevated crisp surface
  surfaceMuted: '#EDF0EA',     // Secondary inset surface
  surfaceTint: '#E6ECE6',      // Subtle selected/hover surface

  // Borders & Dividers
  border: '#DFE3DC',
  borderStrong: '#BFC7BE',

  // Typography
  textPrimary: '#1C241E',      // Deep basalt charcoal
  textSecondary: '#58625B',    // Muted slate
  textTertiary: '#747E77',     // Micro labels & units
  textInverse: '#FFFFFF',

  // Brand
  primary: '#B45309',
  primaryHover: '#92400E',
  primarySoft: '#FFFBEB',
  primaryBorder: '#EAC39C',

  // Semantic States
  safe: '#1F6B4E',
  safeSoft: '#E6F4EE',
  safeBorder: '#A7D7C2',

  warning: '#B45309',
  warningBright: '#D97706',
  warningSoft: '#FEF3C7',
  warningBorder: '#F3D08A',

  danger: '#B91C1C',
  dangerDeep: '#991B1B',
  dangerSoft: '#FEE2E2',
  dangerBorder: '#F5B5B5',

  info: '#1E5B88',
  infoSoft: '#E8F2FA',
  infoBorder: '#B4D3EA',

  unknown: '#525B56',
  unknownSoft: '#EAEDEA',
  unknownBorder: '#C7CEC9',
} as const;

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
  primaryActionHeight: 56,
  sectionGap: 24,
  screenPadding: 16,
  gutter: 16,
  touchTarget: 48,
} as const;

export const Radii = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 12,
  xl: 16,
  card: 22,
  cardLg: 28,
  dock: 40,
  full: 9999,
} as const;

export const Typography = {
  fontFamily: {
    sans: FontFamily.body,
    mono: FontFamily.mono,
    regular: FontFamily.body,
    medium: FontFamily.medium,
    semibold: FontFamily.medium,
    bold: FontFamily.display,
    display: FontFamily.display,
  },
  tabular: {
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  fontSize: {
    caption: 11,
    labelSm: 12,
    bodySm: 13,
    bodyMd: 14,
    bodyLg: 16,
    subheading: 18,
    headingSm: 20,
    headingMd: 24,
    headingLg: 28,
    display: 34,
  },
  size: {
    micro: 11,
    caption: 12,
    bodySm: 13,
    body: 15,
    subhead: 17,
    title: 20,
    heading: 24,
    displaySm: 28,
    display: 34,
  },
  lineHeight: {
    micro: 14,
    caption: 16,
    bodySm: 18,
    bodyMd: 20,
    bodyLg: 24,
    subheading: 24,
    headingSm: 28,
    headingMd: 32,
    headingLg: 36,
    body: 22,
    subhead: 24,
    title: 26,
    heading: 30,
    displaySm: 34,
    display: 40,
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1.0,
  },
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const IconSizes = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export const ControlHeights = {
  compact: 44,
  standard: 48,
  critical: 56,
  touchMin: 48,
} as const;

export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  subtle: {
    shadowColor: '#1C241E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  overlay: {
    shadowColor: '#92400E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

export type SemanticTone = 'primary' | 'safe' | 'warning' | 'danger' | 'info' | 'unknown';

export const StatusTokens: Record<
  SemanticTone,
  { bg: string; border: string; text: string; dot: string }
> = {
  primary: {
    bg: Colors.primarySoft,
    border: Colors.primaryBorder,
    text: Colors.primary,
    dot: Colors.primary,
  },
  safe: {
    bg: Colors.safeSoft,
    border: Colors.safeBorder,
    text: Colors.safe,
    dot: Colors.safe,
  },
  warning: {
    bg: Colors.warningSoft,
    border: Colors.warningBorder,
    text: Colors.warning,
    dot: Colors.warningBright,
  },
  danger: {
    bg: Colors.dangerSoft,
    border: Colors.dangerBorder,
    text: Colors.danger,
    dot: Colors.danger,
  },
  info: {
    bg: Colors.infoSoft,
    border: Colors.infoBorder,
    text: Colors.info,
    dot: Colors.info,
  },
  unknown: {
    bg: Colors.unknownSoft,
    border: Colors.unknownBorder,
    text: Colors.unknown,
    dot: Colors.unknown,
  },
};

export const MapMarkerTokens = {
  sensorOnline: Colors.primary,
  sensorWarning: Colors.warningBright,
  sensorOffline: Colors.unknown,
  hardwareIncident: Colors.danger,
  communityReport: Colors.warning,
  officialClosure: Colors.dangerDeep,
  rescueTeam: Colors.info,
} as const;

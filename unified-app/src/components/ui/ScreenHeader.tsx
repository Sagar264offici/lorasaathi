import React from 'react';
import { AppText as Text } from '@/components/ui/AppText';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { AnimatedPressable } from '@/components/ui/AnimatedPressable';
import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { ArrowLeft, Mountain } from 'lucide-react-native';
import { ThemeToggle, useTheme } from '@/theme/ThemeContext';
import { Spacing, Typography, Radii } from '@/theme/tokens';
import { Link, useRouter } from 'expo-router';

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  back,
  actions,
  brand = false,
  children,
}: {
  title: string;
  brand?: boolean;
  subtitle?: string;
  onBack?: () => void;
  back?: boolean;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  const showBack = back !== undefined ? back : Boolean(onBack);

  return (
    <View style={[styles.band, { backgroundColor: colors.masthead, borderBottomColor: colors.divider }]}>
      <View style={styles.inner}>
        <View style={styles.row}>
          {showBack ? (
            <AnimatedPressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack ?? (() => {
                if (router.canGoBack()) router.back();
                else router.replace('/');
              })}
              style={[styles.back, { backgroundColor: colors.primarySoft }]}
            >
              <ArrowLeft size={20} color={colors.primary} />
            </AnimatedPressable>
          ) : brand ? (
            <View style={[styles.back, { backgroundColor: colors.primarySoft }]} accessibilityElementsHidden importantForAccessibility="no">
              <Mountain size={22} color={colors.primary} />
            </View>
          ) : null}
          <View style={styles.titleBlock}>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }, brand && styles.brandTitle]}>{title}</Text>
            {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
          </View>
          <View style={styles.actionBlock}>
            {actions || children}
            <ThemeToggle />
          </View>
        </View>
      </View>
    </View>
  );
}

export function HeaderButton({
  label,
  onPress,
  children,
  style,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.button, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }, style]}
    >
      {children}
    </Pressable>
  );
}

export function HomeLink() {
  const { colors } = useTheme();
  return (
    <Link href="/" style={{ color: colors.primary, fontSize: 13, fontWeight: '700', lineHeight: 24 }}>
      Back to overview
    </Link>
  );
}

const styles = StyleSheet.create({
  band: { borderBottomWidth: StyleSheet.hairlineWidth },
  inner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: Typography.size.subhead,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandTitle: {
    color: '#B45309',
  },
  subtitle: {
    fontSize: Typography.size.caption,
    lineHeight: 16,
    marginTop: 1,
  },
  actionBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  button: {
    minWidth: 38,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.sm,
    borderWidth: 1,
    paddingHorizontal: 8,
  },
});

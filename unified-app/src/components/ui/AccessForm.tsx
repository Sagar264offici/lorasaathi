import { AppText as Text } from '@/components/ui/AppText';
import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppMark } from '@/components/AppNavigation';
import { SmoothScrollView } from '@/components/SmoothScrollView';
import { useTheme } from '@/hooks/useTheme';
import { ScreenHeader } from './ScreenHeader';

export { Field as AccessField } from './Field';

export function AccessForm({ title, description, children, footer }: PropsWithChildren<{
  title: string;
  description: string;
  footer?: ReactNode;
}>) {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader title="PahaadSaathi" subtitle="Disaster response" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SmoothScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.heading}>
              <AppMark size={44} />
              <Text accessibilityRole="header" style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
              <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
            </View>
            <View style={styles.fields}>{children}</View>
            {footer && <View style={[styles.footer, { borderColor: theme.border }]}>{footer}</View>}
          </View>
        </SmoothScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16, paddingVertical: 32 },
  card: { maxWidth: 460, width: '100%', borderWidth: 1, borderRadius: 8, padding: 24, gap: 18 },
  heading: { gap: 7, alignItems: 'flex-start' },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.65, marginTop: 4 },
  description: { fontSize: 14, lineHeight: 20 },
  fields: { gap: 14 },
  footer: { borderTopWidth: 1, paddingTop: 13, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
});

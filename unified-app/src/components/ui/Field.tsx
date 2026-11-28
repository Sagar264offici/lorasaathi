import { isLoaded } from 'expo-font';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { CircleAlert } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Typography } from '@/theme/tokens';
import { AppText } from './AppText';

export function FieldError({ children }: { children: string }) {
  const { theme } = useTheme();

  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
      <CircleAlert size={16} color={theme.error} />
      <AppText style={[styles.errorText, { color: theme.error }]}>{children}</AppText>
    </View>
  );
}

export function Field({ label, showLabel = true, error, style, ...props }: TextInputProps & {
  label: string;
  showLabel?: boolean;
  error?: string;
}) {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.group}>
      {showLabel && <AppText style={[styles.label, { color: theme.textPrimary }]}>{label}</AppText>}
      <TextInput
        placeholderTextColor={theme.placeholderText}
        {...props}
        accessibilityLabel={label}
        aria-invalid={!!error}
        aria-expanded={props['aria-expanded'] ?? props.accessibilityState?.expanded}
        onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
        style={[
          styles.input,
          isLoaded(Typography.fontFamily.regular) && { fontFamily: Typography.fontFamily.regular },
          { backgroundColor: theme.inputBackground, color: theme.inputText, borderColor: theme.inputBorder },
          style, focused && { outlineColor: theme.focusRing, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 },
          error && { borderColor: theme.error },
        ]}
      />
      {!!error && <FieldError>{error}</FieldError>}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexGrow: 1, minWidth: 0, gap: 5 },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  input: { minWidth: 44, minHeight: 44, borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  error: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  errorText: { flex: 1, fontSize: 13, lineHeight: 18 },
});

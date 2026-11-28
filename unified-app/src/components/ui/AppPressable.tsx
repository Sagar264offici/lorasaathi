import { forwardRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { Palette } from '@/theme/tokens';
import { useTheme } from '@/hooks/useTheme';

export const AppPressable = forwardRef<ComponentRef<typeof Pressable>, PressableProps>(
  function AppPressable({ style, onBlur, onFocus, accessibilityRole = 'button', accessibilityState, ...props }, ref) {
    const { theme } = useTheme();
    const [focused, setFocused] = useState(false);

    return (
      <Pressable
        {...props}
        ref={ref}
        accessibilityRole={accessibilityRole}
        accessibilityState={accessibilityState}
        aria-expanded={props['aria-expanded'] ?? accessibilityState?.expanded}
        aria-checked={props['aria-checked'] ?? accessibilityState?.checked}
        aria-selected={props['aria-selected'] ?? accessibilityState?.selected}
        aria-busy={props['aria-busy'] ?? accessibilityState?.busy}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        style={(state) => {
          const base = typeof style === 'function' ? style(state) : style;
          const appearance = StyleSheet.flatten(base);
          const surface = appearance?.backgroundColor;
          return [
            { borderRadius: 6 },
            base,
            {
              minHeight: Math.max(44, typeof appearance?.minHeight === 'number' ? appearance.minHeight : 0),
              minWidth: Math.max(44, typeof appearance?.minWidth === 'number' ? appearance.minWidth : 0),
            },
            !props.disabled && state.pressed && {
              outlineWidth: 1, outlineStyle: 'solid', outlineOffset: -1, outlineColor: theme.inputBorder,
              backgroundColor: surface === Palette.clay ? Palette.clayPressed : !surface || surface === 'transparent' ? theme.primaryLight : surface,
              opacity: 0.84,
            },
            !props.disabled && focused && {
              outlineWidth: 2, outlineStyle: 'solid', outlineOffset: -2, outlineColor: theme.focusRing,
            },
          ];
        }}
      />
    );
  },
);

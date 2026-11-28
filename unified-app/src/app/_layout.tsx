import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { initAuth } from '@/data/userStore';

function RootNav() {
  const { colors, isDark } = useTheme();

  useEffect(() => {
    initAuth();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'none',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="map" />
        <Stack.Screen name="alerts" />
        <Stack.Screen name="report" />
        <Stack.Screen name="community" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="emergency" />
        <Stack.Screen name="explore" />
        <Stack.Screen name="queue" />
        <Stack.Screen name="relay" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="account" />
        <Stack.Screen name="incident/[id]" />
        <Stack.Screen name="node/[id]" />
        <Stack.Screen name="hazard/[id]" />
        <Stack.Screen name="hazard/share/[id]" />
        <Stack.Screen name="ops/index" />
        <Stack.Screen name="control-room/index" />
        <Stack.Screen name="moderator/index" />
        <Stack.Screen name="moderator/login" />
        <Stack.Screen name="resident/register" />
        <Stack.Screen name="resident/alerts" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold: require('@/assets/fonts/BricolageGrotesque_700Bold.ttf'),
    Inter_400Regular: require('@/assets/fonts/Inter_400Regular.ttf'),
    Inter_500Medium: require('@/assets/fonts/Inter_500Medium.ttf'),
  });

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ThemeProvider>
        <ErrorBoundary>
          <RootNav />
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

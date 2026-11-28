import '../global.css';
import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  NotoSansBengali_400Regular,
  NotoSansBengali_500Medium,
  NotoSansBengali_600SemiBold,
  NotoSansBengali_700Bold,
} from '@expo-google-fonts/noto-sans-bengali';
import {
  NotoNaskhArabic_400Regular,
  NotoNaskhArabic_500Medium,
  NotoNaskhArabic_700Bold,
} from '@expo-google-fonts/noto-naskh-arabic';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { AudioMiniPlayer } from '../src/components/AudioMiniPlayer';
import { MobileViewportFrame } from '../src/components/MobileViewportFrame';
import { useAppStore } from '../src/stores/useAppStore';
import { FONT_FAMILIES } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const theme = useTheme();
  const initialized = useAppStore((s) => s.initialized);
  const bootstrap = useAppStore((s) => s.bootstrap);

  const [fontsLoaded] = useFonts({
    NotoSansBengali_400Regular,
    NotoSansBengali_500Medium,
    NotoSansBengali_600SemiBold,
    NotoSansBengali_700Bold,
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_500Medium,
    NotoNaskhArabic_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let sub: { remove: () => void } | null = null;
    void (async () => {
      const Notifications = await import('expo-notifications');
      sub = Notifications.addNotificationResponseReceivedListener((response) => {
        const route = response.notification.request.content.data?.route;
        if (typeof route === 'string' && route.startsWith('/')) {
          router.push(route as never);
        }
      });
    })();
    return () => {
      sub?.remove();
    };
  }, [router]);

  const firstSeg = segments[0] as string | undefined;
  const inTabs = firstSeg === '(tabs)';
  const inAudioModal = firstSeg === 'audio-player';
  const inOnboarding = firstSeg === 'onboarding' || !firstSeg || firstSeg === 'index';

  return (
    <SafeAreaProvider>
      <MobileViewportFrame>
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={[styles.safeRoot, { backgroundColor: theme.background }]}
        >
          <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
          {!initialized || !fontsLoaded ? (
            <View style={[styles.loader, { backgroundColor: theme.background }]}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text
                style={[
                  styles.loaderTitle,
                  { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold },
                ]}
              >
                আমল (Amal)
              </Text>
              <Text
                style={[
                  styles.loaderSub,
                  { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
                ]}
              >
                ছোট ছোট আমল, সুন্দর হোক জীবন।
              </Text>
            </View>
          ) : (
            <View style={styles.flexOne}>
              <View style={styles.flexOne}>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: theme.background },
                  }}
                >
                  <Stack.Screen name="index" />
                  <Stack.Screen name="onboarding/welcome" />
                  <Stack.Screen name="onboarding/interests" />
                  <Stack.Screen name="onboarding/location" />
                  <Stack.Screen name="onboarding/notifications" />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="audio-player"
                    options={{ presentation: 'modal' }}
                  />
                </Stack>
              </View>
              {!inTabs && !inAudioModal && !inOnboarding ? <AudioMiniPlayer /> : null}
            </View>
          )}
        </SafeAreaView>
      </MobileViewportFrame>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loaderTitle: {
    fontSize: 24,
    lineHeight: 36,
    marginTop: 8,
  },
  loaderSub: {
    fontSize: 14,
    lineHeight: 22,
  },
});

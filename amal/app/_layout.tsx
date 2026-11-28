import '../global.css';
import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  initialWindowMetrics,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { AudioMiniPlayer } from '../src/components/AudioMiniPlayer';
import { MobileViewportFrame } from '../src/components/MobileViewportFrame';
import { useAppStore } from '../src/stores/useAppStore';
import { FONT_FAMILIES } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorBox}>
          <Text style={[styles.errorTitle, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
            অপ্রত্যাশিত ত্রুটি হয়েছে
          </Text>
          <Text style={[styles.errorSub, { fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            চিন্তা করবেন না, আপনার সংরক্ষিত ডেটা সুরক্ষিত আছে। নিচের বাটনে চাপ দিয়ে পুনরায় চালু করুন।
          </Text>
          <Pressable
            onPress={() => this.setState({ hasError: false })}
            style={styles.retryBtn}
            accessibilityRole="button"
          >
            <Text style={[styles.retryText, { fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              পুনরায় চেষ্টা করুন
            </Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

function SafeRootShell({
  inTabs,
  inAudioModal,
  backgroundColor,
  children,
}: {
  inTabs: boolean;
  inAudioModal: boolean;
  backgroundColor: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const topSpace = inAudioModal ? 0 : insets.top > 0 ? insets.top + 6 : 6;
  const bottomSpace =
    inTabs || inAudioModal ? 0 : insets.bottom > 0 ? insets.bottom + 6 : 8;

  return (
    <View
      style={[
        styles.safeRoot,
        {
          backgroundColor,
          paddingTop: topSpace,
          paddingBottom: bottomSpace,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      {children}
    </View>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const theme = useTheme();
  const initialized = useAppStore((s) => s.initialized);
  const bootstrap = useAppStore((s) => s.bootstrap);
  const detectAndSetLocation = useAppStore((s) => s.detectAndSetLocation);
  const [bootError, setBootError] = useState<string | null>(null);
  const locationPromptedRef = useRef(false);

  const [fontsLoaded, fontError] = useFonts({
    AnekBangla_400Regular: require('@expo-google-fonts/anek-bangla/400Regular/AnekBangla_400Regular.ttf'),
    AnekBangla_500Medium: require('@expo-google-fonts/anek-bangla/500Medium/AnekBangla_500Medium.ttf'),
    AnekBangla_600SemiBold: require('@expo-google-fonts/anek-bangla/600SemiBold/AnekBangla_600SemiBold.ttf'),
    AnekBangla_700Bold: require('@expo-google-fonts/anek-bangla/700Bold/AnekBangla_700Bold.ttf'),
    NotoNaskhArabic_400Regular: require('@expo-google-fonts/noto-naskh-arabic/400Regular/NotoNaskhArabic_400Regular.ttf'),
    NotoNaskhArabic_500Medium: require('@expo-google-fonts/noto-naskh-arabic/500Medium/NotoNaskhArabic_500Medium.ttf'),
    NotoNaskhArabic_700Bold: require('@expo-google-fonts/noto-naskh-arabic/700Bold/NotoNaskhArabic_700Bold.ttf'),
    Inter_400Regular: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
    Inter_500Medium: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
    Inter_600SemiBold: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
  });

  const runBootstrap = useCallback(() => {
    setBootError(null);
    void bootstrap().catch(() => {
      setBootError('অফলাইন ডেটাবেস চালু করতে সমস্যা হয়েছে।');
    });
  }, [bootstrap]);

  useEffect(() => {
    void bootstrap().catch(() => {
      setBootError('অফলাইন ডেটাবেস চালু করতে সমস্যা হয়েছে।');
    });
  }, [bootstrap]);

  useEffect(() => {
    if (!initialized || Platform.OS === 'web' || locationPromptedRef.current) {
      return;
    }
    locationPromptedRef.current = true;
    void detectAndSetLocation({ requestPermission: true });
  }, [initialized, detectAndSetLocation]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let sub: { remove: () => void } | null = null;
    void (async () => {
      try {
        const Notifications = await import('expo-notifications');
        sub = Notifications.addNotificationResponseReceivedListener((response) => {
          const route = response.notification.request.content.data?.route;
          if (typeof route === 'string' && route.startsWith('/')) {
            router.push(route as never);
          }
        });
      } catch {
        // Ignore unavailable notification runtime on unsupported environments
      }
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
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppErrorBoundary>
        <MobileViewportFrame>
          <SafeRootShell
            inTabs={inTabs}
            inAudioModal={inAudioModal}
            backgroundColor={theme.background}
          >
            <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
            {bootError ? (
              <View style={[styles.loader, { backgroundColor: theme.background, paddingHorizontal: 24 }]}>
                <Text style={[styles.loaderTitle, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  {bootError}
                </Text>
                <Pressable
                  onPress={runBootstrap}
                  style={[styles.retryBtn, { backgroundColor: theme.primary }]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.retryText, { fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    পুনরায় চেষ্টা করুন
                  </Text>
                </Pressable>
              </View>
            ) : !initialized || (!fontsLoaded && !fontError) ? (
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
                      animation: Platform.OS === 'web' ? 'none' : 'slide_from_right',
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
                      options={{
                        presentation: 'modal',
                        animation: Platform.OS === 'web' ? 'none' : 'fade_from_bottom',
                      }}
                    />
                  </Stack>
                </View>
                {!inTabs && !inAudioModal && !inOnboarding ? <AudioMiniPlayer /> : null}
              </View>
            )}
          </SafeRootShell>
        </MobileViewportFrame>
      </AppErrorBoundary>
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
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FAFBF8',
    gap: 12,
  },
  errorTitle: { fontSize: 18, color: '#18251F' },
  errorSub: { fontSize: 14, color: '#68736C', textAlign: 'center', lineHeight: 22 },
  retryBtn: {
    backgroundColor: '#174C3C',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  retryText: { color: '#FFFFFF', fontSize: 14 },
});

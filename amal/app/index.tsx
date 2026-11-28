import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FadeSlideIn } from '../src/components/motion';
import { DURATION } from '../src/theme/motion';
import { useAppStore } from '../src/stores/useAppStore';
import { FONT_FAMILIES } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

export default function SplashEntryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);

  useEffect(() => {
    if (!snapshot) return;
    const timer = setTimeout(() => {
      if (snapshot.userPreferences.onboardingCompleted) {
        router.replace('/(tabs)');
      } else {
        router.replace('/onboarding/welcome');
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [snapshot, router]);

  return (
    <View style={[styles.container, { backgroundColor: theme.primary }]}>
      <FadeSlideIn duration={DURATION.base} style={styles.logoWrap}>
        <Image
          source={require('../assets/splash-icon.png')}
          style={styles.emblem}
          resizeMode="contain"
          accessibilityLabel="আমল অ্যাপ প্রতীক"
        />
        <Text style={[styles.title, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
          আমল (Amal)
        </Text>
        <Text style={[styles.tagline, { fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          ছোট ছোট আমল, সুন্দর হোক জীবন।
        </Text>
      </FadeSlideIn>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoWrap: {
    alignItems: 'center',
    gap: 8,
  },
  emblem: {
    width: 96,
    height: 96,
  },
  title: {
    fontSize: 28,
    lineHeight: 42,
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 15,
    lineHeight: 24,
    color: '#E2E7E0',
    textAlign: 'center',
  },
});

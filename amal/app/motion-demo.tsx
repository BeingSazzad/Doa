import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { AnimatedProgress, FadeSlideIn, PressableScale, useReducedMotion } from '../src/components/motion';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../src/theme/tokens';
import { STAGGER } from '../src/theme/motion';
import { useTheme } from '../src/theme/useTheme';

/**
 * Development-only playground for the motion primitives.
 * Open `/motion-demo` in the web preview to try every animation in isolation.
 * Not linked from the app UI — safe to delete once the patterns are adopted.
 */
const ROWS = [
  'সকাল-সন্ধ্যা সাইয়্যিদুল ইস্তিগফার',
  'সকাল-সন্ধ্যার দুয়া (৩ বার)',
  'ঘুমানোর আগের স্মরণ',
  'নফল রোজার নিয়ত',
];

export default function MotionDemoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const reduced = useReducedMotion();
  const [replayKey, setReplayKey] = useState(0);
  const [progress, setProgress] = useState(0.33);

  const isDevAccessible = __DEV__ || Platform.OS === 'web';
  useEffect(() => {
    if (!isDevAccessible) {
      router.replace('/(tabs)');
    }
  }, [isDevAccessible, router]);

  if (!isDevAccessible) return null;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="মোশন ডেমো" subtitle="ডেভেলপমেন্ট প্রিভিউ" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          ১ · প্রেস ফিডব্যাক
        </Text>
        <Text style={[styles.helper, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          চাপ দিলে ৩% ছোট হবে, ছাড়লে ১৬০ms-এ ফিরবে। রো-এর ভেতরে ব্যবহার করবেন না।
        </Text>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="প্রাইমারি বাটন"
          onPress={() => setReplayKey((k) => k + 1)}
          style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.primaryBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            প্রাইমারি বাটন
          </Text>
        </PressableScale>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="আউটলাইন বাটন"
          scaleTo={0.985}
          onPress={() => setProgress((p) => (p >= 1 ? 0 : Math.min(1, p + 0.25)))}
          style={[styles.outlineBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
        >
          <Text style={[styles.outlineBtnText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            আউটলাইন বাটন
          </Text>
        </PressableScale>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          ২ · এন্টার এনিমেশন (স্ট্যাগার)
        </Text>
        <Text style={[styles.helper, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          প্রতি রো {STAGGER.perItem}ms দেরিতে, সর্বোচ্চ {STAGGER.maxItems}টি রো।
        </Text>

        <View key={replayKey} style={styles.list}>
          {ROWS.map((row, index) => (
            <FadeSlideIn
              key={row}
              delay={Math.min(index * STAGGER.perItem, STAGGER.cap)}
              style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={[styles.rowText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                {row}
              </Text>
            </FadeSlideIn>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          ৩ · প্রগ্রেস ফিল
        </Text>
        <Text style={[styles.helper, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          আজকের আমল সম্পন্ন: {(progress * 100).toFixed(0)}%
        </Text>
        <AnimatedProgress
          value={progress}
          color={theme.primary}
          trackColor={theme.surfaceSubtle}
          accessibilityLabel="আজকের আমল সম্পন্নতার অগ্রগতি"
        />

        <View style={[styles.statusBox, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
          <Text style={[styles.statusText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {reduced
              ? 'Reduce motion: চালু, সব অ্যানিমেশন বন্ধ'
              : 'Reduce motion: বন্ধ, অ্যানিমেশন সক্রিয়'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.sm, paddingBottom: SPACING.xxxl },
  sectionTitle: { fontSize: 16, lineHeight: 24, marginTop: SPACING.md },
  helper: { fontSize: 13, lineHeight: 20, marginBottom: SPACING.xs },
  primaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
  outlineBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  outlineBtnText: { fontSize: 15, lineHeight: 22 },
  list: { gap: SPACING.sm },
  row: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    minHeight: 56,
    justifyContent: 'center',
  },
  rowText: { fontSize: 14, lineHeight: 22 },
  statusBox: {
    marginTop: SPACING.md,
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: SPACING.md,
  },
  statusText: { fontSize: 12, lineHeight: 18 },
});

import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BellRing } from 'lucide-react-native';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function OnboardingNotificationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const requestNotifications = useAppStore((s) => s.requestNotifications);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const finishOnboarding = async () => {
    await updatePreferences({ onboardingCompleted: true });
    router.replace('/(tabs)');
  };

  const handleEnable = async () => {
    const perm = await requestNotifications();
    if (perm === 'unsupported') {
      setStatusMessage(
        'ওয়েব প্রিভিউতে ব্রাউজার নোটিফিকেশন সমর্থিত নয়; নেটিভ অ্যান্ড্রয়েড অ্যাপে রিমাইন্ডার সক্রিয় থাকবে।'
      );
      return;
    }
    if (perm === 'denied') {
      setStatusMessage(
        'নোটিফিকেশন অনুমতি পাওয়া যায়নি। পরে সেটিংস থেকে যেকোনো সময় অনুমতি দিতে পারবেন।'
      );
      return;
    }
    await finishOnboarding();
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="রিমাইন্ডার অনুমতি" subtitle="ধাপ ৪ / ৪" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.iconBox, { backgroundColor: theme.surfaceSubtle }]}>
          <BellRing size={32} color={theme.primary} />
        </View>
        <Text
          style={[
            styles.title,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold },
          ]}
        >
          নফল রোজার ২ দিন ও ১ দিন আগে স্মরণ
        </Text>
        <Text
          style={[
            styles.desc,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          আপনি যখন কোনো নফল রোজা আপনার পরিকল্পনায় যোগ করবেন, আমরা ২ দিন আগে ও ১ দিন আগে আপনাকে শান্তভাবে মনে করিয়ে দেব যাতে সেহরির প্রস্তুতি নিতে পারেন। পাশাপাশি আপনার নির্ধারিত দৈনিক আমলের জন্যও রিমাইন্ডার সেট করতে পারবেন।
        </Text>

        {Platform.OS === 'web' ? (
          <NoticeBanner
            variant="info"
            message="আপনি এখন PC ওয়েব প্রিভিউ মোডে আছেন। নেটিভ লোকাল অ্যালার্ম ও পুশ-ছাড়া শিডিউলিং অ্যান্ড্রয়েড ডিভাইসে কার্যকর হয়।"
          />
        ) : null}

        {statusMessage ? <NoticeBanner variant="warning" message={statusMessage} /> : null}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => void handleEnable()}
          style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text
            numberOfLines={1}
            style={[
              styles.primaryBtnText,
              { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            অনুমতি দিন
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void finishOnboarding()}
          style={styles.secondaryBtn}
          accessibilityRole="button"
        >
          <Text
            numberOfLines={1}
            style={[
              styles.secondaryBtnText,
              { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium },
            ]}
          >
            এড়িয়ে যান
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.xl, gap: SPACING.lg },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  title: { fontSize: 22, lineHeight: 34 },
  desc: { fontSize: 15, lineHeight: 24 },
  footer: { padding: SPACING.lg, borderTopWidth: 1, gap: SPACING.sm },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
  secondaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 14, lineHeight: 22 },
});

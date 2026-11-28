import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, CalendarCheck, ShieldCheck } from 'lucide-react-native';
import { PressableScale } from '../../src/components/motion';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function OnboardingWelcomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const handleSkip = async () => {
    await updatePreferences({ onboardingCompleted: true });
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.brandLogo}
              accessibilityLabel="আমল অ্যাপ লোগো"
            />
            <Text
              style={[
                styles.brand,
                { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold },
              ]}
            >
              আমল • Amal
            </Text>
          </View>
          <Pressable
            onPress={() => void handleSkip()}
            style={styles.skipBtn}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.skipText,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium },
              ]}
            >
              এড়িয়ে যান
            </Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text
            style={[
              styles.bismillah,
              { color: theme.accent, fontFamily: FONT_FAMILIES.arabicRegular },
            ]}
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Text>
          <Text
            style={[
              styles.title,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold },
            ]}
          >
            ছোট ছোট আমল,{'\n'}সুন্দর হোক জীবন।
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          >
            দৈনন্দিন নির্ভরযোগ্য দোয়া, সুন্নাহ আমল, নফল রোজার পরিকল্পনা ও বাংলাদেশের স্থানীয় হিজরি ক্যালেন্ডার অনুযায়ী রিমাইন্ডার—সবকিছু একসাথে ও অফলাইনে।
          </Text>
        </View>

        <View style={[styles.listBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <FeatureRow
            icon={<ShieldCheck size={20} color={theme.primary} />}
            title="দলীলভিত্তিক বিশুদ্ধ দোয়া"
            desc="কুরআন ও সহীহ-হাসান হাদীসের উৎস ও মানসহ উপস্থাপনা।"
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <FeatureRow
            icon={<CalendarCheck size={20} color={theme.primary} />}
            title="আসন্ন নফল রোজা ও রিমাইন্ডার"
            desc="বাংলাদেশের চাঁদ দেখা অনুযায়ী তারিখ এবং ২ দিন ও ১ দিন আগে স্বয়ংক্রিয় স্মরণ।"
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <FeatureRow
            icon={<BookOpen size={20} color={theme.primary} />}
            title="ব্যক্তিগত ও বিজ্ঞাপনমুক্ত"
            desc="কোনো বাধ্যতামূলক লগইন নেই; আপনার আমলের তথ্য আপনার ডিভাইসেই থাকে।"
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <PressableScale
          onPress={() => router.push('/onboarding/interests')}
          style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.primaryBtnText,
              { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            শুরু করুন
          </Text>
        </PressableScale>
      </View>
    </View>
  );
}

function FeatureRow({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.featureRow}>
      <View style={[styles.iconWrap, { backgroundColor: theme.surfaceSubtle }]}>{icon}</View>
      <View style={styles.featureText}>
        <Text
          style={[
            styles.featureTitle,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.featureDesc,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          {desc}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.xl, gap: SPACING.xl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: { width: 36, height: 36, borderRadius: 10 },
  brand: { fontSize: 17, lineHeight: 24 },
  skipBtn: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: 8 },
  skipText: { fontSize: 14, lineHeight: 22 },
  hero: { gap: SPACING.md, marginTop: SPACING.sm },
  bismillah: { fontSize: 22, lineHeight: 38, textAlign: 'right', writingDirection: 'rtl' },
  title: { fontSize: 26, lineHeight: 40 },
  subtitle: { fontSize: 15, lineHeight: 24 },
  listBox: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  featureRow: { flexDirection: 'row', padding: SPACING.lg, gap: SPACING.md, alignItems: 'flex-start' },
  iconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  featureText: { flex: 1, gap: 2 },
  featureTitle: { fontSize: 15, lineHeight: 23 },
  featureDesc: { fontSize: 13, lineHeight: 21 },
  divider: { height: 1 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
});

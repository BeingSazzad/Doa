import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { CURRENT_CONTENT_VERSION } from '../../src/content';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const SOURCES = [
  { name: 'Quran.com (কুরআনের মূল আরবি ও আয়াত রেফারেন্স)', url: 'https://quran.com/' },
  { name: 'Tanzil.net (উসমানী ও প্রামাণ্য কুরআন টেক্সট)', url: 'https://tanzil.net/' },
  { name: 'Sunnah.com (বুখারী, মুসলিম, আবু দাউদ, তিরমিযী, নাসাঈ, ইবনে মাজাহ)', url: 'https://sunnah.com/' },
  { name: 'HadithBD.com (বাংলা হাদীস ও অনুবাদ)', url: 'https://www.hadithbd.com/' },
  { name: 'Dorar.net (হাদীস তাখরীজ ও দরজা যাচাই)', url: 'https://dorar.net/' },
  { name: 'ইসলামিক ফাউন্ডেশন বাংলাদেশ', url: 'https://islamicfoundation.gov.bd/' },
];

export default function AboutAndSourcesScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="উৎস ও কনটেন্ট নীতিমালা" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আমল (Amal) — ছোট ছোট আমল, সুন্দর হোক জীবন।
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            কনটেন্ট সংস্করণ: {CURRENT_CONTENT_VERSION.version}
          </Text>
          <Text style={[styles.body, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {CURRENT_CONTENT_VERSION.notesBn}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            বিশুদ্ধতা ও যাচাইকরণ নীতিমালা
          </Text>
          <Text style={[styles.body, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            • কেবল কুরআনের আয়াত, সহীহ এবং প্রমাণিত হাসান হাদীস গ্রহণ করা হয়।{'\n'}
            • জঈফ (দুর্বল), মওযু (জাল) হাদীস, কিংবা ভিত্তিহীন সংখ্যা ও দুনিয়াবি নিশ্চয়তাসূচক দাবি সম্পূর্ণ বর্জন করা হয়।{'\n'}
            • প্রতিটি কনটেন্ট খসড়া → উৎস যাচাই → আরবি ও অনুবাদ পর্যালোচনা → আলেম পর্যালোচনা → অনুমোদন ধাপ অতিক্রম করে। চূড়ান্ত আলেম স্বাক্ষর না থাকলে সেটিকে সৎভাবে “আলেম পর্যালোচনা মুলতবি” হিসেবে দেখানো হয়।
          </Text>
        </View>

        <Text style={[styles.heading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          প্রামাণ্য রেফারেন্স উৎসসমূহ
        </Text>
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {SOURCES.map((src, idx) => (
            <Pressable
              key={src.url}
              onPress={() => void Linking.openURL(src.url)}
              style={[
                styles.srcRow,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < SOURCES.length - 1 ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.srcText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                {src.name}
              </Text>
              <ExternalLink size={16} color={theme.secondary} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 6 },
  heading: { fontSize: 15, lineHeight: 24 },
  body: { fontSize: 13, lineHeight: 22 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  srcRow: {
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  srcText: { flex: 1, fontSize: 13, lineHeight: 21 },
});

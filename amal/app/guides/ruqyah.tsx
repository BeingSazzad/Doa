import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DuaListItem } from '../../src/components/DuaListItem';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const RUQYAH_DUA_IDS = [
  'dua-three-quls-protection',
  'dua-protection-morning-evening',
  'dua-shifa-bukhari',
  'dua-pain-muslim',
  'dua-children-protection',
];

export default function RuqyahGuideScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;
  const duaMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));
  const ruqyahDuas = RUQYAH_DUA_IDS.map((id) => duaMap.get(id)).filter(
    (d): d is NonNullable<typeof d> => Boolean(d)
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="সুন্নাহসম্মত রুকইয়াহ গাইড" subtitle="আত্ম-সুরক্ষা ও কুরআন-হাদীসের আমল" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            সঠিক পদ্ধতি ও সতর্কতা
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            • রুকইয়াহ বা ঝাড়ফুঁক কেবল আল্লাহর কালাম (কুরআন) ও সহীহ হাদীসে বর্ণিত অর্থবোধক দোয়ার মাধ্যমেই বৈধ (সহীহ মুসলিম ২২০০)।{'\n'}
            • নিজেই নিজের জন্য কুরআন ও মাসনুন দোয়া পড়ে ফুঁ দেওয়া (আত্ম-রুকইয়াহ) সর্বাধিক উত্তম ও নিরাপদ।{'\n'}
            • শিরকযুক্ত তাবিজ, অর্থহীন মন্ত্র, গণক বা জাদুটোনায় বিশ্বাস ইসলামী শরিয়তে কঠোরভাবে নিষিদ্ধ।{'\n'}
            • শারীরিক অসুস্থতায় রুকইয়ার পাশাপাশি চিকিৎসকের পরামর্শ ও চিকিৎসা গ্রহণ করা সুন্নাহ।
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          আত্ম-রুকইয়াহ ও সুরক্ষার দোয়া
        </Text>

        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderTopColor: theme.border, borderBottomColor: theme.border }]}>
          {ruqyahDuas.map((dua, idx) => (
            <DuaListItem
              key={dua.id}
              dua={dua}
              onPress={() => router.push(`/duas/${dua.id}`)}
              showDivider={idx < ruqyahDuas.length - 1}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 8 },
  heading: { fontSize: 15, lineHeight: 22 },
  body: { fontSize: 14, lineHeight: 22 },
  sectionTitle: { fontSize: 16, lineHeight: 23, marginTop: 4 },
  listPanel: { marginHorizontal: -SPACING.lg, borderTopWidth: 1, borderBottomWidth: 1 },
});

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { HIJRI_MONTH_GUIDES } from '../../src/content';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function HijriMonthsGuideScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(1);

  if (!snapshot) return null;
  const visibleMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="হিজরি মাসভিত্তিক আমল" subtitle="১২ মাসের সুন্নাহ ও সঠিক অবস্থান" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.padded}>
          <EditorialBanner
            image={require('../../assets/images/banner-quran-lantern.jpg')}
            eyebrow="চান্দ্র বর্ষপঞ্জি"
            title="হিজরি ১২ মাসের আমল গাইড"
            subtitle="কোন মাসে কী প্রমাণিত আমল রয়েছে এবং প্রচলিত ভিত্তিহীন ধারণা থেকে সতর্কতা"
          />
        </View>

        <View style={styles.padded}>
          <NoticeBanner
            variant="info"
            message="প্রতিটি মাসের জন্য আলাদা বিশেষ দোয়া বা ওজিফা আছে—এমন ধারণা দেওয়া যাবে না। নির্ভরযোগ্য দলিল না থাকলে সাধারণ প্রমাণিত আমলই অনুসরণীয়।"
          />
        </View>

        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {HIJRI_MONTH_GUIDES.map((m, idx) => {
            const expanded = expandedMonth === m.monthNumber;
            const linkedDuas = (m.linkedDuaIds ?? [])
              .map((id) => visibleMap.get(id))
              .filter((d): d is NonNullable<typeof d> => Boolean(d));

            return (
              <View
                key={m.monthNumber}
                style={{
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < HIJRI_MONTH_GUIDES.length - 1 ? 1 : 0,
                }}
              >
                <Pressable
                  onPress={() => setExpandedMonth(expanded ? null : m.monthNumber)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.rowHeader,
                    { backgroundColor: pressed ? theme.surfaceSubtle : 'transparent' },
                  ]}
                >
                  <View style={[styles.numBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.numText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {toBengaliDigits(m.monthNumber)}
                    </Text>
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={[styles.rowTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {m.monthNameBn}
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {m.summaryBn}
                    </Text>
                  </View>
                  {expanded ? (
                    <ChevronUp size={18} color={theme.textMuted} />
                  ) : (
                    <ChevronDown size={18} color={theme.textMuted} />
                  )}
                </Pressable>

                {expanded ? (
                  <View style={[styles.expandedBox, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
                    <Text style={[styles.detailText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {m.guidanceBn}
                    </Text>
                    <Text style={[styles.noteText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      শরয়ী নোট: {m.scholarlyNoteBn}
                    </Text>

                    {m.linkedFastingRuleId ? (
                      <Pressable
                        onPress={() => router.push(`/fasting/${m.linkedFastingRuleId}` as never)}
                        accessibilityRole="button"
                        style={[styles.linkBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[styles.linkBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                        >
                          সংশ্লিষ্ট রোজার বিধান দেখুন
                        </Text>
                        <ChevronRight size={15} color={theme.textMuted} />
                      </Pressable>
                    ) : null}

                    {linkedDuas.map((dua) => (
                      <Pressable
                        key={dua.id}
                        onPress={() => router.push(`/duas/${dua.id}`)}
                        accessibilityRole="button"
                        style={[styles.linkBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[styles.linkBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                        >
                          {dua.titleBn}
                        </Text>
                        <ChevronRight size={15} color={theme.textMuted} />
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xxxl },
  padded: { paddingHorizontal: SPACING.lg },
  listPanel: {
    marginHorizontal: SPACING.lg,
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  rowHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  numBadge: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontSize: 13, lineHeight: 18 },
  rowTextCol: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, lineHeight: 22 },
  rowSub: { fontSize: 13, lineHeight: 19 },
  expandedBox: {
    borderTopWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  detailText: { fontSize: 14, lineHeight: 22 },
  noteText: { fontSize: 12, lineHeight: 19 },
  linkBtn: {
    minHeight: 42,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  linkBtnText: { fontSize: 13, lineHeight: 19, flex: 1 },
});

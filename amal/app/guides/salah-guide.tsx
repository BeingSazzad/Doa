import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SALAH_GUIDES } from '../../src/content';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function SalahGuideScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const [expandedId, setExpandedId] = useState<string | null>(SALAH_GUIDES[0]?.id ?? null);

  if (!snapshot) return null;
  const visibleMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="নামাজভিত্তিক দোয়া ও আমল" subtitle="দলীলভিত্তিক মাসনুন নিয়ম" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.padded}>
          <EditorialBanner
            image={require('../../assets/images/banner-virtuous-arch.jpg')}
            eyebrow="নামাজ ও সুন্নাহ"
            title="ওয়াক্ত ও নফল নামাজের আমল"
            subtitle="প্রতি ওয়াক্তের প্রমাণিত জিকির, তাহাজ্জুদ, বিতর, ইস্তিখারা ও জুমা"
          />
        </View>

        <View style={styles.padded}>
          <NoticeBanner
            variant="info"
            message="প্রতিটি নামাজের জন্য আলাদা ওজিফা বানানো যাবে না। যে আমলের জন্য নির্দিষ্ট নামাজের দলিল রয়েছে, শুধু সেটিকেই সেই নামাজের বিশেষ আমল হিসেবে দেখানো হয়েছে।"
          />
        </View>

        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {SALAH_GUIDES.map((item, idx) => {
            const expanded = expandedId === item.id;
            const linkedDuas = item.linkedDuaIds
              .map((id) => visibleMap.get(id))
              .filter((d): d is NonNullable<typeof d> => Boolean(d));

            return (
              <View
                key={item.id}
                style={{
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < SALAH_GUIDES.length - 1 ? 1 : 0,
                }}
              >
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : item.id)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.rowHeader,
                    { backgroundColor: pressed ? theme.surfaceSubtle : 'transparent' },
                  ]}
                >
                  <View style={styles.rowTextCol}>
                    <Text style={[styles.rowTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {item.salahNameBn}
                    </Text>
                    <Text style={[styles.rowSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {item.summaryBn}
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
                      {item.detailBn}
                    </Text>
                    <Text style={[styles.evidenceText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      উৎস: {item.evidenceNoteBn}
                    </Text>
                    {linkedDuas.length > 0 ? (
                      <View style={styles.linksWrap}>
                        {linkedDuas.map((dua) => (
                          <Pressable
                            key={dua.id}
                            onPress={() => router.push(`/duas/${dua.id}`)}
                            accessibilityRole="button"
                            style={[
                              styles.linkBtn,
                              { backgroundColor: theme.surface, borderColor: theme.border },
                            ]}
                          >
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.linkBtnText,
                                { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
                              ]}
                            >
                              {dua.titleBn}
                            </Text>
                            <ChevronRight size={15} color={theme.textMuted} />
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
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
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  rowTextCol: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, lineHeight: 23 },
  rowSub: { fontSize: 13, lineHeight: 19 },
  expandedBox: {
    borderTopWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  detailText: { fontSize: 14, lineHeight: 22 },
  evidenceText: { fontSize: 12, lineHeight: 18 },
  linksWrap: { gap: SPACING.xs + 2, marginTop: 4 },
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

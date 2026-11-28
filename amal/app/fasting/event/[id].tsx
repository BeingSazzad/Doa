import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState } from '../../../src/components/EmptyState';
import { EvidencePanel } from '../../../src/components/EvidencePanel';
import { NoticeBanner } from '../../../src/components/NoticeBanner';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { getEvidencesForIds, getVisibleIslamicEvents } from '../../../src/repositories/AmalRepository';
import { useAppStore } from '../../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';
import { toBengaliDigits } from '../../../src/utils/bengali';
import { HIJRI_MONTHS_BN } from '../../../src/utils/hijri';

export default function IslamicEventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;
  const event = getVisibleIslamicEvents(snapshot, contentMode).find((e) => e.id === id);

  if (!event) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="ইসলামি দিবস" />
        <View style={styles.padded}>
          <EmptyState
            title="দিবসটি খুঁজে পাওয়া যায়নি"
            description="সম্ভবত এটি বর্তমান সংস্করণে উপলব্ধ নয়।"
            actionLabel="ফিরে যান"
            onAction={() => router.back()}
          />
        </View>
      </View>
    );
  }

  const evidences = getEvidencesForIds(snapshot, event.evidenceIds);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="ইসলামি দিবসের বিবরণ"
        subtitle={`${toBengaliDigits(event.hijriDay)} ${HIJRI_MONTHS_BN[event.hijriMonth - 1]}`}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          {event.titleBn}
        </Text>

        {!event.isHistoricallyCertain ? (
          <NoticeBanner
            variant="warning"
            message="এই দিবসের সুনির্দিষ্ট তারিখ ঐতিহাসিকভাবে নিশ্চিত নয়; আলেমদের মধ্যে মতভেদ রয়েছে।"
          />
        ) : null}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            সংক্ষিপ্ত পরিচিতি
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {event.summaryBn}
          </Text>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text style={[styles.label, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            শরয়ি ও ফিকহি ব্যাখ্যা
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {event.scholarlyNoteBn}
          </Text>
        </View>

        {event.recommendedFastingRuleId ? (
          <Pressable
            onPress={() => router.push(`/fasting/${event.recommendedFastingRuleId}`)}
            style={[styles.linkBtn, { backgroundColor: theme.primary }]}
          >
            <Text numberOfLines={1} style={[styles.linkBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              রোজার নিয়ম দেখুন
            </Text>
          </Pressable>
        ) : null}

        <EvidencePanel evidences={evidences} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 20, lineHeight: 32 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 8 },
  label: { fontSize: 14, lineHeight: 22 },
  body: { fontSize: 14, lineHeight: 23 },
  divider: { height: 1, marginVertical: 4 },
  linkBtn: { minHeight: MIN_TOUCH_TARGET, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  linkBtnText: { fontSize: 14, lineHeight: 22 },
});

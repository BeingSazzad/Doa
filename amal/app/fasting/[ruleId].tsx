import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CalendarPlus } from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import { EmptyState } from '../../src/components/EmptyState';
import { EvidencePanel } from '../../src/components/EvidencePanel';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import {
  getEvidencesForIds,
  getVisibleDuas,
  getVisibleFastingRules,
} from '../../src/repositories/AmalRepository';
import { generateUpcomingFastingOccurrences } from '../../src/services/FastingCalendarService';
import { calculatePrayerTimesForLocation, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import {
  formatBengaliDate,
  formatCountdownBn,
  getBengaliWeekday,
  toBengaliDigits,
  toIsoDateInTimeZone,
} from '../../src/utils/bengali';

export default function FastingDetailsScreen() {
  const { ruleId } = useLocalSearchParams<{ ruleId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  const todayIso = toIsoDateInTimeZone(new Date(), snapshot?.userPreferences.timezone);

  const detail = useMemo(() => {
    if (!snapshot) return null;
    const rule = getVisibleFastingRules(snapshot, contentMode).find((r) => r.id === ruleId);
    if (!rule) return null;

    const prefs = snapshot.userPreferences;
    const nextMatch = generateUpcomingFastingOccurrences(
      [rule],
      snapshot.calendarOverrides,
      todayIso,
      365,
      prefs.country,
      prefs.timezone
    )[0] ?? null;

    const evidences = getEvidencesForIds(snapshot, rule.evidenceIds);
    const duaMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));
    const relatedDuas = rule.relatedDuaIds
      .map((id) => duaMap.get(id))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));

    const prayer = calculatePrayerTimesForLocation(prefs);
    return { rule, nextMatch, evidences, relatedDuas, prayer, prefs };
  }, [snapshot, contentMode, ruleId, todayIso]);

  if (!detail) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="রোজার বিবরণ" />
        <View style={styles.padded}>
          <EmptyState
            title="রোজার তথ্য পাওয়া যায়নি"
            description="রোজার নিয়মটি বর্তমানে অনুমোদিত নয় বা খুঁজে পাওয়া যায়নি।"
            actionLabel="ফিরে যান"
            onAction={() => router.back()}
          />
        </View>
      </View>
    );
  }

  const { rule, nextMatch, evidences, relatedDuas, prayer, prefs } = detail;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="রোজার বিস্তারিত" subtitle={rule.classificationBn} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          {rule.titleBn}
        </Text>

        {nextMatch ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              নিকটতম তারিখ (বাংলাদেশ)
            </Text>
            <Text style={[styles.dateBig, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {nextMatch.occurrence.hijriDateLabel}
            </Text>
            <Text style={[styles.cardBody, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              {formatBengaliDate(nextMatch.occurrence.localGregorianDate)} ({getBengaliWeekday(nextMatch.occurrence.localGregorianDate)}) •{' '}
              {formatCountdownBn(nextMatch.daysRemaining)}
            </Text>
            <Text style={[styles.cardMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              তারিখের অবস্থা: {nextMatch.occurrence.dateStatus === 'confirmed' ? 'স্থানীয়ভাবে নিশ্চিত' : 'আনুমানিক (চাঁদ দেখার সাপেক্ষে)'}
            </Text>
            {nextMatch.occurrence.saudiGregorianDate ? (
              <Text style={[styles.cardMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                সৌদি আরবের সম্ভাব্য তারিখ (তুলনামূলক তথ্য): {formatBengaliDate(nextMatch.occurrence.saudiGregorianDate)}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Suhoor & Iftar for User Location */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            স্থানীয় সেহরি ও ইফতারের সময় ({prefs.city === 'Dhaka' ? 'ঢাকা' : prefs.city})
          </Text>
          <View style={styles.timesRow}>
            <View style={[styles.timeTile, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={[styles.timeCap, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                সেহরির শেষ (ফজর)
              </Text>
              <Text style={[styles.timeVal, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {formatTimeBn(prayer.suhoorEnd, prefs.timezone)}
              </Text>
            </View>
            <View style={[styles.timeTile, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={[styles.timeCap, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                ইফতার (মাগরিব)
              </Text>
              <Text style={[styles.timeVal, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {formatTimeBn(prayer.iftar, prefs.timezone)}
              </Text>
            </View>
          </View>
        </View>

        {/* Virtues & Restrictions Highlighted with Clear Color Hierarchy */}
        {rule.virtuesBn ? (
          <View style={[styles.calloutCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
            <Text style={[styles.calloutTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              প্রমাণিত ফজিলত
            </Text>
            <Text style={[styles.fieldValue, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {rule.virtuesBn}
            </Text>
          </View>
        ) : null}

        {/* Rules & Eligibility as Open Hairline-Divided Sections */}
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderTopColor: theme.border, borderBottomColor: theme.border }]}>
          <RuleField label="ধরন ও মর্যাদা" value={rule.classificationBn} />
          <RuleField
            label="সুপারিশকৃত রোজার সংখ্যা"
            value={
              rule.recommendedDayCount
                ? `${toBengaliDigits(rule.recommendedDayCount)} দিন (${
                    rule.consecutiveRequirement ? 'ধারাবাহিকতা জরুরি' : 'ধারাবাহিকতা বাধ্যতামূলক নয়'
                  })`
                : 'নির্দিষ্ট সংখ্যা সীমাবদ্ধ নয় (সামর্থ্য অনুযায়ী)'
            }
          />
          <RuleField label="কারা রাখবেন" value={rule.eligibleAudienceBn} />
          <RuleField label="শর্ত ও নিয়ম" value={rule.conditionsBn} />
          <RuleField label="সতর্কতা ও নিষেধাজ্ঞা" value={rule.restrictionsBn} tone="warning" isLast={!rule.scholarlyNoteBn} />
          {rule.scholarlyNoteBn ? (
            <RuleField label="ফিকহি মতামত ও স্পষ্টীকরণ" value={rule.scholarlyNoteBn} isLast />
          ) : null}
        </View>

        {relatedDuas.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              সংশ্লিষ্ট সহীহ দোয়া
            </Text>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderTopColor: theme.border, borderBottomColor: theme.border }]}>
              {relatedDuas.map((dua, idx) => (
                <DuaListItem
                  key={dua.id}
                  dua={dua}
                  onPress={() => router.push(`/duas/${dua.id}`)}
                  showDivider={idx < relatedDuas.length - 1}
                />
              ))}
            </View>
          </View>
        ) : null}

        <EvidencePanel evidences={evidences} />
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/fasting/plan/add',
              params: {
                ruleId: rule.id,
                date: nextMatch?.occurrence.localGregorianDate ?? todayIso,
                occurrenceId: nextMatch?.occurrence.id ?? '',
              },
            })
          }
          style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <CalendarPlus size={18} color={theme.primaryForeground} />
          <Text style={[styles.ctaText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            আমার পরিকল্পনায় যোগ করুন
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function RuleField({
  label,
  value,
  tone = 'primary',
  isLast = false,
}: {
  label: string;
  value: string;
  tone?: 'primary' | 'warning';
  isLast?: boolean;
}) {
  const theme = useTheme();
  const labelColor = tone === 'warning' ? theme.warning : theme.primary;
  return (
    <View
      style={[
        styles.fieldRow,
        {
          borderBottomColor: theme.border,
          borderBottomWidth: isLast ? 0 : 1,
        },
      ]}
    >
      <Text style={[styles.fieldLabel, { color: labelColor, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
      <Text style={[styles.fieldValue, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 20, lineHeight: 29 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 6 },
  calloutCard: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 5 },
  calloutTitle: { fontSize: 13, lineHeight: 19 },
  cardLabel: { fontSize: 13, lineHeight: 19 },
  dateBig: { fontSize: 18, lineHeight: 26 },
  cardBody: { fontSize: 14, lineHeight: 21 },
  cardMeta: { fontSize: 12, lineHeight: 18 },
  timesRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: 4 },
  timeTile: {
    flex: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: 2,
  },
  timeCap: { fontSize: 12, lineHeight: 18 },
  timeVal: { fontSize: 16, lineHeight: 23 },
  fieldRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: 4 },
  fieldLabel: { fontSize: 13, lineHeight: 19 },
  fieldValue: { fontSize: 14, lineHeight: 22 },
  section: { gap: SPACING.sm, marginTop: 2 },
  sectionTitle: { fontSize: 16, lineHeight: 23 },
  listPanel: { marginHorizontal: -SPACING.lg, borderTopWidth: 1, borderBottomWidth: 1 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  ctaBtn: {
    minHeight: MIN_TOUCH_TARGET + 2,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { fontSize: 15, lineHeight: 23 },
});

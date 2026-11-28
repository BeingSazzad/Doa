import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { NoticeBanner } from '../../../src/components/NoticeBanner';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { getVisibleFastingRules } from '../../../src/repositories/AmalRepository';
import {
  generateUpcomingFastingOccurrences,
  getEligibleDatesForFlexibleRule,
} from '../../../src/services/FastingCalendarService';
import { useAppStore } from '../../../src/stores/useAppStore';
import type { FastingReminderSettings } from '../../../src/types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';
import {
  formatBengaliDate,
  getBengaliWeekday,
  toBengaliDigits,
  toIsoDateInTimeZone,
} from '../../../src/utils/bengali';

export default function AddToFastingPlanScreen() {
  const params = useLocalSearchParams<{ ruleId?: string; date?: string; occurrenceId?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const saveFastingPlan = useAppStore((s) => s.saveFastingPlan);
  const requestNotifications = useAppStore((s) => s.requestNotifications);

  const todayIso = toIsoDateInTimeZone(new Date(), snapshot?.userPreferences.timezone);
  const rule = useMemo(() => {
    if (!snapshot || !params.ruleId) return null;
    return getVisibleFastingRules(snapshot, contentMode).find((r) => r.id === params.ruleId) ?? null;
  }, [snapshot, contentMode, params.ruleId]);

  const candidateDates = useMemo(() => {
    if (!snapshot || !rule) return [];
    const prefs = snapshot.userPreferences;
    if (rule.ruleType === 'flexible_monthly' || rule.ruleType === 'alternate_day') {
      return getEligibleDatesForFlexibleRule(
        rule,
        snapshot.calendarOverrides,
        todayIso,
        prefs.country
      ).slice(0, 14);
    }
    return generateUpcomingFastingOccurrences(
      [rule],
      snapshot.calendarOverrides,
      todayIso,
      120,
      prefs.country,
      prefs.timezone
    )
      .slice(0, 12)
      .map((item) => ({
        isoDate: item.occurrence.localGregorianDate,
        hijriLabel: item.occurrence.hijriDateLabel,
        dateStatus: item.occurrence.dateStatus,
      }));
  }, [snapshot, rule, todayIso]);

  const initialDate = params.date || candidateDates[0]?.isoDate || todayIso;
  const [selectedDates, setSelectedDates] = useState<string[]>([initialDate]);
  const [recurringMode, setRecurringMode] = useState<'single' | 'every_occurrence'>('single');
  const [reminders, setReminders] = useState<FastingReminderSettings>({
    twoDaysBefore: true,
    oneDayBefore: true,
    sevenDaysBefore: false,
    suhoorReminder: false,
    fajrReminder: false,
    iftarReminder: false,
    postIftarCompletionPrompt: false,
  });
  const [feedback, setFeedback] = useState<{ variant: 'info' | 'warning' | 'success' | 'error'; msg: string } | null>(
    null
  );

  if (!snapshot || !rule) return null;

  const isRecurringRule =
    rule.ruleType === 'weekly_recurring' ||
    rule.ruleType === 'monthly_recurring' ||
    rule.ruleType === 'alternate_day';

  const toggleDate = (isoDate: string) => {
    setSelectedDates((prev) =>
      prev.includes(isoDate) ? prev.filter((d) => d !== isoDate) : [...prev, isoDate]
    );
  };

  const handleSave = async () => {
    const datesToSave =
      isRecurringRule && recurringMode === 'every_occurrence'
        ? candidateDates.slice(0, 4).map((d) => d.isoDate)
        : selectedDates;

    if (datesToSave.length === 0) {
      setFeedback({ variant: 'error', msg: 'অন্তত একটি তারিখ নির্বাচন করুন।' });
      return;
    }

    if (
      Platform.OS !== 'web' &&
      (reminders.twoDaysBefore || reminders.oneDayBefore || reminders.sevenDaysBefore)
    ) {
      await requestNotifications();
    }

    const res = await saveFastingPlan({
      fastingRuleId: rule.id,
      occurrenceId: params.occurrenceId || null,
      recurringMode,
      dates: datesToSave,
      reminderSettings: reminders,
    });

    if (res.skippedProhibited.length > 0 && res.savedCount === 0) {
      setFeedback({
        variant: 'error',
        msg: `নিষিদ্ধ রোজার দিনে পরিকল্পনা সংরক্ষণ করা যায় না (${res.skippedProhibited[0]})।`,
      });
      return;
    }

    if (res.permissionState === 'denied') {
      setFeedback({
        variant: 'warning',
        msg: 'পরিকল্পনা সংরক্ষিত হয়েছে, তবে নোটিফিকেশন অনুমতি না থাকায় ডিভাইসে রিমাইন্ডার শিডিউল হয়নি।',
      });
      setTimeout(() => router.replace('/(tabs)/fasting?tab=plan'), 1400);
      return;
    }

    if (res.permissionState === 'unsupported') {
      setFeedback({
        variant: 'info',
        msg: 'পরিকল্পনা সংরক্ষিত হয়েছে। ওয়েব প্রিভিউতে নেটিভ অ্যালার্ম শিডিউল হয় না; অ্যান্ড্রয়েডে স্বয়ংক্রিয় রিমাইন্ডার কাজ করবে।',
      });
      setTimeout(() => router.replace('/(tabs)/fasting?tab=plan'), 1400);
      return;
    }

    router.replace('/(tabs)/fasting?tab=plan');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="রোজার পরিকল্পনা যোগ" subtitle={rule.titleBn} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {feedback ? <NoticeBanner variant={feedback.variant} message={feedback.msg} /> : null}

        {isRecurringRule ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              পরিকল্পনার ধরন
            </Text>
            <Pressable
              onPress={() => setRecurringMode('single')}
              style={[
                styles.choiceRow,
                {
                  borderColor: recurringMode === 'single' ? theme.primary : theme.border,
                  backgroundColor: recurringMode === 'single' ? theme.surfaceSubtle : 'transparent',
                },
              ]}
            >
              <Text style={[styles.choiceText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                শুধুমাত্র নির্বাচিত তারিখ(গুলো)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setRecurringMode('every_occurrence')}
              style={[
                styles.choiceRow,
                {
                  borderColor: recurringMode === 'every_occurrence' ? theme.primary : theme.border,
                  backgroundColor:
                    recurringMode === 'every_occurrence' ? theme.surfaceSubtle : 'transparent',
                },
              ]}
            >
              <Text style={[styles.choiceText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                আসন্ন প্রতিটি প্রযোজ্য তারিখ (পরবর্তী ৪টি)
              </Text>
            </Pressable>
          </View>
        ) : null}

        {!(isRecurringRule && recurringMode === 'every_occurrence') ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              তারিখ নির্বাচন করুন
            </Text>
            {rule.recommendedDayCount ? (
              <Text style={[styles.helper, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                সুপারিশকৃত সংখ্যা: {toBengaliDigits(rule.recommendedDayCount)} দিন (নিষিদ্ধ দিনগুলো স্বয়ংক্রিয়ভাবে বাদ রাখা হয়েছে)
              </Text>
            ) : null}

            <View style={styles.dateList}>
              {candidateDates.map((d) => {
                const selected = selectedDates.includes(d.isoDate);
                return (
                  <Pressable
                    key={d.isoDate}
                    onPress={() => toggleDate(d.isoDate)}
                    style={[
                      styles.dateItem,
                      {
                        borderColor: selected ? theme.primary : theme.border,
                        backgroundColor: selected ? theme.surfaceSubtle : 'transparent',
                      },
                    ]}
                  >
                    <View style={styles.dateInfo}>
                      <Text style={[styles.dateMain, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                        {formatBengaliDate(d.isoDate)} ({getBengaliWeekday(d.isoDate)})
                      </Text>
                      <Text style={[styles.dateSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                        {d.hijriLabel} • {d.dateStatus === 'confirmed' ? 'নিশ্চিত' : 'আনুমানিক'}
                      </Text>
                    </View>
                    {selected ? <Check size={18} color={theme.primary} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            স্মার্ট রিমাইন্ডার সেটিংস
          </Text>
          <ReminderToggle
            label="২ দিন আগে (ডিফল্ট)"
            value={reminders.twoDaysBefore}
            onValueChange={(v) => setReminders((r) => ({ ...r, twoDaysBefore: v }))}
          />
          <ReminderToggle
            label="১ দিন আগে (ডিফল্ট)"
            value={reminders.oneDayBefore}
            onValueChange={(v) => setReminders((r) => ({ ...r, oneDayBefore: v }))}
          />
          <ReminderToggle
            label="৭ দিন আগে"
            value={reminders.sevenDaysBefore}
            onValueChange={(v) => setReminders((r) => ({ ...r, sevenDaysBefore: v }))}
          />
          <ReminderToggle
            label="সেহরির আগে (ফজরের ৩৫ মিনিট পূর্বে)"
            value={reminders.suhoorReminder}
            onValueChange={(v) => setReminders((r) => ({ ...r, suhoorReminder: v }))}
          />
          <ReminderToggle
            label="ইফতারের আগে (মাগরিবের ১০ মিনিট পূর্বে)"
            value={reminders.iftarReminder}
            onValueChange={(v) => setReminders((r) => ({ ...r, iftarReminder: v }))}
          />
          <ReminderToggle
            label="ইফতারের পর সম্পন্ন অবস্থা আপডেটের স্মরণ"
            value={reminders.postIftarCompletionPrompt}
            onValueChange={(v) => setReminders((r) => ({ ...r, postIftarCompletionPrompt: v }))}
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <Pressable
          onPress={() => void handleSave()}
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text style={[styles.saveBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            পরিকল্পনা সংরক্ষণ করুন
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ReminderToggle({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.toggleLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.primary }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  sectionTitle: { fontSize: 15, lineHeight: 24 },
  helper: { fontSize: 12, lineHeight: 19 },
  choiceRow: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
  },
  choiceText: { fontSize: 14, lineHeight: 22 },
  dateList: { gap: 8, marginTop: 4 },
  dateItem: {
    minHeight: MIN_TOUCH_TARGET + 6,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateInfo: { flex: 1, gap: 2 },
  dateMain: { fontSize: 14, lineHeight: 22 },
  dateSub: { fontSize: 12, lineHeight: 19 },
  toggleRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleLabel: { flex: 1, fontSize: 14, lineHeight: 22 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  saveBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 15, lineHeight: 23 },
});

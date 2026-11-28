import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar as CalendarIcon, CheckCircle2, Clock, MoonStar, Plus, XCircle } from 'lucide-react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import {
  getVisibleFastingRules,
  getVisibleIslamicEvents,
} from '../../src/repositories/AmalRepository';
import {
  countUniqueCompletedFastDates,
  generateUpcomingFastingOccurrences,
} from '../../src/services/FastingCalendarService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import {
  addDaysIso,
  diffDaysIso,
  formatBengaliDate,
  formatCountdownBn,
  getBengaliWeekday,
  toBengaliDigits,
  toIsoDateInTimeZone,
} from '../../src/utils/bengali';
import { getBangladeshHijriDate, HIJRI_MONTHS_BN } from '../../src/utils/hijri';

type FastingTab = 'upcoming' | 'plan' | 'calendar' | 'history';
type UpcomingFilter = 'all' | 'week' | 'month' | 'special' | 'recurring' | 'saved';

export default function FastingScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const lastCalendarUpdatedAt = useAppStore((s) => s.lastCalendarUpdatedAt);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const updateFastingPlanStatus = useAppStore((s) => s.updateFastingPlanStatus);
  const applyCalendarOverride = useAppStore((s) => s.applyCalendarOverride);

  const initialTab = (params.tab as FastingTab) || 'upcoming';
  const [activeTab, setActiveTab] = useState<FastingTab>(
    ['upcoming', 'plan', 'calendar', 'history'].includes(initialTab) ? initialTab : 'upcoming'
  );
  const [upcomingFilter, setUpcomingFilter] = useState<UpcomingFilter>('all');

  const todayIso = toIsoDateInTimeZone(new Date(), snapshot?.userPreferences.timezone);

  const data = useMemo(() => {
    if (!snapshot) return null;
    const prefs = snapshot.userPreferences;
    const rules = getVisibleFastingRules(snapshot, contentMode);
    const ruleMap = new Map(rules.map((r) => [r.id, r]));
    const events = getVisibleIslamicEvents(snapshot, contentMode);
    const allOccurrences = generateUpcomingFastingOccurrences(
      rules,
      snapshot.calendarOverrides,
      todayIso,
      120,
      prefs.country,
      prefs.timezone
    );

    const savedKeySet = new Set(
      snapshot.userFastingPlans
        .filter((p) => p.status !== 'cancelled')
        .map((p) => `${p.fastingRuleId}::${p.targetDate}`)
    );

    const filteredUpcoming = allOccurrences.filter((item) => {
      if (upcomingFilter === 'week') return item.daysRemaining <= 7;
      if (upcomingFilter === 'month') return item.daysRemaining <= 30;
      if (upcomingFilter === 'special') {
        return (
          item.rule.ruleType === 'single_date' ||
          item.rule.ruleType === 'multi_date_fixed' ||
          item.rule.ruleType === 'flexible_monthly'
        );
      }
      if (upcomingFilter === 'recurring') {
        return (
          item.rule.ruleType === 'weekly_recurring' ||
          item.rule.ruleType === 'monthly_recurring' ||
          item.rule.ruleType === 'alternate_day'
        );
      }
      if (upcomingFilter === 'saved') {
        return savedKeySet.has(`${item.rule.id}::${item.occurrence.localGregorianDate}`);
      }
      return true;
    });

    const activePlans = snapshot.userFastingPlans
      .filter((p) => p.status === 'planned' || p.status === 'upcoming' || p.status === 'today')
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

    const historyPlans = snapshot.userFastingPlans
      .filter((p) => p.status === 'completed' || p.status === 'skipped')
      .sort((a, b) => b.targetDate.localeCompare(a.targetDate));

    const uniqueCompletedCount = countUniqueCompletedFastDates(snapshot.userFastingPlans);
    const bdHijriToday = getBangladeshHijriDate(todayIso, snapshot.calendarOverrides, prefs.country);

    return {
      prefs,
      rules,
      ruleMap,
      events,
      filteredUpcoming: filteredUpcoming.slice(0, 30),
      activePlans,
      historyPlans,
      uniqueCompletedCount,
      bdHijriToday,
      savedKeySet,
    };
  }, [snapshot, contentMode, todayIso, upcomingFilter]);

  if (!snapshot || !data) return null;

  const {
    prefs,
    rules,
    ruleMap,
    events,
    filteredUpcoming,
    activePlans,
    historyPlans,
    uniqueCompletedCount,
    bdHijriToday,
    savedKeySet,
  } = data;

  const handleApplySampleConfirmation = async () => {
    // Allow user/admin verification test of Bangladesh moon-sighting calendar correction
    const currentHijri = bdHijriToday;
    const estimatedStart = addDaysIso(todayIso, -(currentHijri.day - 1));
    await applyCalendarOverride({
      country: prefs.country,
      hijriYear: currentHijri.year,
      hijriMonth: currentHijri.month,
      gregorianStartDate: estimatedStart,
      monthLength: 30,
      dateStatus: 'confirmed',
      dateSource: 'স্থানীয় যাচাইকৃত চাঁদ দেখা নিশ্চিতকরণ',
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.brandHeader,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          নফল রোজা ও হিজরি ক্যালেন্ডার
        </Text>
      </View>
      <View style={[styles.topHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <View style={styles.tabBar}>
          {(
            [
              { key: 'upcoming', label: 'আসন্ন' },
              { key: 'plan', label: `পরিকল্পনা (${toBengaliDigits(activePlans.length)})` },
              { key: 'calendar', label: 'ক্যালেন্ডার' },
              { key: 'history', label: 'ইতিহাস' },
            ] as const
          ).map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                style={[
                  styles.segBtn,
                  {
                    borderBottomColor: active ? theme.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segText,
                    {
                      color: active ? theme.primary : theme.textSecondary,
                      fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {activeTab === 'upcoming' ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {(
                [
                  { key: 'all', label: 'সব' },
                  { key: 'week', label: 'এই সপ্তাহ' },
                  { key: 'month', label: 'আগামী ৩০ দিন' },
                  { key: 'special', label: 'বিশেষ রোজা' },
                  { key: 'recurring', label: 'নিয়মিত রোজা' },
                  { key: 'saved', label: 'সংরক্ষিত' },
                ] as const
              ).map((f) => {
                const active = upcomingFilter === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setUpcomingFilter(f.key)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        {
                          color: active ? theme.primaryForeground : theme.textPrimary,
                          fontFamily: FONT_FAMILIES.bengaliMedium,
                        },
                      ]}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filteredUpcoming.length === 0 ? (
              <EmptyState
                title="এই ফিল্টারে আসন্ন কোনো রোজা নেই"
                description="ফিল্টার পরিবর্তন করে অন্যান্য আসন্ন নফল রোজা দেখুন।"
                actionLabel="সব আসন্ন রোজা দেখুন"
                onAction={() => setUpcomingFilter('all')}
              />
            ) : (
              <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {filteredUpcoming.map((item, idx) => {
                  const isSaved = savedKeySet.has(
                    `${item.rule.id}::${item.occurrence.localGregorianDate}`
                  );
                  return (
                    <View
                      key={item.occurrence.id}
                      style={[
                        styles.fastRow,
                        {
                          borderBottomColor: theme.border,
                          borderBottomWidth: idx < filteredUpcoming.length - 1 ? 1 : 0,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => router.push(`/fasting/${item.rule.id}`)}
                        style={styles.fastBodyWrap}
                      >
                        <View style={[styles.fastIconBox, { backgroundColor: theme.surfaceSubtle }]}>
                          <MoonStar size={17} color={theme.primary} />
                        </View>
                        <View style={styles.fastBody}>
                          <Text style={[styles.fastTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                            {item.rule.titleBn}
                          </Text>
                          <Text style={[styles.fastMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                            {item.occurrence.hijriDateLabel} • {item.occurrence.dateStatus === 'confirmed' ? 'নিশ্চিত' : 'আনুমানিক'}
                          </Text>
                          <Text style={[styles.fastMeta, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                            {formatBengaliDate(item.occurrence.localGregorianDate)} ({getBengaliWeekday(item.occurrence.localGregorianDate)}) •{' '}
                            <Text style={{ color: theme.primary }}>
                              {formatCountdownBn(item.daysRemaining)}
                            </Text>
                          </Text>
                        </View>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={isSaved ? 'পরিকল্পনায় রয়েছে' : 'রোজার পরিকল্পনায় যোগ করুন'}
                        onPress={() => {
                          if (isSaved) {
                            setActiveTab('plan');
                          } else {
                            router.push({
                              pathname: '/fasting/plan/add',
                              params: {
                                ruleId: item.rule.id,
                                date: item.occurrence.localGregorianDate,
                                occurrenceId: item.occurrence.id,
                              },
                            });
                          }
                        }}
                        style={({ pressed }) => [
                          styles.planBtn,
                          {
                            backgroundColor: isSaved ? theme.surfaceSubtle : theme.primary,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}
                      >
                        {isSaved ? (
                          <CheckCircle2 size={20} color={theme.primary} />
                        ) : (
                          <Plus size={20} color={theme.primaryForeground} />
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        ) : null}

        {activeTab === 'plan' ? (
          activePlans.length === 0 ? (
            <EmptyState
              title="কোনো রোজার পরিকল্পনা সংরক্ষিত নেই"
              description="আসন্ন তালিকা থেকে যেকোনো নফল রোজা নির্বাচন করে আপনার পরিকল্পনায় যোগ করুন। সংরক্ষণ করলেই স্বয়ংক্রিয় ২ দিন ও ১ দিন আগের রিমাইন্ডার প্রস্তুত হবে।"
              actionLabel="আসন্ন রোজা দেখুন"
              onAction={() => setActiveTab('upcoming')}
            />
          ) : (
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {activePlans.map((plan, idx) => {
                const rule = ruleMap.get(plan.fastingRuleId);
                const daysLeft = diffDaysIso(todayIso, plan.targetDate);
                const hijri = getBangladeshHijriDate(
                  plan.targetDate,
                  snapshot.calendarOverrides,
                  prefs.country
                );
                const activeNotifs = snapshot.notifications.filter(
                  (n) => n.referenceId === plan.id && n.status === 'scheduled'
                ).length;

                return (
                  <View
                    key={plan.id}
                    style={[
                      styles.planCard,
                      {
                        borderBottomColor: theme.border,
                        borderBottomWidth: idx < activePlans.length - 1 ? 1 : 0,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => router.push(`/fasting/plan/${plan.id}`)}
                      style={styles.planTop}
                    >
                      <View style={styles.fastBody}>
                        <Text style={[styles.fastTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                          {rule?.titleBn ?? 'নফল রোজা'}
                        </Text>
                        <Text style={[styles.fastMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                          {hijri.formattedBn} • {formatBengaliDate(plan.targetDate)} ({getBengaliWeekday(plan.targetDate)})
                        </Text>
                        <Text style={[styles.fastMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                          {formatCountdownBn(daysLeft)} •{' '}
                          {activeNotifs > 0
                            ? `${toBengaliDigits(activeNotifs)}টি রিমাইন্ডার নির্ধারিত`
                            : 'রিমাইন্ডার অবস্থা দেখতে খুলুন'}
                        </Text>
                      </View>
                    </Pressable>

                    <View style={styles.planActionsRow}>
                      <Pressable
                        onPress={() => void updateFastingPlanStatus(plan.id, 'completed')}
                        style={[styles.statusActionBtn, { borderColor: theme.success }]}
                      >
                        <CheckCircle2 size={15} color={theme.success} />
                        <Text style={[styles.statusActionText, { color: theme.success, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                          রোজা সম্পন্ন
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => void updateFastingPlanStatus(plan.id, 'skipped')}
                        style={[styles.statusActionBtn, { borderColor: theme.border }]}
                      >
                        <XCircle size={15} color={theme.textSecondary} />
                        <Text style={[styles.statusActionText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                          বাদ দেওয়া হয়েছে
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )
        ) : null}

        {activeTab === 'calendar' ? (
          <>
            <View style={[styles.calendarSummary, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={styles.calHeaderRow}>
                <CalendarIcon size={18} color={theme.primary} />
                <Text style={[styles.calTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  বাংলাদেশ হিজরি ক্যালেন্ডার
                </Text>
              </View>
              <Text style={[styles.calMain, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {bdHijriToday.formattedBn}
              </Text>
              <Text style={[styles.calMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                গ্রেগরিয়ান: {formatBengaliDate(todayIso)} • {getBengaliWeekday(todayIso)}
              </Text>
              <Text style={[styles.calMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                উৎস ও অবস্থা: {bdHijriToday.dateSource} ({bdHijriToday.dateStatus === 'confirmed' ? 'নিশ্চিত' : 'আনুমানিক'}) • আপডেট: {lastCalendarUpdatedAt.slice(0, 10)}
              </Text>

              {/* Global vs Regional Moon-Sighting Selector */}
              <View style={styles.tabBar}>
                {(
                  [
                    { key: 'BD', label: 'বাংলাদেশ (স্থানীয় চাঁদ)' },
                    { key: 'GLOBAL', label: 'আন্তর্জাতিক / সৌদি হিজরি' },
                  ] as const
                ).map((reg) => {
                  const active = (prefs.country === 'BD' ? 'BD' : 'GLOBAL') === reg.key;
                  return (
                    <Pressable
                      key={reg.key}
                      onPress={() => void updatePreferences({ country: reg.key })}
                      style={[
                        styles.segBtn,
                        {
                          backgroundColor: active ? theme.surfaceSubtle : theme.background,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.segText,
                          {
                            color: active ? theme.primary : theme.textSecondary,
                            fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                          },
                        ]}
                      >
                        {reg.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={() => void handleApplySampleConfirmation()}
                style={[styles.confirmBtn, { borderColor: theme.primary }]}
              >
                <Text numberOfLines={1} style={[styles.confirmBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  তারিখ নিশ্চিত করুন
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.sectionHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              সকল সুন্নাহ ও নফল রোজার নিয়ম (বিশ্বব্যাপী)
            </Text>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {rules.map((r, idx) => (
                <Pressable
                  key={r.id}
                  onPress={() => router.push(`/fasting/${r.id}`)}
                  style={[
                    styles.eventRow,
                    {
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < rules.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <Text style={[styles.eventTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {r.titleBn}
                  </Text>
                  <Text style={[styles.eventSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {r.classificationBn}
                  </Text>
                </Pressable>
              ))}
            </View>

            <NoticeBanner
              variant="info"
              message="ইসলামি দিবসসমূহ কেবল ঐতিহাসিক ও তথ্যমূলক পরিচিতির জন্য; প্রমাণিত দলীল ছাড়া কোনো দিবসে বিশেষ ইবাদত বা রোজা নির্ধারিত ধরা হয়নি।"
            />

            <Text style={[styles.sectionHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              ইসলামি মাস ও গুরুত্বপূর্ণ দিবসসমূহ
            </Text>

            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {events.map((ev, idx) => (
                <Pressable
                  key={ev.id}
                  onPress={() => router.push(`/fasting/event/${ev.id}`)}
                  style={[
                    styles.eventRow,
                    {
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < events.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <Text style={[styles.eventTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {ev.titleBn}
                  </Text>
                  <Text style={[styles.eventSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {toBengaliDigits(ev.hijriDay)} {HIJRI_MONTHS_BN[ev.hijriMonth - 1]} •{' '}
                    {ev.isHistoricallyCertain ? 'প্রসিদ্ধ তারিখ' : 'তারিখ নিয়ে ঐতিহাসিক মতভেদ রয়েছে'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => router.push('/guides/hijri-months' as never)}
              accessibilityRole="button"
              style={[styles.confirmBtn, { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 0 }]}
            >
              <Text
                numberOfLines={1}
                style={[styles.confirmBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
              >
                হিজরি ১২ মাসের আমল গাইড দেখুন
              </Text>
            </Pressable>
          </>
        ) : null}

        {activeTab === 'history' ? (
          <>
            <View style={[styles.historyBanner, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Clock size={18} color={theme.primary} />
              <View style={styles.historyTextCol}>
                <Text style={[styles.historyTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  মোট সম্পন্ন রোজার দিন: {toBengaliDigits(uniqueCompletedCount)} দিন
                </Text>
                <Text style={[styles.historySub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  একই তারিখে একাধিক সুন্নাহ নিয়ত একত্রিত হলেও ক্যালেন্ডার দিন একবারই গণনা করা হয়।
                </Text>
              </View>
            </View>

            {historyPlans.length === 0 ? (
              <EmptyState
                title="রোজার ইতিহাস এখনো খালি"
                description="কোনো পরিকল্পিত রোজা সম্পন্ন বা বাদ হিসেবে চিহ্নিত করলে ব্যক্তিগত রেকর্ড এখানে দেখাবে।"
              />
            ) : (
              <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {historyPlans.map((plan, idx) => {
                  const rule = ruleMap.get(plan.fastingRuleId);
                  return (
                    <Pressable
                      key={plan.id}
                      onPress={() => router.push(`/fasting/plan/${plan.id}`)}
                      style={[
                        styles.eventRow,
                        {
                          borderBottomColor: theme.border,
                          borderBottomWidth: idx < historyPlans.length - 1 ? 1 : 0,
                        },
                      ]}
                    >
                      <Text style={[styles.eventTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                        {rule?.titleBn ?? 'নফল রোজা'}
                      </Text>
                      <Text
                        style={[
                          styles.eventSub,
                          {
                            color: plan.status === 'completed' ? theme.success : theme.textSecondary,
                            fontFamily: FONT_FAMILIES.bengaliMedium,
                          },
                        ]}
                      >
                        {formatBengaliDate(plan.targetDate)} •{' '}
                        {plan.status === 'completed' ? 'সম্পন্ন হয়েছে' : 'বাদ দেওয়া হয়েছে'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  brandHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    minHeight: 56,
    borderBottomWidth: 1,
    justifyContent: 'center',
  },
  topHeader: { paddingHorizontal: SPACING.md, borderBottomWidth: 1 },
  title: { fontSize: 20, lineHeight: 28 },
  tabBar: { flexDirection: 'row' },
  segBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  segText: { fontSize: 13, lineHeight: 19 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  filterRow: { gap: SPACING.sm },
  filterChip: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADII.full,
    borderWidth: 1,
    justifyContent: 'center',
  },
  filterText: { fontSize: 13, lineHeight: 18 },
  listPanel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  fastRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fastBodyWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  fastIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fastBody: { flex: 1, gap: 2 },
  fastTitle: { fontSize: 15, lineHeight: 22 },
  fastMeta: { fontSize: 13, lineHeight: 18 },
  planBtn: {
    width: 42,
    height: 42,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCard: { padding: SPACING.lg, gap: SPACING.sm },
  planTop: { flexDirection: 'row', justifyContent: 'space-between' },
  planActionsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  statusActionBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 6,
    borderWidth: 1,
    borderRadius: RADII.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statusActionText: { fontSize: 12, lineHeight: 19 },
  calendarSummary: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 6 },
  calHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  calTitle: { fontSize: 16, lineHeight: 25 },
  calMain: { fontSize: 19, lineHeight: 30, marginTop: 2 },
  calMeta: { fontSize: 13, lineHeight: 21 },
  confirmBtn: {
    marginTop: 8,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  confirmBtnText: { fontSize: 12, lineHeight: 19, textAlign: 'center' },
  sectionHeading: { fontSize: 15, lineHeight: 24, marginTop: 4 },
  eventRow: { padding: SPACING.lg, gap: 3 },
  eventTitle: { fontSize: 15, lineHeight: 24 },
  eventSub: { fontSize: 12, lineHeight: 20 },
  historyBanner: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  historyTextCol: { flex: 1, gap: 2 },
  historyTitle: { fontSize: 16, lineHeight: 25 },
  historySub: { fontSize: 12, lineHeight: 20 },
});

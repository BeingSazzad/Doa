import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  Heart,
  Settings,
  Sparkles,
} from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import {
  getPersonalizedDuas,
  getVisibleDuas,
  getVisibleFastingRules,
} from '../../src/repositories/AmalRepository';
import { generateUpcomingFastingOccurrences } from '../../src/services/FastingCalendarService';
import { calculatePrayerTimesForLocation, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import {
  diffDaysIso,
  formatBengaliDate,
  formatCountdownBn,
  getBengaliWeekday,
  toBengaliDigits,
  toIsoDateLocal,
} from '../../src/utils/bengali';
import { getBangladeshHijriDate } from '../../src/utils/hijri';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const calendarNotice = useAppStore((s) => s.calendarUpdateNoticeBn);
  const dismissCalendarNotice = useAppStore((s) => s.dismissCalendarNotice);
  const incrementAmal = useAppStore((s) => s.incrementAmalCompletion);
  const undoAmal = useAppStore((s) => s.undoAmalCompletion);

  const todayIso = toIsoDateLocal(new Date());

  const derived = useMemo(() => {
    if (!snapshot) return null;
    const prefs = snapshot.userPreferences;
    const bdHijri = getBangladeshHijriDate(todayIso, snapshot.calendarOverrides, prefs.country);
    const prayer = calculatePrayerTimesForLocation(prefs);

    const visibleRules = getVisibleFastingRules(snapshot, contentMode);
    const ruleMap = new Map(visibleRules.map((r) => [r.id, r]));
    const upcomingFasts = generateUpcomingFastingOccurrences(
      visibleRules,
      snapshot.calendarOverrides,
      todayIso,
      60,
      prefs.country,
      prefs.timezone
    );

    const savedPlans = snapshot.userFastingPlans
      .filter((p) => p.status !== 'completed' && p.status !== 'skipped' && p.status !== 'cancelled')
      .filter((p) => p.targetDate >= todayIso)
      .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

    const nextSavedPlan = savedPlans[0] ?? null;
    const nextSavedRule = nextSavedPlan ? ruleMap.get(nextSavedPlan.fastingRuleId) ?? null : null;
    const nextFastFallback = !nextSavedPlan ? upcomingFasts[0] ?? null : null;

    // Exclude the fast already highlighted in "My Next Fast" from the upcoming preview list
    const excludedDate = nextSavedPlan?.targetDate ?? nextFastFallback?.occurrence.localGregorianDate;
    const excludedRuleId = nextSavedPlan?.fastingRuleId ?? nextFastFallback?.rule.id;
    const upcomingPreview = upcomingFasts
      .filter(
        (item) =>
          !(
            item.occurrence.localGregorianDate === excludedDate &&
            item.rule.id === excludedRuleId
          )
      )
      .slice(0, 3);

    const visibleDuas = getVisibleDuas(snapshot, contentMode);
    const duaMap = new Map(visibleDuas.map((d) => [d.id, d]));

    const sortedFavorites = [...snapshot.favorites].sort((a, b) => {
      if (a.isPinnedToHome !== b.isPinnedToHome) return a.isPinnedToHome ? -1 : 1;
      return a.sortOrder - b.sortOrder;
    });
    const favoriteDuas = sortedFavorites
      .map((f) => ({ fav: f, dua: duaMap.get(f.duaId) }))
      .filter((x): x is { fav: (typeof sortedFavorites)[number]; dua: NonNullable<typeof x.dua> } =>
        Boolean(x.dua)
      );

    const favoriteIdSet = new Set(snapshot.favorites.map((f) => f.duaId));
    const recommendedDuas = getPersonalizedDuas(snapshot, contentMode)
      .filter((d) => !favoriteIdSet.has(d.id))
      .slice(0, 4);

    const activeRoutines = snapshot.dailyRoutines.filter((r) => r.isActive).slice(0, 4);
    const completionMap = new Map(
      snapshot.amalCompletions
        .filter((c) => c.completionDate === todayIso)
        .map((c) => [c.routineId, c])
    );

    const sections = [...prefs.homeSectionPreferences]
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order);

    return {
      prefs,
      bdHijri,
      prayer,
      nextSavedPlan,
      nextSavedRule,
      nextFastFallback,
      upcomingPreview,
      favoriteDuas,
      recommendedDuas,
      activeRoutines,
      completionMap,
      sections,
    };
  }, [snapshot, contentMode, todayIso]);

  if (!derived) return null;

  const {
    prefs,
    bdHijri,
    prayer,
    nextSavedPlan,
    nextSavedRule,
    nextFastFallback,
    upcomingPreview,
    favoriteDuas,
    recommendedDuas,
    activeRoutines,
    completionMap,
    sections,
  } = derived;

  const renderSection = (key: (typeof sections)[number]['key']) => {
    switch (key) {
      case 'next_fast': {
        if (nextSavedPlan && nextSavedRule) {
          const daysLeft = diffDaysIso(todayIso, nextSavedPlan.targetDate);
          const hijriForDate = getBangladeshHijriDate(
            nextSavedPlan.targetDate,
            snapshot?.calendarOverrides ?? [],
            prefs.country
          );
          const scheduledCount =
            snapshot?.notifications.filter(
              (n) => n.referenceId === nextSavedPlan.id && n.status === 'scheduled'
            ).length ?? 0;

          return (
            <View key={key} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  আমার পরবর্তী রোজা
                </Text>
                <Pressable onPress={() => router.push('/(tabs)/fasting?tab=plan')}>
                  <Text style={[styles.sectionAction, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                    পরিকল্পনা দেখুন
                  </Text>
                </Pressable>
              </View>
              <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.fastTopRow}>
                  <View style={styles.fastMetaCol}>
                    <Text style={[styles.fastName, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {nextSavedRule.titleBn}
                    </Text>
                    <Text style={[styles.fastSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {hijriForDate.formattedBn} ({hijriForDate.dateStatus === 'confirmed' ? 'নিশ্চিত' : 'আনুমানিক'})
                    </Text>
                    <Text style={[styles.fastSub, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      {formatBengaliDate(nextSavedPlan.targetDate)} • {getBengaliWeekday(nextSavedPlan.targetDate)}
                    </Text>
                  </View>
                  <View style={[styles.countdownBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.countdownText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {formatCountdownBn(daysLeft)}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.reminderLine, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  রিমাইন্ডার:{' '}
                  {scheduledCount > 0
                    ? `${toBengaliDigits(scheduledCount)}টি সক্রিয় রিমাইন্ডার`
                    : 'অবস্থা দেখতে পরিকল্পনা খুলুন'}
                </Text>
                <View style={styles.fastBtnRow}>
                  <Pressable
                    onPress={() => router.push(`/fasting/${nextSavedRule.id}`)}
                    style={[styles.outlineBtn, { borderColor: theme.border }]}
                  >
                    <Text style={[styles.outlineBtnText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      বিস্তারিত
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push(`/fasting/plan/${nextSavedPlan.id}`)}
                    style={[styles.solidBtn, { backgroundColor: theme.primary }]}
                  >
                    <Text style={[styles.solidBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      পরিকল্পনা সম্পাদনা
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }

        if (nextFastFallback) {
          return (
            <View key={key} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  নিকটতম নফল রোজা
                </Text>
              </View>
              <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.fastTopRow}>
                  <View style={styles.fastMetaCol}>
                    <Text style={[styles.fastName, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {nextFastFallback.rule.titleBn}
                    </Text>
                    <Text style={[styles.fastSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {nextFastFallback.occurrence.hijriDateLabel} • {formatBengaliDate(nextFastFallback.occurrence.localGregorianDate)} ({getBengaliWeekday(nextFastFallback.occurrence.localGregorianDate)})
                    </Text>
                  </View>
                  <View style={[styles.countdownBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.countdownText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {formatCountdownBn(nextFastFallback.daysRemaining)}
                    </Text>
                  </View>
                </View>
                <View style={styles.fastBtnRow}>
                  <Pressable
                    onPress={() => router.push(`/fasting/${nextFastFallback.rule.id}`)}
                    style={[styles.outlineBtn, { borderColor: theme.border }]}
                  >
                    <Text style={[styles.outlineBtnText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      বিস্তারিত দেখুন
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: '/fasting/plan/add',
                        params: {
                          ruleId: nextFastFallback.rule.id,
                          date: nextFastFallback.occurrence.localGregorianDate,
                          occurrenceId: nextFastFallback.occurrence.id,
                        },
                      })
                    }
                    style={[styles.solidBtn, { backgroundColor: theme.primary }]}
                  >
                    <Text style={[styles.solidBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      পরিকল্পনায় যোগ করুন
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }
        return null;
      }

      case 'quick_access':
        return (
          <View key={key} style={styles.quickGrid}>
            <QuickTile
              icon={<BookOpen size={18} color={theme.primary} />}
              label="সব দোয়া"
              onPress={() => router.push('/(tabs)/duas')}
            />
            <QuickTile
              icon={<Calendar size={18} color={theme.primary} />}
              label="নফল রোজা"
              onPress={() => router.push('/(tabs)/fasting')}
            />
            <QuickTile
              icon={<Sparkles size={18} color={theme.primary} />}
              label="তাসবিহ"
              onPress={() => router.push('/tasbih')}
            />
            <QuickTile
              icon={<Compass size={18} color={theme.primary} />}
              label="দৈনিক আমল"
              onPress={() => router.push('/(tabs)/amal')}
            />
          </View>
        );

      case 'favorite_duas':
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আমার প্রিয় দোয়া
              </Text>
              <Pressable onPress={() => router.push('/favorites')}>
                <Text style={[styles.sectionAction, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  সব প্রিয় ({toBengaliDigits(favoriteDuas.length)})
                </Text>
              </Pressable>
            </View>

            {favoriteDuas.length === 0 ? (
              <Pressable
                onPress={() => router.push('/(tabs)/duas')}
                style={[styles.emptyCompact, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <Heart size={18} color={theme.textSecondary} />
                <Text style={[styles.emptyCompactText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  এখনো কোনো দোয়া প্রিয়তে রাখা হয়নি। দোয়া লাইব্রেরি থেকে প্রিয়তে যোগ করলে এখানে দ্রুত পাবেন।
                </Text>
              </Pressable>
            ) : (
              <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {favoriteDuas.slice(0, 4).map(({ dua }, idx) => (
                  <DuaListItem
                    key={dua.id}
                    dua={dua}
                    onPress={() => router.push(`/duas/${dua.id}`)}
                    showDivider={idx < Math.min(favoriteDuas.length, 4) - 1}
                  />
                ))}
              </View>
            )}
          </View>
        );

      case 'for_you':
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আপনার জন্য
              </Text>
              <Pressable onPress={() => router.push('/settings/personalization')}>
                <Text style={[styles.sectionAction, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  আগ্রহ পরিবর্তন
                </Text>
              </Pressable>
            </View>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {recommendedDuas.map((dua, idx) => (
                <DuaListItem
                  key={dua.id}
                  dua={dua}
                  onPress={() => router.push(`/duas/${dua.id}`)}
                  showDivider={idx < recommendedDuas.length - 1}
                />
              ))}
            </View>
          </View>
        );

      case 'upcoming_fasts':
        if (upcomingPreview.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আসন্ন নফল রোজা
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/fasting')}>
                <Text style={[styles.sectionAction, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  সব দেখুন
                </Text>
              </Pressable>
            </View>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {upcomingPreview.map((item, idx) => (
                <Pressable
                  key={item.occurrence.id}
                  onPress={() => router.push(`/fasting/${item.rule.id}`)}
                  style={[
                    styles.upcomingRow,
                    {
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < upcomingPreview.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View style={styles.upcomingText}>
                    <Text style={[styles.upcomingTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      {item.rule.titleBn}
                    </Text>
                    <Text style={[styles.upcomingSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {item.occurrence.hijriDateLabel} • {formatBengaliDate(item.occurrence.localGregorianDate)}
                    </Text>
                  </View>
                  <Text style={[styles.upcomingDays, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {formatCountdownBn(item.daysRemaining)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        );

      case 'todays_amal':
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আজকের আমল
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/amal')}>
                <Text style={[styles.sectionAction, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  পরিচালনা করুন
                </Text>
              </Pressable>
            </View>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {activeRoutines.map((routine, idx) => {
                const comp = completionMap.get(routine.id);
                const count = comp?.currentCount ?? 0;
                const done = comp?.isCompleted ?? false;
                return (
                  <Pressable
                    key={routine.id}
                    onPress={() =>
                      done ? void undoAmal(routine.id, todayIso) : void incrementAmal(routine.id, todayIso)
                    }
                    style={[
                      styles.amalRow,
                      {
                        borderBottomColor: theme.border,
                        borderBottomWidth: idx < activeRoutines.length - 1 ? 1 : 0,
                      },
                    ]}
                  >
                    {done ? (
                      <CheckCircle2 size={20} color={theme.success} />
                    ) : (
                      <Circle size={20} color={theme.textSecondary} />
                    )}
                    <View style={styles.amalText}>
                      <Text
                        style={[
                          styles.amalTitle,
                          {
                            color: done ? theme.textSecondary : theme.textPrimary,
                            fontFamily: FONT_FAMILIES.bengaliMedium,
                          },
                        ]}
                      >
                        {routine.titleBn}
                      </Text>
                      <Text style={[styles.amalSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                        {toBengaliDigits(count)} / {toBengaliDigits(routine.targetCount)} •{' '}
                        {routine.isSunnahPrescribed ? 'সুন্নাহ প্রমাণিত' : 'ব্যক্তিগত লক্ষ্য'}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
    }
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scroll}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.greeting, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আসসালামু আলাইকুম
          </Text>
          <Text style={[styles.dateText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            {formatBengaliDate(todayIso)} • {getBengaliWeekday(todayIso)}
          </Text>
          <Text style={[styles.hijriText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {bdHijri.formattedBn} ({bdHijri.dateStatus === 'confirmed' ? 'স্থানীয়ভাবে নিশ্চিত' : 'আনুমানিক — চাঁদ দেখার সাপেক্ষে'})
          </Text>
        </View>

        <View style={styles.headerIcons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="নোটিফিকেশন ও রিমাইন্ডার"
            onPress={() => router.push('/reminders')}
            style={styles.iconBtn}
          >
            <Bell size={20} color={theme.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="সেটিংস"
            onPress={() => router.push('/(tabs)/more')}
            style={styles.iconBtn}
          >
            <Settings size={20} color={theme.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Prayer Strip */}
      <Pressable
        onPress={() => router.push('/tools/prayer-times')}
        style={[styles.prayerStrip, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <View style={styles.prayerLeft}>
          <Text style={[styles.prayerLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            পরবর্তী ওয়াক্ত ({prefs.city === 'Dhaka' ? 'ঢাকা' : prefs.city})
          </Text>
          <Text style={[styles.prayerVal, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            {prayer.nextPrayerNameBn} — {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)}
          </Text>
        </View>
        <Text style={[styles.prayerCountdown, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
          {prayer.countdownLabelBn}
        </Text>
      </Pressable>

      {calendarNotice ? (
        <NoticeBanner variant="info" message={calendarNotice} onDismiss={dismissCalendarNotice} />
      ) : null}

      <NoticeBanner
        variant="warning"
        message="উৎস যাচাইকৃত ডেমো ডেটাসেট (আলেম পর্যালোচনা মুলতবি)। প্রতিটি দোয়ার নিচে মূল কুরআন-হাদীসের লিংক রয়েছে।"
        actionLabel="নীতিমালা দেখুন"
        onAction={() => router.push('/settings/about')}
      />

      {sections.map((s) => renderSection(s.key))}
    </ScrollView>
  );
}

function QuickTile({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickTile,
        {
          backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
          borderColor: theme.border,
        },
      ]}
      accessibilityRole="button"
    >
      {icon}
      <Text style={[styles.quickLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.lg, paddingBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  headerTextCol: { flex: 1, gap: 2 },
  greeting: { fontSize: 21, lineHeight: 32 },
  dateText: { fontSize: 14, lineHeight: 22 },
  hijriText: { fontSize: 12, lineHeight: 20 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerStrip: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  prayerLeft: { flex: 1, gap: 2 },
  prayerLabel: { fontSize: 12, lineHeight: 19 },
  prayerVal: { fontSize: 14, lineHeight: 22 },
  prayerCountdown: { fontSize: 12, lineHeight: 19 },
  section: { gap: SPACING.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, lineHeight: 25 },
  sectionAction: { fontSize: 13, lineHeight: 20, paddingVertical: 4 },
  panel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  listPanel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  fastTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  fastMetaCol: { flex: 1, gap: 3 },
  fastName: { fontSize: 16, lineHeight: 25 },
  fastSub: { fontSize: 13, lineHeight: 21 },
  countdownBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.sm },
  countdownText: { fontSize: 12, lineHeight: 18 },
  reminderLine: { fontSize: 12, lineHeight: 20 },
  fastBtnRow: { flexDirection: 'row', gap: SPACING.sm },
  outlineBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  outlineBtnText: { fontSize: 13, lineHeight: 20 },
  solidBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  solidBtnText: { fontSize: 13, lineHeight: 20 },
  quickGrid: { flexDirection: 'row', gap: SPACING.sm },
  quickTile: {
    flex: 1,
    minHeight: 70,
    borderWidth: 1,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  quickLabel: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  emptyCompact: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyCompactText: { flex: 1, fontSize: 13, lineHeight: 21 },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 10,
  },
  upcomingText: { flex: 1, gap: 2 },
  upcomingTitle: { fontSize: 14, lineHeight: 22 },
  upcomingSub: { fontSize: 12, lineHeight: 19 },
  upcomingDays: { fontSize: 12, lineHeight: 19 },
  amalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    minHeight: 56,
  },
  amalText: { flex: 1, gap: 2 },
  amalTitle: { fontSize: 14, lineHeight: 22 },
  amalSub: { fontSize: 12, lineHeight: 19 },
});

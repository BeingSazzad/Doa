import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Heart,
  Moon,
  Sparkles,
} from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import {
  LanternBannerArtwork,
  MosqueHeroArtwork,
} from '../../src/components/MosqueHeroArtwork';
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
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const incrementAmal = useAppStore((s) => s.incrementAmalCompletion);
  const undoAmal = useAppStore((s) => s.undoAmalCompletion);

  const [nowTick, setNowTick] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const todayIso = toIsoDateLocal(nowTick);

  const derived = useMemo(() => {
    if (!snapshot) return null;
    const prefs = snapshot.userPreferences;
    const bdHijri = getBangladeshHijriDate(todayIso, snapshot.calendarOverrides, prefs.country);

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

    const recommendedDuas = getPersonalizedDuas(snapshot, contentMode).slice(0, 4);
    const dailySpotlightDua = visibleDuas[new Date().getDate() % Math.max(1, visibleDuas.length)] ?? visibleDuas[0];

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
      nextSavedPlan,
      nextSavedRule,
      nextFastFallback,
      upcomingPreview,
      favoriteDuas,
      recommendedDuas,
      dailySpotlightDua,
      activeRoutines,
      completionMap,
      sections,
    };
  }, [snapshot, contentMode, todayIso]);

  if (!derived) return null;

  const {
    prefs,
    bdHijri,
    nextSavedPlan,
    nextSavedRule,
    nextFastFallback,
    upcomingPreview,
    favoriteDuas,
    recommendedDuas,
    dailySpotlightDua,
    activeRoutines,
    completionMap,
    sections,
  } = derived;

  const prayer = calculatePrayerTimesForLocation(prefs, nowTick);

  const toggleReminderSwitch = (val: boolean) => {
    void updatePreferences({
      notificationPreferences: {
        ...prefs.notificationPreferences,
        amalEnabled: val,
      },
    });
  };

  const renderSection = (key: (typeof sections)[number]['key']) => {
    switch (key) {
      case 'quick_access':
        return (
          <View key={key} style={styles.quickGrid}>
            <QuickTile
              icon={<Clock size={22} color="#0E533A" />}
              label="নামাজ"
              onPress={() => router.push('/tools/prayer-times')}
            />
            <QuickTile
              icon={<Moon size={22} color="#0E533A" />}
              label="রোজা"
              onPress={() => router.push('/(tabs)/fasting')}
            />
            <QuickTile
              icon={<BookOpen size={22} color="#0E533A" />}
              label="দোয়া"
              onPress={() => router.push('/(tabs)/duas')}
            />
            <QuickTile
              icon={<Sparkles size={22} color="#0E533A" />}
              label="জিকির"
              onPress={() => router.push('/tasbih')}
            />
          </View>
        );

      case 'for_you':
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                জনপ্রিয় ও আপনার জন্য দোয়া
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/duas')} style={styles.seeAllBtn}>
                <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  সব দেখুন
                </Text>
                <ChevronRight size={15} color={theme.primary} />
              </Pressable>
            </View>
            <View style={styles.cardStack}>
              {recommendedDuas.map((dua, idx) => (
                <DuaListItem
                  key={dua.id}
                  dua={dua}
                  cardMode
                  badgeIndex={idx}
                  onPress={() => router.push(`/duas/${dua.id}`)}
                />
              ))}
            </View>
          </View>
        );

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
                <Pressable onPress={() => router.push('/(tabs)/fasting?tab=plan')} style={styles.seeAllBtn}>
                  <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    পরিকল্পনা
                  </Text>
                  <ChevronRight size={15} color={theme.primary} />
                </Pressable>
              </View>
              <View style={[styles.elevatedCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                    : 'রিমাইন্ডার দেখতে পরিকল্পনা খুলুন'}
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
                <Pressable onPress={() => router.push('/(tabs)/fasting')} style={styles.seeAllBtn}>
                  <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    সব দেখুন
                  </Text>
                  <ChevronRight size={15} color={theme.primary} />
                </Pressable>
              </View>
              <View style={[styles.elevatedCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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

      case 'favorite_duas':
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আমার প্রিয় দোয়া
              </Text>
              <Pressable onPress={() => router.push('/favorites')} style={styles.seeAllBtn}>
                <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  সব প্রিয় ({toBengaliDigits(favoriteDuas.length)})
                </Text>
                <ChevronRight size={15} color={theme.primary} />
              </Pressable>
            </View>

            {favoriteDuas.length === 0 ? (
              <Pressable
                onPress={() => router.push('/(tabs)/duas')}
                style={[styles.emptyCompact, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <Heart size={18} color={theme.textSecondary} />
                <Text style={[styles.emptyCompactText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  প্রিয় দোয়া এখনো যুক্ত হয়নি। দোয়া বিভাগ থেকে পছন্দের দোয়া সংরক্ষণ করুন।
                </Text>
              </Pressable>
            ) : (
              <View style={styles.cardStack}>
                {favoriteDuas.slice(0, 3).map(({ dua }, idx) => (
                  <DuaListItem
                    key={dua.id}
                    dua={dua}
                    cardMode
                    badgeIndex={idx + 4}
                    onPress={() => router.push(`/duas/${dua.id}`)}
                  />
                ))}
              </View>
            )}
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
              <Pressable onPress={() => router.push('/(tabs)/fasting')} style={styles.seeAllBtn}>
                <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  সব দেখুন
                </Text>
                <ChevronRight size={15} color={theme.primary} />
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
                  <View style={[styles.miniCircle, { backgroundColor: theme.surfaceSubtle }]}>
                    <Calendar size={16} color={theme.primary} />
                  </View>
                  <View style={styles.upcomingText}>
                    <Text style={[styles.upcomingTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      {item.rule.titleBn}
                    </Text>
                    <Text style={[styles.upcomingSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {item.occurrence.hijriDateLabel} • {formatBengaliDate(item.occurrence.localGregorianDate)}
                    </Text>
                  </View>
                  <Text style={[styles.upcomingDays, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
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
              <Pressable onPress={() => router.push('/(tabs)/amal')} style={styles.seeAllBtn}>
                <Text style={[styles.sectionAction, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  পরিচালনা
                </Text>
                <ChevronRight size={15} color={theme.primary} />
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
      {/* Atmospheric Mosque Sunset Hero */}
      <View style={styles.heroContainer}>
        <MosqueHeroArtwork />
        <View style={styles.heroTopBar}>
          <View style={styles.heroGreetingCol}>
            <Text style={[styles.heroGreeting, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
              আসসালামু আলাইকুম
            </Text>
            <Text style={[styles.heroSub, { fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              আজকের দিনটিও হোক আল্লাহর সন্তুষ্টির জন্য
            </Text>
            <View style={styles.heroDatePill}>
              <Text style={[styles.heroDateText, { fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                {bdHijri.formattedBn} • {formatBengaliDate(todayIso)}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="নোটিফিকেশন ও রিমাইন্ডার"
            onPress={() => router.push('/reminders')}
            style={styles.heroBellBtn}
          >
            <Bell size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {/* Overlapping Floating White Prayer Card */}
      <View style={styles.bodyPad}>
        <View style={[styles.prayerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Pressable
            onPress={() => router.push('/tools/prayer-times')}
            style={({ pressed }) => [styles.prayerMainRow, { opacity: pressed ? 0.8 : 1 }]}
          >
            <View style={[styles.prayerIconBox, { backgroundColor: theme.surfaceSubtle }]}>
              <Moon size={22} color="#0E533A" />
            </View>
            <View style={styles.prayerInfoCol}>
              <Text style={[styles.prayerSmallLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                এখনকার নামাজ ({prayer.currentPrayerNameBn}) • {prefs.city === 'Dhaka' ? 'ঢাকা' : prefs.city}
              </Text>
              <Text style={[styles.prayerBigTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {prayer.nextPrayerNameBn} এর সময় আসছে
              </Text>
              <Text style={[styles.prayerCountdown, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {prayer.countdownDigitalBn}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.hairline, { backgroundColor: theme.border }]} />

          <Pressable onPress={() => router.push('/tools/prayer-times')} style={styles.prayerNextRow}>
            <Text style={[styles.prayerNextText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              পরবর্তী: {prayer.nextPrayerNameBn} — {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)}
            </Text>
          </Pressable>

          <View style={[styles.hairline, { backgroundColor: theme.border }]} />

          <View style={styles.prayerToggleRow}>
            <View style={styles.prayerToggleLeft}>
              <Bell size={16} color={theme.primary} />
              <Text style={[styles.prayerToggleText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                দৈনিক আমলের রিমাইন্ডার সক্রিয় রাখুন
              </Text>
            </View>
            <Switch
              value={prefs.notificationPreferences.amalEnabled}
              onValueChange={toggleReminderSwitch}
              trackColor={{ false: theme.disabled, true: '#0E533A' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {calendarNotice ? (
          <NoticeBanner variant="info" message={calendarNotice} onDismiss={dismissCalendarNotice} />
        ) : null}

        {sections.map((s) => renderSection(s.key))}

        {/* Featured Today's Dua Banner (with glowing lantern + Quran SVG) */}
        {dailySpotlightDua ? (
          <Pressable
            onPress={() => router.push(`/duas/${dailySpotlightDua.id}`)}
            style={({ pressed }) => [styles.spotlightBanner, { opacity: pressed ? 0.92 : 1 }]}
          >
            <LanternBannerArtwork />
            <View style={styles.spotlightTextCol}>
              <Text style={[styles.spotlightTitle, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
                আজকের দোয়া
              </Text>
              <Text numberOfLines={2} style={[styles.spotlightSub, { fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                {dailySpotlightDua.titleBn}
              </Text>
            </View>
            <View style={styles.spotlightArrow}>
              <ChevronRight size={18} color="#FFFFFF" />
            </View>
          </Pressable>
        ) : null}

        {/* Honest Content Policy Notice */}
        <NoticeBanner
          variant="info"
          message="উৎস যাচাইকৃত ডেমো ডেটাসেট (আলেম পর্যালোচনা মুলতবি)। প্রতিটি দোয়ায় মূল কুরআন-হাদীস রেফারেন্স যুক্ত আছে।"
          actionLabel="নীতিমালা"
          onAction={() => router.push('/settings/about')}
        />
      </View>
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
      <View style={[styles.quickIconBg, { backgroundColor: theme.surfaceSubtle }]}>{icon}</View>
      <Text style={[styles.quickLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingBottom: 32 },
  heroContainer: {
    height: 184,
    position: 'relative',
    justifyContent: 'flex-start',
    paddingTop: 18,
    paddingHorizontal: SPACING.lg,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroGreetingCol: {
    flex: 1,
    gap: 2,
  },
  heroGreeting: {
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 33,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    lineHeight: 20,
  },
  heroDatePill: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(7, 49, 34, 0.56)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroDateText: {
    color: '#F6E8BA',
    fontSize: 11,
    lineHeight: 17,
  },
  heroBellBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyPad: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.lg,
    marginTop: -44,
  },
  prayerCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: SPACING.md,
    gap: 10,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  prayerMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  prayerIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerInfoCol: {
    flex: 1,
    gap: 1,
  },
  prayerSmallLabel: {
    fontSize: 11,
    lineHeight: 17,
  },
  prayerBigTitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  prayerCountdown: {
    fontSize: 14,
    lineHeight: 22,
  },
  hairline: {
    height: 1,
  },
  prayerNextRow: {
    paddingVertical: 2,
  },
  prayerNextText: {
    fontSize: 13,
    lineHeight: 20,
  },
  prayerToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  prayerToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  prayerToggleText: {
    fontSize: 13,
    lineHeight: 20,
    flex: 1,
  },
  quickGrid: { flexDirection: 'row', gap: 10 },
  quickTile: {
    flex: 1,
    minHeight: 82,
    borderWidth: 1,
    borderRadius: RADII.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 4,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  quickIconBg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  section: { gap: SPACING.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, lineHeight: 26 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  sectionAction: { fontSize: 13, lineHeight: 20 },
  cardStack: { gap: 10 },
  elevatedCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  listPanel: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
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
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  outlineBtnText: { fontSize: 13, lineHeight: 20 },
  solidBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  solidBtnText: { fontSize: 13, lineHeight: 20 },
  emptyCompact: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyCompactText: { flex: 1, fontSize: 13, lineHeight: 21 },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: 12,
  },
  miniCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingText: { flex: 1, gap: 2 },
  upcomingTitle: { fontSize: 14, lineHeight: 22 },
  upcomingSub: { fontSize: 12, lineHeight: 19 },
  upcomingDays: { fontSize: 12, lineHeight: 19 },
  amalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    minHeight: 56,
  },
  amalText: { flex: 1, gap: 2 },
  amalTitle: { fontSize: 14, lineHeight: 22 },
  amalSub: { fontSize: 12, lineHeight: 19 },
  spotlightBanner: {
    backgroundColor: '#0E533A',
    borderRadius: RADII.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    shadowColor: '#073122',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 3,
  },
  spotlightTextCol: { flex: 1, gap: 2 },
  spotlightTitle: { color: '#FFFFFF', fontSize: 17, lineHeight: 26 },
  spotlightSub: { color: 'rgba(255,255,255,0.84)', fontSize: 12, lineHeight: 19 },
  spotlightArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

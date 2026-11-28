import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Search,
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
  toIsoDateInTimeZone,
} from '../../src/utils/bengali';
import { getBangladeshHijriDate } from '../../src/utils/hijri';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const calendarNotice = useAppStore((s) => s.calendarUpdateNoticeBn);
  const dismissCalendarNotice = useAppStore((s) => s.dismissCalendarNotice);

  const [nowTick, setNowTick] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const todayIso = toIsoDateInTimeZone(nowTick, snapshot?.userPreferences.timezone);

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

    return {
      prefs,
      bdHijri,
      nextSavedPlan,
      nextSavedRule,
      nextFastFallback,
      favoriteDuas,
      recommendedDuas,
    };
  }, [snapshot, contentMode, todayIso]);

  if (!derived) return null;

  const {
    prefs,
    bdHijri,
    nextSavedPlan,
    nextSavedRule,
    nextFastFallback,
    favoriteDuas,
    recommendedDuas,
  } = derived;

  const prayer = calculatePrayerTimesForLocation(prefs, nowTick);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scroll}
    >
      {/* Compact Editorial Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.greeting, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আসসালামু আলাইকুম
          </Text>
          <Text style={[styles.dateLine, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {bdHijri.formattedBn} • {formatBengaliDate(todayIso)} ({prefs.city === 'Dhaka' ? 'ঢাকা' : prefs.city})
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="রিমাইন্ডার ও নোটিফিকেশন"
          onPress={() => router.push('/reminders')}
          style={[styles.iconBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Bell size={19} color={theme.primary} />
        </Pressable>
      </View>

      {/* One Dominant Visual Element: Prayer Information Widget */}
      <Pressable
        onPress={() => router.push('/tools/prayer-times')}
        style={({ pressed }) => [
          styles.prayerWidget,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View style={styles.prayerTopRow}>
          <View style={styles.prayerCol}>
            <Text style={[styles.prayerEyebrow, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              এখনকার ওয়াক্ত
            </Text>
            <Text style={[styles.prayerMainTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {prayer.currentPrayerNameBn}
            </Text>
            <Text style={[styles.prayerWindowText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              {prayer.windowEndRemainingBn}
            </Text>
          </View>
          <View style={[styles.timerPill, { backgroundColor: theme.surfaceSubtle }]}>
            <Text style={[styles.timerText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {prayer.countdownDigitalBn}
            </Text>
          </View>
        </View>

        <View style={[styles.hairline, { backgroundColor: theme.border }]} />

        <View style={styles.prayerBottomRow}>
          <Text style={[styles.nextPrayerText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            পরবর্তী নামাজ শুরু: {prayer.nextPrayerNameBn} — {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)}
          </Text>
          <ChevronRight size={16} color={theme.textMuted} />
        </View>
      </Pressable>

      {/* Global Dua Search Trigger */}
      <Pressable
        onPress={() => router.push('/duas/search')}
        accessibilityRole="search"
        style={({ pressed }) => [
          styles.searchBar,
          {
            backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Search size={18} color={theme.textSecondary} />
        <Text numberOfLines={1} style={[styles.searchPlaceholder, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          দোয়া বা পরিস্থিতি খুঁজুন...
        </Text>
      </Pressable>

      {/* Maximum 4 Useful Shortcuts (No tab duplication) */}
      <View style={styles.quickGrid}>
        <QuickTile
          icon={<Clock size={19} color={theme.primary} />}
          label="নামাজ"
          onPress={() => router.push('/tools/prayer-times')}
        />
        <QuickTile
          icon={<Compass size={19} color={theme.primary} />}
          label="কিবলা"
          onPress={() => router.push('/tools/qibla')}
        />
        <QuickTile
          icon={<Sparkles size={19} color={theme.primary} />}
          label="তাসবিহ"
          onPress={() => router.push('/tasbih')}
        />
        <QuickTile
          icon={<Heart size={19} color={theme.primary} />}
          label="প্রিয় দোয়া"
          onPress={() => router.push('/favorites')}
        />
      </View>

      {calendarNotice ? (
        <NoticeBanner variant="info" message={calendarNotice} onDismiss={dismissCalendarNotice} />
      ) : null}

      {/* Favorite Duas Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            প্রিয় দোয়া
          </Text>
          <Pressable onPress={() => router.push('/favorites')} style={styles.seeAllBtn}>
            <Text style={[styles.seeAllText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              সব দেখুন
            </Text>
            <ChevronRight size={15} color={theme.primary} />
          </Pressable>
        </View>
        {favoriteDuas.length === 0 ? (
          <Pressable
            onPress={() => router.push('/(tabs)/duas')}
            style={[styles.compactEmptyRow, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Text style={[styles.compactEmptyText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              প্রিয় দোয়া এখনো যোগ করা হয়নি — দোয়া লাইব্রেরি থেকে সংরক্ষণ করুন।
            </Text>
            <ChevronRight size={16} color={theme.textMuted} />
          </Pressable>
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {favoriteDuas.slice(0, 3).map(({ dua }, idx) => (
              <DuaListItem
                key={dua.id}
                dua={dua}
                onPress={() => router.push(`/duas/${dua.id}`)}
                showDivider={idx < Math.min(favoriteDuas.length, 3) - 1}
              />
            ))}
          </View>
        )}
      </View>

      {/* Next Planned Fast OR Next Upcoming Fast Opportunity */}
      {(nextSavedPlan && nextSavedRule) || nextFastFallback ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {nextSavedPlan ? 'আমার পরবর্তী রোজা' : 'আসন্ন নফল রোজা'}
            </Text>
            <Pressable onPress={() => router.push('/(tabs)/fasting')} style={styles.seeAllBtn}>
              <Text style={[styles.seeAllText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                ক্যালেন্ডার
              </Text>
              <ChevronRight size={15} color={theme.primary} />
            </Pressable>
          </View>

          {nextSavedPlan && nextSavedRule ? (
            <Pressable
              onPress={() => router.push(`/fasting/plan/${nextSavedPlan.id}`)}
              style={[styles.fastRowCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.fastMetaCol}>
                <Text style={[styles.fastTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {nextSavedRule.titleBn}
                </Text>
                <Text style={[styles.fastSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {formatBengaliDate(nextSavedPlan.targetDate)} • {getBengaliWeekday(nextSavedPlan.targetDate)}
                </Text>
              </View>
              <View style={[styles.badgePill, { backgroundColor: theme.surfaceSubtle }]}>
                <Text style={[styles.badgePillText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  {formatCountdownBn(diffDaysIso(todayIso, nextSavedPlan.targetDate))}
                </Text>
              </View>
            </Pressable>
          ) : nextFastFallback ? (
            <Pressable
              onPress={() => router.push(`/fasting/${nextFastFallback.rule.id}`)}
              style={[styles.fastRowCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.fastMetaCol}>
                <Text style={[styles.fastTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {nextFastFallback.rule.titleBn}
                </Text>
                <Text style={[styles.fastSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {nextFastFallback.occurrence.hijriDateLabel} • {formatBengaliDate(nextFastFallback.occurrence.localGregorianDate)}
                </Text>
              </View>
              <View style={[styles.badgePill, { backgroundColor: theme.surfaceSubtle }]}>
                <Text style={[styles.badgePillText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  {formatCountdownBn(nextFastFallback.daysRemaining)}
                </Text>
              </View>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Personalized Recommendations */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আপনার জন্য নির্বাচিত দোয়া
          </Text>
          <Pressable onPress={() => router.push('/settings/personalization')} style={styles.seeAllBtn}>
            <Text style={[styles.seeAllText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              আগ্রহ
            </Text>
            <ChevronRight size={15} color={theme.primary} />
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
  root: { flex: 1, overflow: 'hidden' },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: 32, gap: SPACING.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerTextCol: { flex: 1, gap: 2 },
  greeting: { fontSize: 22, lineHeight: 30 },
  dateLine: { fontSize: 13, lineHeight: 20 },
  iconBtn: {
    width: MIN_TOUCH_TARGET - 4,
    height: MIN_TOUCH_TARGET - 4,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerWidget: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  prayerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  prayerCol: { flex: 1, gap: 2 },
  prayerEyebrow: { fontSize: 12, lineHeight: 18 },
  prayerMainTitle: { fontSize: 20, lineHeight: 28 },
  prayerWindowText: { fontSize: 13, lineHeight: 20, marginTop: 2 },
  timerPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  timerText: { fontSize: 13, lineHeight: 20 },
  hairline: { height: 1 },
  prayerBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nextPrayerText: { fontSize: 13, lineHeight: 20, flex: 1 },
  searchBar: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 21, flex: 1 },
  quickGrid: { flexDirection: 'row', gap: 10 },
  quickTile: {
    flex: 1,
    minHeight: 74,
    borderWidth: 1,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  quickIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  section: { gap: SPACING.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, lineHeight: 25 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  seeAllText: { fontSize: 13, lineHeight: 20 },
  compactEmptyRow: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  compactEmptyText: { fontSize: 13, lineHeight: 20, flex: 1 },
  listPanel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  fastRowCard: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fastMetaCol: { flex: 1, gap: 2 },
  fastTitle: { fontSize: 15, lineHeight: 22 },
  fastSub: { fontSize: 12, lineHeight: 19 },
  badgePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.sm },
  badgePillText: { fontSize: 12, lineHeight: 18 },
});

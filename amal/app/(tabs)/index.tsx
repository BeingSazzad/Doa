import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import { FadeSlideIn, PressableScale } from '../../src/components/motion';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { getCityDisplayBn } from '../../src/content/locations';
import { SCALE } from '../../src/theme/motion';
import {
  getContextualDeedsForTime,
  getPersonalizedDuas,
  getVisibleDuas,
  getVisibleFastingRules,
} from '../../src/repositories/AmalRepository';
import { generateUpcomingFastingOccurrences } from '../../src/services/FastingCalendarService';
import {
  calculatePrayerTimesForLocation,
  formatCompactTimeBn,
  formatTimeBn,
  formatTimePeriodBn,
} from '../../src/services/PrayerTimeService';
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
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setNowTick(new Date());
    setTimeout(() => setRefreshing(false), 300);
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

    const seasonalFastCandidates = upcomingFasts.filter(
      (item) =>
        item.daysRemaining <= 30 &&
        item.rule.ruleType !== 'weekly_recurring' &&
        item.rule.ruleType !== 'monthly_recurring' &&
        item.rule.ruleType !== 'alternate_day'
    );
    const nextSavedPlan = savedPlans[0] ?? null;
    const nextSavedRule = nextSavedPlan ? ruleMap.get(nextSavedPlan.fastingRuleId) ?? null : null;
    const nextFastFallback = !nextSavedPlan ? seasonalFastCandidates[0] ?? null : null;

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
  const contextualHighlight = snapshot ? getContextualDeedsForTime(snapshot, contentMode, nowTick) : null;
  const fiveSlots = [
    { name: 'ফজর', time: prayer.fajr },
    { name: 'যোহর', time: prayer.dhuhr },
    { name: 'আসর', time: prayer.asr },
    { name: 'মাগরিব', time: prayer.maghrib },
    { name: 'ইশা', time: prayer.isha },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.outerScroll}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }
    >
      {/* Top Emerald Mosque Hero (Home Only — backdrop stays dark emerald in both light & dark themes, so hero ink stays crisp white) */}
      <View style={[styles.heroBand, { backgroundColor: '#0D3B2B' }]}>
        <Image
          source={require('../../assets/images/home-hero-bg.jpg')}
          resizeMode="cover"
          style={styles.heroBgImage}
        />
        <View pointerEvents="none" style={styles.heroScrim} />
        <View style={styles.headerRow}>
          <View style={styles.headerTextCol}>
            <View style={styles.titleDistrictRow}>
              <Pressable
                onPress={() => router.push('/settings/personalization')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 2,
                  backgroundColor: 'transparent',
                  borderWidth: 0,
                }}
                accessibilityRole="button"
                accessibilityLabel="জেলা পরিবর্তন করুন"
              >
                <MapPin size={15} color="#FFFFFF" />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.districtPillText,
                    { color: '#FFFFFF', fontFamily: FONT_FAMILIES.bengaliBold, fontSize: 16 },
                  ]}
                >
                  {getCityDisplayBn(prefs.city)}
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.dateLine, { color: '#FFFFFF', opacity: 0.94, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              আসসালামু আলাইকুম
            </Text>
            <Text style={[styles.dateSubLine, { color: '#FFFFFF', opacity: 0.85, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {bdHijri.formattedBn} • {formatBengaliDate(todayIso)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="রিমাইন্ডার ও নোটিফিকেশন"
            onPress={() => router.push('/reminders')}
            style={styles.iconBtn}
          >
            <Bell size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.heroDivider} />

        <Pressable
          onPress={() => router.push('/tools/prayer-times')}
          accessibilityRole="button"
          accessibilityLabel="নামাজের বিস্তারিত সময়সূচি দেখুন"
          style={({ pressed }) => [styles.heroPrayerRow, { opacity: pressed ? 0.88 : 1 }]}
        >
          <View style={styles.prayerCol}>
            <Text style={[styles.prayerEyebrow, { color: '#FFFFFF', opacity: 0.88, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              {prayer.isForbiddenNow ? 'নিষিদ্ধ / মাকরূহ সময়' : 'এখনকার ওয়াক্ত'}
            </Text>
            <Text style={[styles.prayerMainTitle, { color: '#FFFFFF', fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {prayer.currentPrayerNameBn}
            </Text>
            <Text style={[styles.prayerWindowText, { color: '#FFFFFF', opacity: 0.94, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {prayer.isForbiddenNow && prayer.forbiddenNoticeBn
                ? prayer.forbiddenNoticeBn
                : `শেষ হবে ${formatTimeBn(prayer.currentWindowEndTime, prefs.timezone)}`}
            </Text>
          </View>
          <View style={styles.heroRightCol}>
            <Text style={[styles.timerText, { color: '#FFFFFF', fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {prayer.countdownDigitalBn}
            </Text>
            <Text style={[styles.nextPrayerMini, { color: '#FFFFFF', opacity: 0.92, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              পরবর্তী: {prayer.nextPrayerNameBn} • {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Main Content Flow */}
      <View style={styles.bodyContent}>
        {/* Five Daily Prayers At-a-Glance Strip (12h Everyday Bengali) */}
        <FadeSlideIn delay={0}>
          <PressableScale
            scaleTo={SCALE.pressSubtle}
            onPress={() => router.push('/tools/prayer-times')}
            accessibilityRole="button"
            accessibilityLabel="পাঁচ ওয়াক্তের নামাজের সময়সূচি"
            style={[styles.fivePrayerStrip, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            {fiveSlots.map((slot) => {
              const isActive = prayer.currentPrayerNameBn === slot.name;
              return (
                <View
                  key={slot.name}
                  style={[
                    styles.prayerSlot,
                    isActive
                      ? {
                        backgroundColor: theme.surfaceSubtle,
                        borderColor: theme.primary,
                        borderWidth: 1,
                      }
                      : null,
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.slotName,
                      {
                        color: isActive ? theme.primary : theme.textSecondary,
                        fontFamily: isActive ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {slot.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.slotPeriod,
                      {
                        color: isActive ? theme.primary : theme.textMuted,
                        fontFamily: FONT_FAMILIES.bengaliRegular,
                      },
                    ]}
                  >
                    {formatTimePeriodBn(slot.time, prefs.timezone)}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.slotTime,
                      {
                        color: isActive ? theme.primary : theme.textPrimary,
                        fontFamily: isActive ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliSemiBold,
                      },
                    ]}
                  >
                    {formatCompactTimeBn(slot.time, prefs.timezone)}
                  </Text>
                </View>
              );
            })}
          </PressableScale>
        </FadeSlideIn>

        {/* Global Dua Search Trigger (Soft tonal pill, no heavy box) */}
        <Pressable
          onPress={() => router.push('/duas/search')}
          accessibilityRole="search"
          style={({ pressed }) => [
            styles.searchBar,
            {
              backgroundColor: pressed ? theme.border : theme.surfaceSubtle,
            },
          ]}
        >
          <Search size={19} color={theme.textSecondary} />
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
            label="৯৯ নাম"
            onPress={() => router.push('/tools/asmaul-husna' as never)}
          />
          <QuickTile
            icon={<BookOpen size={19} color={theme.primary} />}
            label="বিশেষ আমল"
            onPress={() => router.push('/amal/virtuous')}
          />
        </View>

        {calendarNotice ? (
          <NoticeBanner variant="info" message={calendarNotice} onDismiss={dismissCalendarNotice} />
        ) : null}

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

        {/* Favorite Duas Preview (Plain Divider List — varies visual weight) */}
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
              style={[styles.compactEmptyRow, { borderColor: theme.border }]}
            >
              <Text style={[styles.compactEmptyText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                প্রিয় দোয়া এখনো যোগ করা হয়নি — দোয়া লাইব্রেরি থেকে সংরক্ষণ করুন।
              </Text>
              <ChevronRight size={16} color={theme.textMuted} />
            </Pressable>
          ) : (
            <View style={[styles.plainList, { borderColor: theme.border }]}>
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
          <View style={[styles.plainList, { borderColor: theme.border }]}>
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

        {/* Contextual Virtuous Deeds Entry (Omits automatically if none applicable) */}
        {contextualHighlight ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {contextualHighlight.headingBn}
              </Text>
              <Pressable onPress={() => router.push('/amal/virtuous')} style={styles.seeAllBtn}>
                <Text style={[styles.seeAllText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  সব আমল
                </Text>
                <ChevronRight size={15} color={theme.primary} />
              </Pressable>
            </View>
            <View style={[styles.plainList, { borderColor: theme.border }]}>
              {contextualHighlight.deeds.map((deed, idx) => (
                <DuaListItem
                  key={deed.id}
                  dua={deed}
                  onPress={() => router.push(`/duas/${deed.id}`)}
                  showDivider={idx < contextualHighlight.deeds.length - 1}
                />
              ))}
            </View>
          </View>
        ) : null}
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
    <PressableScale
      containerStyle={{ flex: 1 }}
      scaleTo={SCALE.press}
      onPress={() => {
        if (Platform.OS !== 'web') {
          void Haptics.selectionAsync();
        }
        onPress();
      }}
      style={styles.quickTile}
      accessibilityRole="button"
    >
      <View
        style={[
          styles.quickIconBg,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {icon}
      </View>
      <Text style={[styles.quickLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  outerScroll: { paddingBottom: SPACING.xxxl },
  heroBand: {
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    gap: SPACING.md,
  },
  heroBgImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(13, 52, 39, 0.44)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerTextCol: { flex: 1, gap: 4 },
  titleDistrictRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  greeting: { fontSize: 22, lineHeight: 29 },
  districtPill: {
    minHeight: 28,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  districtPillText: { fontSize: 13, lineHeight: 18 },
  dateLine: { fontSize: 13, lineHeight: 19 },
  dateSubLine: { fontSize: 12, lineHeight: 17 },
  iconBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(232, 201, 135, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDivider: { height: 1, backgroundColor: 'rgba(232, 201, 135, 0.32)' },
  heroPrayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  prayerCol: { flex: 1, gap: 2 },
  prayerEyebrow: { fontSize: 12, lineHeight: 17 },
  prayerMainTitle: { fontSize: 25, lineHeight: 32 },
  prayerWindowText: { fontSize: 13, lineHeight: 19 },
  heroRightCol: { alignItems: 'flex-end', gap: 2 },
  timerText: { fontSize: 21, lineHeight: 27, fontVariant: ['tabular-nums'] },
  nextPrayerMini: { fontSize: 13, lineHeight: 18 },
  bodyContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    gap: SPACING.lg + 2,
  },
  fivePrayerStrip: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.xs + 2,
    gap: SPACING.xs,
  },
  prayerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 1,
    paddingHorizontal: 2,
    borderRadius: RADII.sm,
    gap: 2,
  },
  slotName: { fontSize: 13, lineHeight: 18 },
  slotPeriod: { fontSize: 11, lineHeight: 15 },
  slotTime: { fontSize: 14, lineHeight: 19, fontVariant: ['tabular-nums'] },
  searchBar: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 20, flex: 1 },
  quickGrid: { flexDirection: 'row', gap: SPACING.xs },
  quickTile: {
    minHeight: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    paddingVertical: SPACING.xs,
  },
  quickIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  section: { gap: SPACING.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, lineHeight: 23 },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: SPACING.xs,
  },
  seeAllText: { fontSize: 13, lineHeight: 18 },
  compactEmptyRow: {
    borderBottomWidth: 1,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  compactEmptyText: { fontSize: 13, lineHeight: 20, flex: 1 },
  plainList: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  fastRowCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  fastMetaCol: { flex: 1, gap: 2 },
  fastTitle: { fontSize: 15, lineHeight: 22 },
  fastSub: { fontSize: 13, lineHeight: 19 },
  badgePill: { paddingHorizontal: SPACING.sm + 2, paddingVertical: SPACING.xs + 1, borderRadius: RADII.sm },
  badgePillText: { fontSize: 12, lineHeight: 17 },
});

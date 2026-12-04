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
  ChevronRight,
  MapPin,
  Search,
} from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import {
  KaabaIcon,
  LanternFanoosIcon,
  MosqueIcon,
  RubElHizbIcon,
} from '../../src/components/IslamicIcons';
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
    const id = setInterval(() => setNowTick(new Date()), 30000);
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
    { name: prayer.middayNameBn, time: prayer.dhuhr },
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
            <Text style={[styles.greetingLine, { color: '#FFFFFF', opacity: 0.96, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              আসসালামু আলাইকুম
            </Text>
            <Text style={[styles.dateLine, { color: '#FFFFFF', opacity: 0.88, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {formatBengaliDate(todayIso)} • {bdHijri.formattedBn}
            </Text>
            <Pressable
              onPress={() => router.push('/settings/personalization')}
              hitSlop={8}
              style={styles.locationRow}
              accessibilityRole="button"
              accessibilityLabel="জেলা পরিবর্তন করুন"
            >
              <MapPin size={12} color="rgba(255, 255, 255, 0.82)" />
              <Text
                numberOfLines={1}
                style={[
                  styles.locationText,
                  { color: '#FFFFFF', opacity: 0.82, fontFamily: FONT_FAMILIES.bengaliRegular },
                ]}
              >
                {getCityDisplayBn(prefs.city)}
              </Text>
            </Pressable>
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

        <LivePrayerHeroRow
          prefs={prefs}
          onPress={() => router.push('/tools/prayer-times')}
        />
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
          android_ripple={{ color: theme.border }}
          style={[styles.searchBar, { backgroundColor: theme.surfaceSubtle }]}
        >
          <Search size={19} color={theme.textSecondary} />
          <Text numberOfLines={1} style={[styles.searchPlaceholder, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            দোয়া, আমল বা বিষয় খুঁজুন...
          </Text>
        </Pressable>

        {/* Quick Tools Surface Card (Anchors 4 shortcuts visually with clear hierarchy) */}
        <View
          style={[
            styles.quickCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.quickGrid}>
            <QuickTile
              icon={<MosqueIcon size={19} color={theme.primary} />}
              label="নামাজ আমল"
              onPress={() => router.push('/guides/salah-guide')}
            />
            <QuickTile
              icon={<KaabaIcon size={19} color={theme.primary} />}
              label="কিবলা"
              onPress={() => router.push('/tools/qibla')}
            />
            <QuickTile
              icon={<RubElHizbIcon size={19} color={theme.primary} />}
              label="৯৯ নাম"
              onPress={() => router.push('/tools/asmaul-husna' as never)}
            />
            <QuickTile
              icon={<LanternFanoosIcon size={19} color={theme.primary} />}
              label="বিশেষ আমল"
              onPress={() => router.push('/amal/virtuous')}
            />
          </View>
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
              <Pressable onPress={() => router.push('/(tabs)/fasting')} hitSlop={10} style={styles.seeAllBtn}>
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
            <Pressable onPress={() => router.push('/favorites')} hitSlop={10} style={styles.seeAllBtn}>
              <Text style={[styles.seeAllText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                সব দেখুন
              </Text>
              <ChevronRight size={15} color={theme.primary} />
            </Pressable>
          </View>
          {favoriteDuas.length === 0 ? (
            <Pressable
              onPress={() => router.push('/(tabs)/duas')}
              style={[
                styles.compactEmptyRow,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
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
            <Pressable onPress={() => router.push('/settings/personalization')} hitSlop={10} style={styles.seeAllBtn}>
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
              <Pressable onPress={() => router.push('/amal/virtuous')} hitSlop={10} style={styles.seeAllBtn}>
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

const LivePrayerHeroRow = React.memo(function LivePrayerHeroRow({
  prefs,
  onPress,
}: {
  prefs: NonNullable<ReturnType<typeof useAppStore.getState>['snapshot']>['userPreferences'];
  onPress: () => void;
}) {
  const [tick, setTick] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const livePrayer = calculatePrayerTimesForLocation(prefs, tick);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="নামাজের বিস্তারিত সময়সূচি দেখুন"
      android_ripple={{ color: 'rgba(255, 255, 255, 0.16)' }}
      style={styles.heroPrayerRow}
    >
      <View style={styles.prayerCol}>
        {livePrayer.isForbiddenNow ? (
          <Text style={[styles.prayerEyebrow, { color: '#FFFFFF', opacity: 0.88, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            নিষিদ্ধ / মাকরূহ সময়
          </Text>
        ) : null}
        <Text
          numberOfLines={1}
          style={[styles.prayerMainTitle, { color: '#FFFFFF', fontFamily: FONT_FAMILIES.bengaliBold }]}
        >
          {livePrayer.currentPrayerNameBn}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.prayerWindowText, { color: '#FFFFFF', opacity: 0.94, fontFamily: FONT_FAMILIES.bengaliRegular }]}
        >
          {livePrayer.isForbiddenNow && livePrayer.forbiddenNoticeBn
            ? livePrayer.forbiddenNoticeBn
            : `শেষ হবে ${formatTimeBn(livePrayer.currentWindowEndTime, prefs.timezone)}`}
        </Text>
      </View>
      <View style={styles.heroRightCol}>
        <Text
          numberOfLines={1}
          style={[styles.timerText, { color: '#FFFFFF', fontFamily: FONT_FAMILIES.bengaliBold }]}
        >
          {livePrayer.countdownDigitalBn}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.nextPrayerMini, { color: '#FFFFFF', opacity: 0.92, fontFamily: FONT_FAMILIES.bengaliMedium }]}
        >
          পরবর্তী: {livePrayer.nextPrayerNameBn} • {formatTimeBn(livePrayer.nextPrayerTime, prefs.timezone)}
        </Text>
      </View>
    </Pressable>
  );
});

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
          { backgroundColor: theme.surfaceSubtle },
        ]}
      >
        {icon}
      </View>
      <Text numberOfLines={1} style={[styles.quickLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  outerScroll: { paddingBottom: SPACING.xxl + 4 },
  heroBand: {
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md + 2,
    paddingBottom: SPACING.md + 2,
    gap: SPACING.sm + 2,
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
  headerTextCol: { flex: 1, minWidth: 0, gap: 3 },
  greetingLine: { fontSize: 16, lineHeight: 22 },
  dateLine: { fontSize: 13, lineHeight: 18 },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingVertical: 2,
  },
  locationText: { fontSize: 12, lineHeight: 17 },
  iconBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(232, 201, 135, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroDivider: { height: 1, backgroundColor: 'rgba(232, 201, 135, 0.32)' },
  heroPrayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  prayerCol: { flex: 1, minWidth: 0, gap: 2 },
  prayerEyebrow: { fontSize: 12, lineHeight: 17 },
  prayerMainTitle: { fontSize: 24, lineHeight: 31 },
  prayerWindowText: { fontSize: 13, lineHeight: 19 },
  heroRightCol: { alignItems: 'flex-end', flexShrink: 1, maxWidth: '64%', gap: 2 },
  timerText: { fontSize: 21, lineHeight: 27, fontVariant: ['tabular-nums'] },
  nextPrayerMini: { fontSize: 12, lineHeight: 17 },
  bodyContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    gap: SPACING.md + 2,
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
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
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
  searchPlaceholder: { fontSize: 14, lineHeight: 20, flex: 1, minWidth: 0 },
  quickCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.sm,
  },
  quickGrid: { flexDirection: 'row', gap: 2 },
  quickTile: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    paddingVertical: SPACING.xs,
  },
  quickIconBg: {
    width: 42,
    height: 42,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 12, lineHeight: 17, textAlign: 'center' },
  section: { gap: SPACING.xs + 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.sm },
  sectionTitle: { fontSize: 16, lineHeight: 22, flex: 1, minWidth: 0 },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingLeft: 8,
    flexShrink: 0,
  },
  seeAllText: { fontSize: 13, lineHeight: 18 },
  compactEmptyRow: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  compactEmptyText: { fontSize: 13, lineHeight: 20, flex: 1, minWidth: 0 },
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
  fastMetaCol: { flex: 1, minWidth: 0, gap: 2 },
  fastTitle: { fontSize: 15, lineHeight: 22 },
  fastSub: { fontSize: 13, lineHeight: 19 },
  badgePill: { paddingHorizontal: SPACING.sm + 2, paddingVertical: SPACING.xs + 1, borderRadius: RADII.sm },
  badgePillText: { fontSize: 12, lineHeight: 17 },
});

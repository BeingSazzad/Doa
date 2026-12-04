import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, ChevronLeft, ChevronRight, Compass } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getCityDisplayBn } from '../../src/content/locations';
import { calculatePrayerTimesForLocation, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import {
  addDaysIso,
  formatBengaliDate,
  getBengaliWeekday,
  parseIsoDateLocal,
  toBengaliDigits,
  toIsoDateInTimeZone,
} from '../../src/utils/bengali';
import { getBangladeshHijriDate } from '../../src/utils/hijri';

const SHORT_WEEKDAYS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'] as const;

function getShortWeekdayBn(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return '';
  return SHORT_WEEKDAYS_BN[parsed.getDay()] ?? '';
}

function getDayNumberBn(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return '';
  return toBengaliDigits(parsed.getDate());
}

function isoToNoonUtc(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 6, 0, 0, 0));
}

const METHODS: { key: 'Karachi' | 'MuslimWorldLeague' | 'UmmAlQura' | 'Egyptian'; label: string }[] = [
  { key: 'Karachi', label: 'করাচি (বাংলাদেশ)' },
  { key: 'MuslimWorldLeague', label: 'MWL' },
  { key: 'UmmAlQura', label: 'উম্মুল কুরা' },
  { key: 'Egyptian', label: 'মিশরীয়' },
];

export default function PrayerTimesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const prefs = snapshot?.userPreferences;
  const permission = useAppStore((s) => s.notificationPermission);
  const requestNotifications = useAppStore((s) => s.requestNotifications);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const [nowTick, setNowTick] = useState(() => new Date());
  const [weekOffsetDays, setWeekOffsetDays] = useState(0);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  if (!snapshot || !prefs) return null;
  const todayIso = toIsoDateInTimeZone(nowTick, prefs.timezone);
  const activeIso = selectedIso ?? todayIso;
  const isTodaySelected = activeIso === todayIso;
  const targetMoment = isTodaySelected ? nowTick : isoToNoonUtc(activeIso);
  const prayer = calculatePrayerTimesForLocation(prefs, targetMoment);
  const activeHijri = getBangladeshHijriDate(activeIso, snapshot.calendarOverrides, prefs.country);

  const stripAnchorIso = addDaysIso(todayIso, weekOffsetDays);
  const weekDays = [-2, -1, 0, 1, 2, 3, 4].map((offset) => {
    const iso = addDaysIso(stripAnchorIso, offset);
    return {
      iso,
      weekdayShort: getShortWeekdayBn(iso),
      dayNum: getDayNumberBn(iso),
      isToday: iso === todayIso,
      isSelected: iso === activeIso,
    };
  });

  const rows = [
    { name: 'ফজর (সেহরির শেষ)', start: prayer.fajr, end: prayer.sunrise },
    { name: prayer.middayNameBn, start: prayer.dhuhr, end: prayer.asr },
    { name: 'আসর (উত্তম সময়)', start: prayer.asr, end: prayer.asrPreferredEnd },
    { name: 'মাগরিব (ইফতার)', start: prayer.maghrib, end: prayer.isha },
    { name: 'ইশা (উত্তম সময়)', start: prayer.isha, end: prayer.middleOfNight },
    { name: 'তাহাজ্জুদ (শেষ রাত)', start: prayer.lastThirdOfNight, end: prayer.fajr },
  ];

  const reminder20m = prefs.notificationPreferences.prayerEndReminder20m ?? true;

  const shiftWeekBy = (deltaDays: number) => {
    const nextIso = addDaysIso(activeIso, deltaDays);
    setWeekOffsetDays((d) => d + deltaDays);
    setSelectedIso(nextIso === todayIso ? null : nextIso);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="নামাজের সময়সূচি"
        subtitle={getCityDisplayBn(prefs.city)}
        rightAction={
          <Pressable
            onPress={() => router.push('/tools/qibla')}
            style={styles.headerBtn}
            accessibilityLabel="কিবলার দিক"
          >
            <Compass size={20} color={theme.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 7-Day Date Strip with Prev/Next Navigation */}
        <View style={[styles.dateStripCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.dateHeaderBar}>
            <View style={styles.dateHeaderLeft}>
              <Text
                numberOfLines={1}
                style={[styles.dateHeaderTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
              >
                {getBengaliWeekday(activeIso)}, {formatBengaliDate(activeIso)}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.dateHeaderSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
              >
                {activeHijri.formattedBn}
              </Text>
            </View>

            <View style={styles.dateHeaderActions}>
              {!isTodaySelected || weekOffsetDays !== 0 ? (
                <Pressable
                  onPress={() => {
                    setWeekOffsetDays(0);
                    setSelectedIso(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="আজকের তারিখে ফিরুন"
                  style={[styles.todayResetPill, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
                >
                  <Text style={[styles.todayResetText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    আজ
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => shiftWeekBy(-7)}
                accessibilityRole="button"
                accessibilityLabel="আগের সপ্তাহ"
                style={[styles.weekArrowBtn, { backgroundColor: theme.background }]}
              >
                <ChevronLeft size={18} color={theme.textPrimary} />
              </Pressable>

              <Pressable
                onPress={() => shiftWeekBy(7)}
                accessibilityRole="button"
                accessibilityLabel="পরের সপ্তাহ"
                style={[styles.weekArrowBtn, { backgroundColor: theme.background }]}
              >
                <ChevronRight size={18} color={theme.textPrimary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.sevenDayRow}>
            {weekDays.map((day) => (
              <Pressable
                key={day.iso}
                onPress={() => setSelectedIso(day.iso === todayIso ? null : day.iso)}
                accessibilityRole="button"
                accessibilityLabel={`${getBengaliWeekday(day.iso)} ${formatBengaliDate(day.iso)}`}
                style={[
                  styles.dayCell,
                  {
                    backgroundColor: day.isSelected ? theme.primary : 'transparent',
                    borderColor: day.isToday && !day.isSelected ? theme.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.dayWeekdayText,
                    {
                      color: day.isSelected ? theme.primaryForeground : theme.textSecondary,
                      fontFamily: FONT_FAMILIES.bengaliRegular,
                    },
                  ]}
                >
                  {day.weekdayShort}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.dayDateText,
                    {
                      color: day.isSelected ? theme.primaryForeground : theme.textPrimary,
                      fontFamily: day.isSelected || day.isToday ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliSemiBold,
                    },
                  ]}
                >
                  {day.dayNum}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Current Window End (today) OR Selected Day Summary */}
        {isTodaySelected ? (
          <View style={[styles.nextBox, { backgroundColor: theme.surface, borderColor: prayer.isForbiddenNow ? theme.error : theme.border }]}>
            <Text style={[styles.nextLabel, { color: prayer.isForbiddenNow ? theme.error : theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {prayer.isForbiddenNow ? 'নিষিদ্ধ সময়:' : 'এখনকার ওয়াক্ত:'} {prayer.currentPrayerNameBn}
            </Text>
            <Text style={[styles.nextTitle, { color: prayer.isForbiddenNow ? theme.error : theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {prayer.windowEndRemainingBn}
            </Text>
            {prayer.forbiddenNoticeBn ? (
              <Text style={[styles.methodNote, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                {prayer.forbiddenNoticeBn}
              </Text>
            ) : null}
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.nextSub, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              পরবর্তী নামাজ শুরু: {prayer.nextPrayerNameBn} — {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)} ({prayer.countdownLabelBn})
            </Text>
          </View>
        ) : null}

        {/* Daily Schedule Start & End Table */}
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View
            style={[
              styles.tableHeader,
              { backgroundColor: theme.surfaceSubtle, borderBottomColor: theme.border },
            ]}
          >
            <Text style={[styles.tableHeaderName, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              ওয়াক্ত
            </Text>
            <Text style={[styles.tableHeaderCol, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              শুরু
            </Text>
            <Text style={[styles.tableHeaderCol, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              শেষ
            </Text>
          </View>
          {rows.map((r, idx) => (
            <View
              key={r.name}
              style={[
                styles.row,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < rows.length - 1 ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.rowName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                {r.name}
              </Text>
              <Text style={[styles.rowTimeCol, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {formatTimeBn(r.start, prefs.timezone)}
              </Text>
              <Text style={[styles.rowTimeCol, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                {formatTimeBn(r.end, prefs.timezone)}
              </Text>
            </View>
          ))}
        </View>

        {/* Three Forbidden Prayer Times (Sahih Muslim 831) */}
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.forbiddenHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              নামাজের নিষিদ্ধ ৩টি সময় (মাকরূহ ওয়াক্ত)
            </Text>
            <Text style={[styles.methodNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              সহীহ মুসলিম ৮৩১ অনুযায়ী এই ৩ সময়ে নফল নামাজ আদায় নিষিদ্ধ।
            </Text>
          </View>
          {prayer.forbiddenTimes.map((fw, idx) => (
            <View
              key={fw.titleBn}
              style={[
                styles.forbiddenRow,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < prayer.forbiddenTimes.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View style={styles.forbiddenTop}>
                <Text style={[styles.rowName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {fw.titleBn}
                </Text>
                <Text style={[styles.rowTime, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                  {formatTimeBn(fw.start, prefs.timezone)} – {formatTimeBn(fw.end, prefs.timezone)}
                </Text>
              </View>
              <Text style={[styles.methodNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                {fw.noteBn}
              </Text>
            </View>
          ))}
        </View>

        {/* Prayer Reminder Settings (Kept contextually inside Prayer Settings, NOT cluttering Home) */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleCol}>
              <View style={styles.toggleTitleRow}>
                <Bell size={16} color={theme.primary} />
                <Text style={[styles.cardTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  নামাজের ওয়াক্ত রিমাইন্ডার
                </Text>
              </View>
              <Text style={[styles.methodNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                ওয়াক্ত শেষ হওয়ার ২০ মিনিট আগে জানানো হবে।
              </Text>
            </View>
            <Switch
              value={reminder20m}
              onValueChange={async (val) => {
                if (val && permission !== 'granted') {
                  await requestNotifications();
                }
                await updatePreferences({
                  notificationPreferences: {
                    ...prefs.notificationPreferences,
                    prayerEndReminder20m: val,
                  },
                });
              }}
              trackColor={{ false: theme.disabled, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          {reminder20m && permission === 'denied' ? (
            <Text style={[styles.methodNote, { color: theme.warning, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              নোটিফিকেশন অনুমতি বন্ধ আছে — ডিভাইস সেটিংস থেকে অনুমতি দিন।
            </Text>
          ) : null}
        </View>

        {/* Calculation Method & Madhhab */}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            হিসাব পদ্ধতি ও মাজহাব
          </Text>
          <Text style={[styles.methodNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {prayer.methodLabelBn}
          </Text>

          <View style={styles.chipWrap}>
            {METHODS.map((m) => {
              const active = prefs.prayerCalculationMethod === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => void updatePreferences({ prayerCalculationMethod: m.key })}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.primaryForeground : theme.textPrimary,
                        fontFamily: FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.madhabRow}>
            {(['Hanafi', 'Shafi'] as const).map((madhab) => {
              const active = prefs.prayerMadhhab === madhab;
              return (
                <Pressable
                  key={madhab}
                  onPress={() => void updatePreferences({ prayerMadhhab: madhab })}
                  style={[
                    styles.madhabBtn,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.primaryForeground : theme.textPrimary,
                        fontFamily: FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {madhab === 'Hanafi' ? 'হানাফি (আসর)' : 'শাফেয়ী / জমহুর'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/guides/salah-guide' as never)}
          accessibilityRole="button"
          style={[styles.guideLinkBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.guideLinkText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
          >
            নামাজভিত্তিক দোয়া ও আমল গাইড দেখুন
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  dateStripCard: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.sm + 2,
  },
  dateHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  dateHeaderLeft: {
    flex: 1,
    gap: 1,
  },
  dateHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weekArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateHeaderTitle: { fontSize: 14, lineHeight: 20 },
  dateHeaderSub: { fontSize: 12, lineHeight: 17 },
  todayResetPill: {
    height: 34,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayResetText: { fontSize: 12, lineHeight: 16 },
  sevenDayRow: {
    flexDirection: 'row',
    gap: 4,
  },
  dayCell: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 2,
  },
  dayWeekdayText: { fontSize: 11, lineHeight: 15 },
  dayDateText: { fontSize: 14, lineHeight: 19, fontVariant: ['tabular-nums'] },
  nextBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 6 },
  nextLabel: { fontSize: 12, lineHeight: 19 },
  nextTitle: { fontSize: 18, lineHeight: 27 },
  divider: { height: 1, marginVertical: 4 },
  nextSub: { fontSize: 13, lineHeight: 21 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  forbiddenHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    gap: 2,
  },
  forbiddenRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 4,
  },
  forbiddenTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  guideLinkBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  guideLinkText: { fontSize: 14, lineHeight: 20 },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
    gap: 8,
  },
  tableHeaderName: { flex: 1, fontSize: 12, lineHeight: 17 },
  tableHeaderCol: { width: 82, fontSize: 12, lineHeight: 17, textAlign: 'right' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: 8,
  },
  rowName: { fontSize: 13, lineHeight: 20, flex: 1 },
  rowTime: { fontSize: 13, lineHeight: 20 },
  rowTimeCol: {
    width: 82,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  toggleCol: { flex: 1, gap: 4 },
  toggleTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 15, lineHeight: 23 },
  methodNote: { fontSize: 12, lineHeight: 19 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginTop: 4 },
  chip: {
    width: '48.5%',
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
  madhabRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  madhabBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

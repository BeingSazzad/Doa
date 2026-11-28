import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Compass } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getCityDisplayBn } from '../../src/content/locations';
import { calculatePrayerTimesForLocation, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { formatBengaliDate, toIsoDateInTimeZone } from '../../src/utils/bengali';

const METHODS: { key: 'Karachi' | 'MuslimWorldLeague' | 'UmmAlQura' | 'Egyptian'; label: string }[] = [
  { key: 'Karachi', label: 'করাচি (বাংলাদেশ)' },
  { key: 'MuslimWorldLeague', label: 'MWL' },
  { key: 'UmmAlQura', label: 'উম্মুল কুরা' },
  { key: 'Egyptian', label: 'মিশরীয়' },
];

export default function PrayerTimesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const permission = useAppStore((s) => s.notificationPermission);
  const requestNotifications = useAppStore((s) => s.requestNotifications);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const [nowTick, setNowTick] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!prefs) return null;
  const prayer = calculatePrayerTimesForLocation(prefs, nowTick);
  const todayIso = toIsoDateInTimeZone(nowTick, prefs.timezone);

  const rows = [
    { name: 'সেহরির শেষ ও ফজর শুরু', time: prayer.fajr },
    { name: 'সূর্যোদয় (ফজর শেষ)', time: prayer.sunrise },
    { name: 'ইশরাক ও চাশত শুরু (নিষিদ্ধ শেষ)', time: prayer.ishraqStart },
    { name: 'যাওয়াল শুরু (চাশত শেষ)', time: prayer.zawalStart },
    { name: 'যোহর শুরু', time: prayer.dhuhr },
    { name: 'আসর শুরু', time: prayer.asr },
    { name: 'আসরের মাকরূহ-পূর্ব শেষ সময়', time: prayer.asrPreferredEnd },
    { name: 'মাগরিব শুরু ও ইফতার', time: prayer.maghrib },
    { name: 'ইশা শুরু', time: prayer.isha },
    { name: 'রাতের শেষ তৃতীয়াংশ (তাহাজ্জুদ)', time: prayer.lastThirdOfNight },
  ];

  const reminder20m = prefs.notificationPreferences.prayerEndReminder20m ?? true;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="নামাজের সময়সূচি"
        subtitle={`${getCityDisplayBn(prefs.city)} • ${formatBengaliDate(todayIso)}`}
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
        {/* Current Window End vs Next Prayer Start */}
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

        {/* Daily Schedule List */}
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
              <Text style={[styles.rowTime, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {formatTimeBn(r.time, prefs.timezone)}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 10,
  },
  rowName: { fontSize: 14, lineHeight: 22, flex: 1 },
  rowTime: { fontSize: 14, lineHeight: 22 },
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

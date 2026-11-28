import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { calculatePrayerTimesForLocation, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { formatBengaliDate, toIsoDateLocal } from '../../src/utils/bengali';

const METHODS: Array<{ key: 'Karachi' | 'MuslimWorldLeague' | 'UmmAlQura' | 'Egyptian'; label: string }> = [
  { key: 'Karachi', label: 'করাচি (বাংলাদেশ)' },
  { key: 'MuslimWorldLeague', label: 'MWL' },
  { key: 'UmmAlQura', label: 'উম্মুল কুরা' },
  { key: 'Egyptian', label: 'মিশরীয়' },
];

export default function PrayerTimesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  if (!prefs) return null;
  const prayer = calculatePrayerTimesForLocation(prefs);
  const todayIso = toIsoDateLocal(new Date());

  const rows = [
    { name: 'সেহরির শেষ ও ফজর', time: prayer.fajr },
    { name: 'সূর্যোদয়', time: prayer.sunrise },
    { name: 'যোহর', time: prayer.dhuhr },
    { name: 'আসর', time: prayer.asr },
    { name: 'মাগরিব ও ইফতার', time: prayer.maghrib },
    { name: 'ইশা', time: prayer.isha },
    { name: 'রাতের শেষ তৃতীয়াংশ (তাহাজ্জুদ শুরু আনুমানিক)', time: prayer.lastThirdOfNight },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="নামাজ ও সেহরি-ইফতারের সময়"
        subtitle={`${prefs.city === 'Dhaka' ? 'ঢাকা' : prefs.city} • ${formatBengaliDate(todayIso)}`}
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
        <View style={[styles.nextBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.nextLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            পরবর্তী ওয়াক্ত
          </Text>
          <Text style={[styles.nextTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            {prayer.nextPrayerNameBn} — {formatTimeBn(prayer.nextPrayerTime, prefs.timezone)}
          </Text>
          <Text style={[styles.nextSub, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            {prayer.countdownLabelBn}
          </Text>
        </View>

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

          <View style={styles.chipWrap}>
            {(['Hanafi', 'Shafi'] as const).map((madh) => {
              const active = prefs.prayerMadhhab === madh;
              return (
                <Pressable
                  key={madh}
                  onPress={() => void updatePreferences({ prayerMadhhab: madh })}
                  style={[
                    styles.chip,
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
                    {madh === 'Hanafi' ? 'হানাফি আসর' : 'শাফেয়ী / জমহুর আসর'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  nextBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 4 },
  nextLabel: { fontSize: 12 },
  nextTitle: { fontSize: 20, lineHeight: 30 },
  nextSub: { fontSize: 13 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    minHeight: 54,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowName: { flex: 1, fontSize: 14, lineHeight: 22 },
  rowTime: { fontSize: 14, lineHeight: 22 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  cardTitle: { fontSize: 15, lineHeight: 23 },
  methodNote: { fontSize: 12, lineHeight: 19 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, paddingHorizontal: 12, borderRadius: RADII.sm, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 12 },
});

import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Time12hInput } from '../../src/components/Time12hInput';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

function normalizeHhmm(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (!Number.isFinite(h) || !Number.isFinite(min) || h < 0 || h > 23 || min < 0 || min > 59) {
    return null;
  }
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

const REMINDER_PRESETS: { duaId: string; label: string; hhmm: string }[] = [
  { duaId: 'amal-tahajjud-last-third', label: 'তাহাজ্জুদ', hhmm: '03:45' },
  { duaId: 'dua-morning-rizq-ilm', label: 'সকালের জিকির', hhmm: '06:00' },
  { duaId: 'dua-protection-morning-evening', label: 'সন্ধ্যার জিকির', hhmm: '17:30' },
  { duaId: 'dua-ayat-ul-kursi', label: 'ঘুমের আগে', hhmm: '22:00' },
  { duaId: 'amal-jumuah-early-bath', label: 'জুমার আমল', hhmm: '10:30' },
];

export default function ConfigureReminderScreen() {
  const params = useLocalSearchParams<{ duaId?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const addDailyRoutine = useAppStore((s) => s.addDailyRoutine);
  const requestNotifications = useAppStore((s) => s.requestNotifications);

  const visibleDuas = useMemo(
    () => (snapshot ? getVisibleDuas(snapshot, contentMode) : []),
    [snapshot, contentMode]
  );

  const [selectedDuaId, setSelectedDuaId] = useState<string>(
    params.duaId || visibleDuas[0]?.id || ''
  );
  const [timeHhmm, setTimeHhmm] = useState('06:30');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const choiceList = useMemo(() => {
    const base = visibleDuas.slice(0, 10);
    if (selectedDuaId && !base.some((d) => d.id === selectedDuaId)) {
      const matched = visibleDuas.find((d) => d.id === selectedDuaId);
      return matched ? [matched, ...base] : base;
    }
    return base;
  }, [visibleDuas, selectedDuaId]);

  const selectedDua = visibleDuas.find((d) => d.id === selectedDuaId) ?? visibleDuas[0];
  const parsedTime = normalizeHhmm(timeHhmm);

  const handleSave = async () => {
    if (!selectedDua) {
      setErrorMsg('অনুগ্রহ করে একটি দোয়া বা আমল নির্বাচন করুন।');
      return;
    }
    if (!parsedTime) {
      setErrorMsg('সঠিক ১২-ঘণ্টার সময় দিন (যেমন: সকাল ৬:৩০ বা রাত ৯:৩০)।');
      return;
    }
    setErrorMsg(null);
    await requestNotifications();
    await addDailyRoutine({
      duaId: selectedDua.id,
      titleBn: selectedDua.titleBn,
      timeOfDay: 'anytime',
      reminderTimeHhmm: parsedTime,
      recurrence: 'daily',
      targetCount: selectedDua.prescribedCount ?? 1,
      isSunnahPrescribed: Boolean(selectedDua.prescribedCount),
    });
    router.replace('/reminders');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="দোয়া ও আমল রিমাইন্ডার" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {errorMsg ? <NoticeBanner variant="error" message={errorMsg} /> : null}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            দ্রুত সুন্নাহ রিমাইন্ডার প্রিসেট
          </Text>
          <View style={styles.presetGrid}>
            {REMINDER_PRESETS.map((preset) => {
              const active = selectedDuaId === preset.duaId && timeHhmm === preset.hhmm;
              return (
                <Pressable
                  key={preset.duaId}
                  onPress={() => {
                    setSelectedDuaId(preset.duaId);
                    setTimeHhmm(preset.hhmm);
                  }}
                  accessibilityRole="button"
                  style={[
                    styles.presetPill,
                    {
                      backgroundColor: active ? theme.surfaceSubtle : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.presetPillText,
                      {
                        color: active ? theme.primary : theme.textPrimary,
                        fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            দোয়া বা আমল নির্বাচন করুন
          </Text>
          {choiceList.map((d) => {
            const active = d.id === selectedDua?.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => setSelectedDuaId(d.id)}
                style={[
                  styles.duaChoice,
                  {
                    borderColor: active ? theme.primary : theme.border,
                    backgroundColor: active ? theme.surfaceSubtle : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.duaText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  {d.titleBn}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Time12hInput value={timeHhmm} onChange={setTimeHhmm} />
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => void handleSave()}
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.saveText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            রিমাইন্ডার চালু করুন
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  label: { fontSize: 15, lineHeight: 24 },
  duaChoice: { borderWidth: 1, borderRadius: RADII.sm, padding: 12 },
  duaText: { fontSize: 14, lineHeight: 22 },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs + 2 },
  presetPill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
  },
  presetPillText: { fontSize: 12, lineHeight: 18 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  saveBtn: { minHeight: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 15 },
});

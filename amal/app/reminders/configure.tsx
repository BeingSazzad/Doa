import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { formatHhmm12Bn } from '../../src/services/PrayerTimeService';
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
      setErrorMsg('সঠিক সময় লিখুন (যেমন: 06:30 বা 21:30)।');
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

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            দৈনিক সময় (ঘণ্টা:মিনিট, যেমন 06:30 বা 21:30)
          </Text>
          <TextInput
            value={timeHhmm}
            onChangeText={setTimeHhmm}
            placeholder="06:30"
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.latinMedium,
              },
            ]}
          />
          {parsedTime ? (
            <Text style={[styles.previewText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              নির্বাচিত সময়: {formatHhmm12Bn(parsedTime)}
            </Text>
          ) : null}
        </View>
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
  input: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, minHeight: 44, fontSize: 15 },
  previewText: { fontSize: 13, lineHeight: 20 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  saveBtn: { minHeight: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 15 },
});

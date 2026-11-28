import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getVisibleDuas } from '../../src/repositories/AmalRepository';
import { formatHhmm12Bn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import type { AmalTimeOfDay } from '../../src/types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const TIME_OPTIONS: { key: AmalTimeOfDay; label: string }[] = [
  { key: 'morning', label: 'সকাল' },
  { key: 'evening', label: 'সন্ধ্যা' },
  { key: 'after_salah', label: 'নামাজের পর' },
  { key: 'before_sleep', label: 'ঘুমানোর আগে' },
  { key: 'after_waking', label: 'ঘুম থেকে উঠে' },
  { key: 'anytime', label: 'যেকোনো সময়' },
];

export default function AddOrEditAmalScreen() {
  const params = useLocalSearchParams<{ duaId?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const addDailyRoutine = useAppStore((s) => s.addDailyRoutine);
  const requestNotifications = useAppStore((s) => s.requestNotifications);

  const linkedDua =
    snapshot && params.duaId
      ? getVisibleDuas(snapshot, contentMode).find((d) => d.id === params.duaId) ?? null
      : null;

  const tags = linkedDua?.deedTags ?? [];
  const defaultTimeOfDay: AmalTimeOfDay = tags.includes('before_sleep')
    ? 'before_sleep'
    : tags.includes('after_salah')
      ? 'after_salah'
      : 'morning';
  const defaultRecurrence: 'daily' | 'fridays' = tags.includes('friday') ? 'fridays' : 'daily';

  const [titleBn, setTitleBn] = useState(linkedDua?.titleBn ?? '');
  const [timeOfDay, setTimeOfDay] = useState<AmalTimeOfDay>(defaultTimeOfDay);
  const [recurrence, setRecurrence] = useState<'daily' | 'fridays'>(defaultRecurrence);
  const [targetCountStr, setTargetCountStr] = useState(
    String(linkedDua?.prescribedCount ?? 1)
  );
  const [enableReminder, setEnableReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState(
    defaultRecurrence === 'fridays' ? '10:30' : defaultTimeOfDay === 'before_sleep' ? '22:00' : '06:30'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const normalizeHhmm = (raw: string): string | null => {
    const m = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  };
  const parsedReminder = normalizeHhmm(reminderTime);

  const handleSave = async () => {
    const cleanTitle = titleBn.trim();
    if (!cleanTitle) {
      setErrorMsg('অনুগ্রহ করে আমলের নাম লিখুন।');
      return;
    }
    if (enableReminder && !parsedReminder) {
      setErrorMsg('সঠিক রিমাইন্ডার সময় লিখুন (যেমন: 06:30 বা 21:30)।');
      return;
    }
    setErrorMsg(null);
    const countNum = Math.max(1, parseInt(targetCountStr, 10) || 1);
    if (enableReminder) {
      await requestNotifications();
    }
    await addDailyRoutine({
      duaId: linkedDua?.id ?? null,
      titleBn: cleanTitle,
      timeOfDay,
      reminderTimeHhmm: enableReminder ? parsedReminder ?? '06:30' : null,
      recurrence,
      targetCount: countNum,
      isSunnahPrescribed: Boolean(linkedDua?.prescribedCount && countNum === linkedDua.prescribedCount),
    });
    router.replace('/(tabs)/amal');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.root, { backgroundColor: theme.background }]}
    >
      <ScreenHeader title="দৈনিক আমল যোগ করুন" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {errorMsg ? <NoticeBanner variant="error" message={errorMsg} /> : null}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            আমলের নাম
          </Text>
          <TextInput
            value={titleBn}
            onChangeText={setTitleBn}
            placeholder="যেমন: দৈনিক ১০০ বার ইস্তিগফার"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.bengaliRegular,
              },
            ]}
          />

          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            সময়কাল
          </Text>
          <View style={styles.chipWrap}>
            {TIME_OPTIONS.map((t) => {
              const active = timeOfDay === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTimeOfDay(t.key)}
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
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            পুনরাবৃত্তি
          </Text>
          <View style={styles.chipWrap}>
            {(
              [
                { key: 'daily', label: 'প্রতিদিন' },
                { key: 'fridays', label: 'প্রতি শুক্রবার (জুমা)' },
              ] as const
            ).map((r) => {
              const active = recurrence === r.key;
              return (
                <Pressable
                  key={r.key}
                  onPress={() => setRecurrence(r.key)}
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
                    {r.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            দৈনিক লক্ষ্য সংখ্যা
          </Text>
          <TextInput
            value={targetCountStr}
            onChangeText={setTargetCountStr}
            keyboardType="number-pad"
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.latinMedium,
              },
            ]}
          />
          <Text style={[styles.note, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {linkedDua?.prescribedCount
              ? `হাদীস অনুযায়ী এই দোয়ার প্রমাণিত সংখ্যা ${linkedDua.prescribedCount} বার; ভিন্ন সংখ্যা দিলে তা ব্যক্তিগত লক্ষ্য হিসেবে সংরক্ষিত হবে।`
              : 'ব্যক্তিগত লক্ষ্য হিসেবে নির্ধারিত সংখ্যা শরিয়তের বাধ্যবাধকতা নয়।'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              দৈনিক রিমাইন্ডার চালু করুন
            </Text>
            <Switch
              value={enableReminder}
              onValueChange={setEnableReminder}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
          {enableReminder ? (
            <View style={{ gap: 6 }}>
              <TextInput
                value={reminderTime}
                onChangeText={setReminderTime}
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
              {parsedReminder ? (
                <Text style={[styles.note, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  নির্বাচিত সময়: {formatHhmm12Bn(parsedReminder)}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => void handleSave()}
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.saveText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            সংরক্ষণ করুন
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  label: { fontSize: 14, lineHeight: 22 },
  input: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, minHeight: 44, fontSize: 14 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, paddingHorizontal: 12, borderRadius: RADII.sm, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 12 },
  note: { fontSize: 12, lineHeight: 19 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: MIN_TOUCH_TARGET - 4 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  saveBtn: { minHeight: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 15 },
});

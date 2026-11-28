import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { EmptyState } from '../../../src/components/EmptyState';
import { NoticeBanner } from '../../../src/components/NoticeBanner';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { useAppStore } from '../../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';
import { formatBengaliDate, getBengaliWeekday } from '../../../src/utils/bengali';

export default function EditFastingPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const updateFastingPlanDatesAndReminders = useAppStore(
    (s) => s.updateFastingPlanDatesAndReminders
  );
  const updateFastingPlanStatus = useAppStore((s) => s.updateFastingPlanStatus);
  const deleteFastingPlan = useAppStore((s) => s.deleteFastingPlan);

  const plan = snapshot?.userFastingPlans.find((p) => p.id === id);
  const rule = snapshot?.fastingRules.find((r) => r.id === plan?.fastingRuleId);

  const [dateInput, setDateInput] = useState(plan?.targetDate ?? '');
  const [reminders, setReminders] = useState(
    plan?.reminderSettings ?? {
      twoDaysBefore: true,
      oneDayBefore: true,
      sevenDaysBefore: false,
      suhoorReminder: false,
      fajrReminder: false,
      iftarReminder: false,
      postIftarCompletionPrompt: false,
    }
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!plan) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="পরিকল্পনা পাওয়া যায়নি" />
        <View style={styles.padded}>
          <EmptyState
            title="রোজার পরিকল্পনাটি পাওয়া যায়নি"
            description="সম্ভবত এটি মুছে ফেলা হয়েছে।"
            actionLabel="ফিরে যান"
            onAction={() => router.back()}
          />
        </View>
      </View>
    );
  }

  const handleSave = async () => {
    setErrorMsg(null);
    const res = await updateFastingPlanDatesAndReminders(plan.id, dateInput.trim(), reminders);
    if (!res.ok) {
      setErrorMsg(res.errorBn ?? 'তারিখ পরিবর্তন করা যায়নি।');
      return;
    }
    router.back();
  };

  const handleDelete = async () => {
    await deleteFastingPlan(plan.id);
    router.replace('/(tabs)/fasting?tab=plan');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="পরিকল্পনা সম্পাদনা"
        subtitle={rule?.titleBn}
        rightAction={
          <Pressable
            onPress={() => void handleDelete()}
            style={styles.headerBtn}
            accessibilityLabel="পরিকল্পনা মুছুন"
          >
            <Trash2 size={18} color={theme.primaryForeground} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {errorMsg ? <NoticeBanner variant="error" message={errorMsg} /> : null}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            নির্ধারিত তারিখ (YYYY-MM-DD)
          </Text>
          <TextInput
            value={dateInput}
            onChangeText={setDateInput}
            placeholder="YYYY-MM-DD"
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.latinMedium,
              },
            ]}
          />
          <Text style={[styles.helper, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            বর্তমান তারিখ: {formatBengaliDate(plan.targetDate)} ({getBengaliWeekday(plan.targetDate)})
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            রিমাইন্ডারসমূহ
          </Text>
          <RowSwitch
            label="২ দিন আগে"
            value={reminders.twoDaysBefore}
            onChange={(v) => setReminders((s) => ({ ...s, twoDaysBefore: v }))}
          />
          <RowSwitch
            label="১ দিন আগে"
            value={reminders.oneDayBefore}
            onChange={(v) => setReminders((s) => ({ ...s, oneDayBefore: v }))}
          />
          <RowSwitch
            label="৭ দিন আগে"
            value={reminders.sevenDaysBefore}
            onChange={(v) => setReminders((s) => ({ ...s, sevenDaysBefore: v }))}
          />
          <RowSwitch
            label="সেহরির রিমাইন্ডার"
            value={reminders.suhoorReminder}
            onChange={(v) => setReminders((s) => ({ ...s, suhoorReminder: v }))}
          />
          <RowSwitch
            label="ইফতারের রিমাইন্ডার"
            value={reminders.iftarReminder}
            onChange={(v) => setReminders((s) => ({ ...s, iftarReminder: v }))}
          />
        </View>

        <View style={styles.statusRow}>
          <Pressable
            onPress={() =>
              void updateFastingPlanStatus(plan.id, 'completed').then(() => router.back())
            }
            style={[styles.statusBtn, { borderColor: theme.success }]}
          >
            <Text style={[styles.statusBtnText, { color: theme.success, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              সম্পন্ন চিহ্নিত করুন
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              void updateFastingPlanStatus(plan.id, 'skipped').then(() => router.back())
            }
            style={[styles.statusBtn, { borderColor: theme.border }]}
          >
            <Text style={[styles.statusBtnText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              বাদ দিন
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => void handleSave()}
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.saveText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            পরিবর্তন সংরক্ষণ করুন
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function RowSwitch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.switchRow}>
      <Text style={[styles.switchLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
        {label}
      </Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: theme.border, true: theme.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  label: { fontSize: 15, lineHeight: 24 },
  input: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, minHeight: 44, fontSize: 14 },
  helper: { fontSize: 12, lineHeight: 19 },
  switchRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: 14, lineHeight: 22 },
  statusRow: { flexDirection: 'row', gap: 10 },
  statusBtn: { flex: 1, minHeight: MIN_TOUCH_TARGET, borderWidth: 1, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center' },
  statusBtnText: { fontSize: 13 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  saveBtn: { minHeight: 50, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 15 },
});

import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  CheckCircle2,
  Circle,
  Heart,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { formatBengaliDate, toBengaliDigits, toIsoDateInTimeZone } from '../../src/utils/bengali';

const TIME_LABELS: Record<string, string> = {
  morning: 'সকাল',
  evening: 'সন্ধ্যা',
  after_salah: 'নামাজের পর',
  before_sleep: 'ঘুমানোর আগে',
  after_waking: 'ঘুম থেকে উঠে',
  anytime: 'যেকোনো সময়',
};

export default function MyAmalScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const incrementAmal = useAppStore((s) => s.incrementAmalCompletion);
  const undoAmal = useAppStore((s) => s.undoAmalCompletion);
  const deleteRoutine = useAppStore((s) => s.deleteDailyRoutine);

  const todayIso = toIsoDateInTimeZone(new Date(), snapshot?.userPreferences.timezone);

  const stats = useMemo(() => {
    if (!snapshot) return null;
    const routines = snapshot.dailyRoutines.filter((r) => r.isActive);
    const todayCompletions = new Map(
      snapshot.amalCompletions
        .filter((c) => c.completionDate === todayIso)
        .map((c) => [c.routineId, c])
    );
    const completedToday = routines.filter((r) => todayCompletions.get(r.id)?.isCompleted).length;
    const recentHistory = [...snapshot.amalCompletions]
      .filter((c) => c.isCompleted)
      .sort((a, b) => b.completionDate.localeCompare(a.completionDate))
      .slice(0, 8);
    return { routines, todayCompletions, completedToday, recentHistory };
  }, [snapshot, todayIso]);

  if (!snapshot || !stats) return null;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scroll}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আমার দৈনিক আমল
          </Text>
          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            আজ সম্পন্ন: {toBengaliDigits(stats.completedToday)} / {toBengaliDigits(stats.routines.length)} • কেবল আপনার ব্যক্তিগত রেকর্ড
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/amal/edit')}
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          accessibilityLabel="নতুন আমল যোগ করুন"
        >
          <Plus size={18} color={theme.primaryForeground} />
          <Text style={[styles.addBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            নতুন
          </Text>
        </Pressable>
      </View>

      {/* Companion Shortcuts */}
      <View style={styles.shortcutRow}>
        <Pressable
          onPress={() => router.push('/tasbih')}
          style={[styles.shortcutCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Sparkles size={18} color={theme.primary} />
          <Text style={[styles.shortcutLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            ডিজিটাল তাসবিহ
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/favorites')}
          style={[styles.shortcutCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Heart size={18} color={theme.primary} />
          <Text style={[styles.shortcutLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            প্রিয় সংগ্রহ ({toBengaliDigits(snapshot.favorites.length)})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/reminders')}
          style={[styles.shortcutCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Bell size={18} color={theme.primary} />
          <Text style={[styles.shortcutLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            রিমাইন্ডার
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
        আজকের রুটিন
      </Text>

      {stats.routines.length === 0 ? (
        <EmptyState
          title="কোনো দৈনিক আমল নির্ধারিত নেই"
          description="আপনার সুবিধামতো সুন্নাহ জিকির বা ব্যক্তিগত আমলের রুটিন যোগ করুন।"
          actionLabel="নতুন আমল যোগ করুন"
          onAction={() => router.push('/amal/edit')}
        />
      ) : (
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {stats.routines.map((routine, idx) => {
            const comp = stats.todayCompletions.get(routine.id);
            const currentCount = comp?.currentCount ?? 0;
            const isDone = comp?.isCompleted ?? false;
            return (
              <View
                key={routine.id}
                style={[
                  styles.routineRow,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < stats.routines.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <Pressable
                  onPress={() => void incrementAmal(routine.id, todayIso)}
                  style={styles.routineMain}
                  accessibilityRole="button"
                >
                  {isDone ? (
                    <CheckCircle2 size={22} color={theme.success} />
                  ) : (
                    <Circle size={22} color={theme.textSecondary} />
                  )}
                  <View style={styles.routineText}>
                    <Text style={[styles.routineTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      {routine.titleBn}
                    </Text>
                    <Text style={[styles.routineMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {TIME_LABELS[routine.timeOfDay] ?? routine.timeOfDay} •{' '}
                      {toBengaliDigits(currentCount)} / {toBengaliDigits(routine.targetCount)} •{' '}
                      {routine.isSunnahPrescribed ? 'সুন্নাহ নির্ধারিত' : 'ব্যক্তিগত লক্ষ্য'}
                      {routine.reminderTimeHhmm ? ` • ${routine.reminderTimeHhmm}` : ''}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.routineActions}>
                  {currentCount > 0 ? (
                    <Pressable
                      onPress={() => void undoAmal(routine.id, todayIso)}
                      style={styles.iconBtn}
                      accessibilityLabel="এক ধাপ কমান"
                    >
                      <RotateCcw size={16} color={theme.textSecondary} />
                    </Pressable>
                  ) : null}
                  {routine.duaId ? (
                    <Pressable
                      onPress={() => router.push(`/duas/${routine.duaId}`)}
                      style={styles.iconBtn}
                      accessibilityLabel="দোয়া দেখুন"
                    >
                      <Text style={[styles.openText, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                        দেখুন
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => void deleteRoutine(routine.id)}
                    style={styles.iconBtn}
                    accessibilityLabel="আমল মুছুন"
                  >
                    <Trash2 size={16} color={theme.textMuted} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Private Completion History */}
      <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
        সাম্প্রতিক সম্পন্ন ইতিহাস (ব্যক্তিগত)
      </Text>
      {stats.recentHistory.length === 0 ? (
        <View style={[styles.emptyHistory, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            আজকের রুটিনে ট্যাপ করে আমল সম্পন্ন করলে এখানে ব্যক্তিগত ইতিহাস সংরক্ষিত হবে।
          </Text>
        </View>
      ) : (
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {stats.recentHistory.map((item, idx) => {
            const routine = snapshot.dailyRoutines.find((r) => r.id === item.routineId);
            return (
              <View
                key={item.id}
                style={[
                  styles.histRow,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < stats.recentHistory.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <Text style={[styles.histTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  {routine?.titleBn ?? 'দৈনিক আমল'}
                </Text>
                <Text style={[styles.histDate, { color: theme.success, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {formatBengaliDate(item.completionDate)} • সম্পন্ন
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  title: { fontSize: 21, lineHeight: 32 },
  sub: { fontSize: 12, lineHeight: 20 },
  addBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: RADII.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addBtnText: { fontSize: 13 },
  shortcutRow: { flexDirection: 'row', gap: 8 },
  shortcutCard: {
    flex: 1,
    minHeight: 68,
    borderWidth: 1,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 6,
  },
  shortcutLabel: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  sectionTitle: { fontSize: 16, lineHeight: 25, marginTop: 4 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  routineRow: { padding: SPACING.md, gap: 6 },
  routineMain: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH_TARGET },
  routineText: { flex: 1, gap: 2 },
  routineTitle: { fontSize: 15, lineHeight: 23 },
  routineMeta: { fontSize: 12, lineHeight: 19 },
  routineActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  iconBtn: { minWidth: 38, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  openText: { fontSize: 12 },
  emptyHistory: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg },
  histRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: 2 },
  histTitle: { fontSize: 14, lineHeight: 22 },
  histDate: { fontSize: 12, lineHeight: 19 },
});

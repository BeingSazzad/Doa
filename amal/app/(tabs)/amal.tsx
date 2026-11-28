import React, { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  CheckCircle2,
  Circle,
  Heart,
  Plus,
  Repeat,
  RotateCcw,
  Trash2,
} from 'lucide-react-native';
import { AnimatedProgress, FadeSlideIn, PressableScale } from '../../src/components/motion';
import { EmptyState } from '../../src/components/EmptyState';
import { formatHhmm12Bn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { SCALE, STAGGER } from '../../src/theme/motion';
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
  const [refreshing, setRefreshing] = useState(false);

  const todayIso = toIsoDateInTimeZone(new Date(), snapshot?.userPreferences.timezone);
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 260);
  }, []);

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

  const progressValue = stats.routines.length > 0 ? stats.completedToday / stats.routines.length : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.brandHeader,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <View style={styles.brandTextCol}>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আমার আমল
          </Text>
          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            আজ সম্পন্ন: {toBengaliDigits(stats.completedToday)} / {toBengaliDigits(stats.routines.length)} • ব্যক্তিগত রেকর্ড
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

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {/* 2x2 Companion Bento Grid */}
        <FadeSlideIn delay={STAGGER.perItem} style={styles.bentoGrid}>
          <PressableScale
            containerStyle={styles.bentoContainer}
            scaleTo={SCALE.press}
            onPress={() => router.push('/favorites')}
            style={[styles.bentoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.bentoIcon, { backgroundColor: theme.surfaceSubtle }]}>
              <Heart size={18} color={theme.primary} />
            </View>
            <Text style={[styles.bentoTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              প্রিয় দোয়া
            </Text>
            <Text style={[styles.bentoMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {toBengaliDigits(snapshot.favorites.length)}টি সংরক্ষিত
            </Text>
          </PressableScale>

          <PressableScale
            containerStyle={styles.bentoContainer}
            scaleTo={SCALE.press}
            onPress={() => router.push('/tasbih')}
            style={[styles.bentoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.bentoIcon, { backgroundColor: theme.surfaceSubtle }]}>
              <Repeat size={18} color={theme.primary} />
            </View>
            <Text style={[styles.bentoTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              ডিজিটাল তাসবিহ
            </Text>
            <Text style={[styles.bentoMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              গণনা ও জিকির
            </Text>
          </PressableScale>

          <PressableScale
            containerStyle={styles.bentoContainer}
            scaleTo={SCALE.press}
            onPress={() => router.push('/reminders')}
            style={[styles.bentoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.bentoIcon, { backgroundColor: theme.surfaceSubtle }]}>
              <Bell size={18} color={theme.primary} />
            </View>
            <Text style={[styles.bentoTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              রিমাইন্ডার
            </Text>
            <Text style={[styles.bentoMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              নামাজ ও আমল
            </Text>
          </PressableScale>

          <PressableScale
            containerStyle={styles.bentoContainer}
            scaleTo={SCALE.press}
            onPress={() => router.push('/amal/virtuous')}
            style={[styles.bentoCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.bentoIcon, { backgroundColor: theme.surfaceSubtle }]}>
              <CheckCircle2 size={18} color={theme.primary} />
            </View>
            <Text style={[styles.bentoTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              ফজিলতপূর্ণ আমল
            </Text>
            <Text style={[styles.bentoMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              জুমার দিন, জিকির ও সদকা
            </Text>
          </PressableScale>
        </FadeSlideIn>

        <View style={styles.progressHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আজকের রুটিন
          </Text>
          <Text style={[styles.progressCount, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            {toBengaliDigits(stats.completedToday)} / {toBengaliDigits(stats.routines.length)} সম্পন্ন
          </Text>
        </View>
        <AnimatedProgress
          value={progressValue}
          color={theme.primary}
          trackColor={theme.surfaceSubtle}
          height={8}
          accessibilityLabel="আজকের আমল সম্পন্নতার অগ্রগতি"
        />

        {stats.routines.length === 0 ? (
          <EmptyState
            title="কোনো দৈনিক আমল নির্ধারিত নেই"
            description="আপনার সুবিধামতো সুন্নাহ জিকির বা ব্যক্তিগত আমলের রুটিন যোগ করুন।"
            actionLabel="নতুন আমল যোগ করুন"
            onAction={() => router.push('/amal/edit')}
          />
        ) : (
          <View style={[styles.openList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                    onPress={() => {
                      if (Platform.OS !== 'web') {
                        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      void incrementAmal(routine.id, todayIso);
                    }}
                    style={styles.routineMain}
                    accessibilityRole="button"
                  >
                    {isDone ? (
                      <CheckCircle2 size={24} color={theme.success} />
                    ) : (
                      <Circle size={24} color={theme.textSecondary} />
                    )}
                    <View style={styles.routineText}>
                      <Text style={[styles.routineTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                        {routine.titleBn}
                      </Text>
                      <Text style={[styles.routineMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                        {TIME_LABELS[routine.timeOfDay] ?? routine.timeOfDay} •{' '}
                        {routine.recurrence === 'fridays' ? 'প্রতি জুমা • ' : ''}
                        {toBengaliDigits(currentCount)} / {toBengaliDigits(routine.targetCount)}
                        {routine.reminderTimeHhmm ? ` • ${formatHhmm12Bn(routine.reminderTimeHhmm)}` : ''}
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
                        <RotateCcw size={17} color={theme.textSecondary} />
                      </Pressable>
                    ) : null}
                    {routine.duaId ? (
                      <Pressable
                        onPress={() => router.push(`/duas/${routine.duaId}`)}
                        style={[styles.openPill, { backgroundColor: theme.surfaceSubtle }]}
                        accessibilityLabel="দোয়া দেখুন"
                      >
                        <Text style={[styles.openText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                          পড়ুন
                        </Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      onPress={() => void deleteRoutine(routine.id)}
                      style={styles.iconBtn}
                      accessibilityLabel="আমল মুছুন"
                    >
                      <Trash2 size={17} color={theme.textMuted} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  brandHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandTextCol: { flex: 1, minWidth: 0, gap: 2 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 20, lineHeight: 28 },
  sub: { fontSize: 12, lineHeight: 18 },
  addBtn: {
    minHeight: MIN_TOUCH_TARGET - 4,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  addBtnText: { fontSize: 13 },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  bentoContainer: {
    width: '48%',
    flexGrow: 1,
  },
  bentoCard: {
    minHeight: 90,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 3,
  },
  bentoIcon: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bentoTitle: { fontSize: 15, lineHeight: 22 },
  bentoMeta: { fontSize: 13, lineHeight: 18 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  progressCount: { fontSize: 13, lineHeight: 18 },
  sectionTitle: { fontSize: 16, lineHeight: 23 },
  openList: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  routineRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  routineMain: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH_TARGET },
  routineText: { flex: 1, minWidth: 0, gap: 2 },
  routineTitle: { fontSize: 15, lineHeight: 22 },
  routineMeta: { fontSize: 13, lineHeight: 18 },
  routineActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  openPill: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openText: { fontSize: 13, lineHeight: 18 },
  emptyHistory: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg },
  histRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: 2 },
  histTitle: { fontSize: 14, lineHeight: 21 },
  histDate: { fontSize: 13, lineHeight: 18 },
});

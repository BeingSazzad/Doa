import React, { useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { History, Plus, RotateCcw, Undo2, Vibrate } from 'lucide-react-native';
import { ArabicVerseBlock } from '../../src/components/ArabicVerseBlock';
import {
  AnimatedProgress,
  PressableScale,
  useReducedMotion,
} from '../../src/components/motion';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { DURATION, EASE, USE_NATIVE_DRIVER } from '../../src/theme/motion';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function DigitalTasbihScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const incrementTasbih = useAppStore((s) => s.incrementTasbih);
  const undoTasbih = useAppStore((s) => s.undoTasbih);
  const resetTasbih = useAppStore((s) => s.resetTasbih);
  const addCustomTasbih = useAppStore((s) => s.addCustomTasbih);

  const sessions = snapshot?.tasbihSessions ?? [];
  const [selectedId, setSelectedId] = useState<string>(sessions[0]?.id ?? '');
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customArabic, setCustomArabic] = useState('');
  const [customTarget, setCustomTarget] = useState('100');
  const reducedMotion = useReducedMotion();
  const [countPopScale] = useState(() => new Animated.Value(1));

  const activeSession = sessions.find((s) => s.id === selectedId) ?? sessions[0];
  if (!activeSession) return null;

  const progress =
    activeSession.targetCount && activeSession.targetCount > 0
      ? Math.min(1, activeSession.currentCount / activeSession.targetCount)
      : 0;

  const handleTap = async () => {
    const hitsTarget =
      activeSession.targetCount !== null &&
      activeSession.currentCount + 1 === activeSession.targetCount;

    if (hapticsEnabled && Platform.OS !== 'web') {
      if (hitsTarget) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }

    if (!reducedMotion) {
      countPopScale.setValue(1);
      Animated.sequence([
        Animated.timing(countPopScale, {
          toValue: 1.09,
          duration: DURATION.instant,
          easing: EASE.emphasis,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(countPopScale, {
          toValue: 1,
          duration: DURATION.quick,
          easing: EASE.standard,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }

    await incrementTasbih(activeSession.id);
  };

  const handleReset = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined'
          ? window.confirm('তাসবিহ রিসেট করবেন? বর্তমান গণনা ইতিহাসে সংরক্ষণ করে শূন্য করা হবে।')
          : true;
      if (ok) {
        void resetTasbih(activeSession.id, true);
      }
      return;
    }
    Alert.alert('তাসবিহ রিসেট করবেন?', 'বর্তমান গণনা ইতিহাসে সংরক্ষণ করে শূন্য করা হবে।', [
      { text: 'না', style: 'cancel' },
      {
        text: 'হ্যাঁ, রিসেট করুন',
        style: 'destructive',
        onPress: () => void resetTasbih(activeSession.id, true),
      },
    ]);
  };

  const handleCreateCustom = async () => {
    if (!customTitle.trim()) return;
    const targetNum = parseInt(customTarget, 10);
    const newId = await addCustomTasbih({
      dhikrTitleBn: customTitle,
      arabicText: customArabic,
      pronunciationBn: customTitle,
      meaningBn: 'ব্যক্তিগত জিকির',
      targetCount: Number.isFinite(targetNum) && targetNum > 0 ? targetNum : null,
    });
    setSelectedId(newId);
    setCustomTitle('');
    setCustomArabic('');
    setShowCustomForm(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="ডিজিটাল তাসবিহ"
        rightAction={
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setShowCustomForm((v) => !v)}
              style={styles.iconBtn}
              accessibilityLabel="ব্যক্তিগত জিকির যোগ করুন"
            >
              <Plus size={20} color={theme.primary} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/tasbih/history')}
              style={styles.iconBtn}
              accessibilityLabel="তাসবিহ ইতিহাস"
            >
              <History size={20} color={theme.textPrimary} />
            </Pressable>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Dhikr Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {sessions.map((s) => {
            const active = s.id === activeSession.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSelectedId(s.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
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
                  {s.dhikrTitleBn}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {showCustomForm ? (
          <View style={[styles.customBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.customHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              ব্যক্তিগত লক্ষ্য জিকির যোগ করুন
            </Text>
            <TextInput
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="জিকিরের নাম (বাংলায়)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { borderColor: theme.border, color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
            />
            <TextInput
              value={customArabic}
              onChangeText={setCustomArabic}
              placeholder="আরবি টেক্সট (ঐচ্ছিক)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { borderColor: theme.border, color: theme.textPrimary, fontFamily: FONT_FAMILIES.arabicRegular }]}
            />
            <TextInput
              value={customTarget}
              onChangeText={setCustomTarget}
              keyboardType="number-pad"
              placeholder="লক্ষ্য সংখ্যা (যেমন 100)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { borderColor: theme.border, color: theme.textPrimary, fontFamily: FONT_FAMILIES.latinMedium }]}
            />
            <Pressable
              onPress={() => void handleCreateCustom()}
              style={[styles.saveCustomBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.saveCustomText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                যোগ করুন
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Dhikr Display */}
        <ArabicVerseBlock arabicText={activeSession.arabicText} compact />

        <View style={styles.metaBlock}>
          <Text style={[styles.meaning, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            {activeSession.pronunciationBn} — {activeSession.meaningBn}
          </Text>
          <Text style={[styles.ref, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {activeSession.referenceBn} •{' '}
            {activeSession.isSunnahTarget ? 'সুন্নাহ প্রমাণিত সংখ্যা' : 'ব্যক্তিগত লক্ষ্য'}
          </Text>
        </View>

        {/* Progress Bar */}
        {activeSession.targetCount ? (
          <View style={styles.progressWrap}>
            <AnimatedProgress
              value={progress}
              color={theme.primary}
              trackColor={theme.surfaceSubtle}
              height={8}
              accessibilityLabel="তাসবিহ লক্ষ্য অগ্রগতি"
            />
            <Text style={[styles.progressLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              লক্ষ্য: {toBengaliDigits(activeSession.currentCount)} / {toBengaliDigits(activeSession.targetCount)}
            </Text>
          </View>
        ) : null}

        {/* Ergonomic Large Tap Zone */}
        <PressableScale
          onPress={() => void handleTap()}
          accessibilityRole="button"
          accessibilityLabel="তাসবিহ গণনা করতে ট্যাপ করুন"
          style={[
            styles.tapZone,
            {
              backgroundColor: theme.surface,
              borderColor: theme.primary,
            },
          ]}
        >
          <Animated.Text
            style={[
              styles.countBig,
              {
                color: theme.primary,
                fontFamily: FONT_FAMILIES.bengaliBold,
                transform: [{ scale: countPopScale }],
              },
            ]}
          >
            {toBengaliDigits(activeSession.currentCount)}
          </Animated.Text>
          <Text style={[styles.tapHint, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            গণনা করতে এখানে ট্যাপ করুন
          </Text>
        </PressableScale>

        {/* Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => void undoTasbih(activeSession.id)}
            style={[styles.ctrlBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Undo2 size={18} color={theme.textPrimary} />
            <Text style={[styles.ctrlText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              পেছনে
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setHapticsEnabled((v) => !v)}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: hapticsEnabled ? theme.surfaceSubtle : theme.surface,
                borderColor: hapticsEnabled ? theme.primary : theme.border,
              },
            ]}
          >
            <Vibrate size={18} color={hapticsEnabled ? theme.primary : theme.textSecondary} />
            <Text
              style={[
                styles.ctrlText,
                {
                  color: hapticsEnabled ? theme.primary : theme.textSecondary,
                  fontFamily: FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              কম্পন
            </Text>
          </Pressable>

          <Pressable
            onPress={handleReset}
            style={[styles.ctrlBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <RotateCcw size={18} color={theme.error} />
            <Text style={[styles.ctrlText, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              রিসেট
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  chipRow: { gap: SPACING.sm },
  chip: { minHeight: MIN_TOUCH_TARGET, paddingHorizontal: 14, borderRadius: RADII.sm, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 13, lineHeight: 20 },
  customBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.md, gap: 8 },
  customHeading: { fontSize: 14 },
  input: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, minHeight: 44, fontSize: 14 },
  saveCustomBtn: { minHeight: MIN_TOUCH_TARGET, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center' },
  saveCustomText: { fontSize: 14 },
  metaBlock: { gap: 4, alignItems: 'center' },
  meaning: { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  ref: { fontSize: 12, lineHeight: 19, textAlign: 'center' },
  progressWrap: { gap: 4 },
  progressLabel: { fontSize: 12, textAlign: 'center' },
  tapZone: {
    minHeight: 220,
    borderWidth: 2,
    borderRadius: RADII.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 4,
  },
  countBig: { fontSize: 60, lineHeight: 74 },
  tapHint: { fontSize: 13, lineHeight: 20 },
  controlsRow: { flexDirection: 'row', gap: SPACING.sm },
  ctrlBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ctrlText: { fontSize: 13 },
});

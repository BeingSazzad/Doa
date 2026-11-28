import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Download, Pause, Play, Repeat, RotateCcw, Trash2 } from 'lucide-react-native';
import { ArabicVerseBlock } from '../src/components/ArabicVerseBlock';
import { EmptyState } from '../src/components/EmptyState';
import { NoticeBanner } from '../src/components/NoticeBanner';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { getAudioAssetForDua, getDuaById } from '../src/repositories/AmalRepository';
import { useAppStore } from '../src/stores/useAppStore';
import { useAudioStore, type PlaybackSpeed } from '../src/stores/useAudioStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';
import { formatDurationMs, toBengaliDigits } from '../src/utils/bengali';

const SPEEDS: PlaybackSpeed[] = [0.5, 0.75, 1.0];
const REPEAT_TARGETS: { value: number; label: string }[] = [
  { value: 1, label: '১ বার' },
  { value: 3, label: '৩ বার' },
  { value: 7, label: '৭ বার' },
  { value: 0, label: 'চলমান' },
];

export default function FullAudioPlayerScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const modalSafeStyle = {
    paddingTop: insets.top > 0 ? insets.top + 6 : 6,
    paddingBottom: insets.bottom > 0 ? insets.bottom + 6 : 10,
    paddingLeft: insets.left,
    paddingRight: insets.right,
  };
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const downloadAudioAsset = useAppStore((s) => s.downloadAudioAsset);
  const deleteAudioDownload = useAppStore((s) => s.deleteAudioDownload);

  const {
    currentDuaId,
    isPlaying,
    isBuffering,
    positionMs,
    durationMs,
    playbackRate,
    repeatEnabled,
    repeatTarget,
    repeatCompleted,
    errorMessage,
    togglePlayPause,
    seekTo,
    setPlaybackRate,
    toggleRepeat,
    setRepeatTarget,
  } = useAudioStore();

  const [downloadBusy, setDownloadBusy] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!snapshot || !currentDuaId) {
    return (
      <View style={[styles.root, modalSafeStyle, { backgroundColor: theme.background }]}>
        <ScreenHeader title="অডিও প্লেয়ার" />
        <View style={styles.padded}>
          <EmptyState
            title="কোনো অডিও চালু নেই"
            description="যেকোনো কুরআনিক দোয়ার পাশে থাকা প্লে বাটনে চাপ দিলে এখান থেকে পূর্ণ প্লেয়ার নিয়ন্ত্রণ করতে পারবেন।"
            actionLabel="কুরআনিক দোয়া দেখুন"
            onAction={() => router.replace('/duas/quranic')}
          />
        </View>
      </View>
    );
  }

  const dua = getDuaById(snapshot, currentDuaId, contentMode);
  const asset = dua ? getAudioAssetForDua(snapshot, dua) : null;
  const downloaded = snapshot.audioDownloads.find((d) => d.audioId === asset?.id);

  const handleDownload = async () => {
    if (!asset) return;
    setDownloadError(null);
    setDownloadBusy(true);
    try {
      await downloadAudioAsset(asset);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'ডাউনলোড করা যায়নি।');
    } finally {
      setDownloadBusy(false);
    }
  };

  const progressPct = durationMs > 0 ? Math.min(100, Math.round((positionMs / durationMs) * 100)) : 0;

  return (
    <View style={[styles.root, modalSafeStyle, { backgroundColor: theme.background }]}>
      <ScreenHeader title="অডিও প্লেয়ার" subtitle={asset?.reciterNameBn} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {dua ? (
          <>
            <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {dua.titleBn}
            </Text>
            <ArabicVerseBlock arabicText={dua.arabicText} />
          </>
        ) : null}

        {errorMessage ? <NoticeBanner variant="error" message={errorMessage} /> : null}
        {downloadError ? <NoticeBanner variant="warning" message={downloadError} /> : null}

        {/* Progress & Seek */}
        <View style={[styles.playerBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.track, { backgroundColor: theme.surfaceSubtle }]}>
            <View style={[styles.trackFill, { backgroundColor: theme.primary, width: `${progressPct}%` }]} />
          </View>
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.latinMedium }]}>
              {formatDurationMs(positionMs)}
            </Text>
            <Text style={[styles.timeText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.latinMedium }]}>
              {formatDurationMs(durationMs)}
            </Text>
          </View>

          <View style={styles.mainControls}>
            <Pressable
              onPress={() => void seekTo(0)}
              style={[styles.secondaryCtrl, { borderColor: theme.border }]}
              accessibilityLabel="শুরু থেকে শুনুন"
            >
              <RotateCcw size={20} color={theme.textPrimary} />
            </Pressable>

            <Pressable
              onPress={togglePlayPause}
              style={[styles.playBtn, { backgroundColor: theme.primary }]}
              accessibilityLabel={isPlaying ? 'বিরতি' : 'চালু করুন'}
            >
              {isPlaying ? (
                <Pause size={26} color={theme.primaryForeground} />
              ) : (
                <Play size={26} color={theme.primaryForeground} />
              )}
            </Pressable>

            <Pressable
              onPress={toggleRepeat}
              style={[
                styles.secondaryCtrl,
                {
                  borderColor: repeatEnabled ? theme.primary : theme.border,
                  backgroundColor: repeatEnabled ? theme.surfaceSubtle : 'transparent',
                },
              ]}
              accessibilityLabel="পুনরাবৃত্তি টগল"
            >
              <Repeat size={20} color={repeatEnabled ? theme.primary : theme.textPrimary} />
            </Pressable>
          </View>

          {isBuffering ? (
            <Text style={[styles.statusNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              লোড হচ্ছে...
            </Text>
          ) : repeatEnabled ? (
            <Text style={[styles.statusNote, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              পুনরাবৃত্তি সক্রিয় • সম্পন্ন: {toBengaliDigits(repeatCompleted)} বার
            </Text>
          ) : null}
        </View>

        {/* Playback Speed */}
        <View style={[styles.optionBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.optTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            তেলাওয়াতের গতি (Speed)
          </Text>
          <View style={styles.chipRow}>
            {SPEEDS.map((sp) => {
              const active = playbackRate === sp;
              return (
                <Pressable
                  key={sp}
                  onPress={() => setPlaybackRate(sp)}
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
                        fontFamily: FONT_FAMILIES.latinSemiBold,
                      },
                    ]}
                  >
                    {sp}x
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.optTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold, marginTop: 8 }]}>
            শোনার পুনরাবৃত্তি (Listening Repeat)
          </Text>
          <View style={styles.chipRow}>
            {REPEAT_TARGETS.map((rt) => {
              const active = repeatTarget === rt.value;
              return (
                <Pressable
                  key={rt.value}
                  onPress={() => setRepeatTarget(rt.value)}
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
                    {rt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Offline Download */}
        {asset ? (
          <View style={[styles.optionBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.optTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              অফলাইন অডিও সংরক্ষণ
            </Text>
            {downloaded ? (
              <View style={styles.dlRow}>
                <Text style={[styles.dlText, { color: theme.success, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  অফলাইনে সংরক্ষিত রয়েছে
                </Text>
                <Pressable
                  onPress={() => void deleteAudioDownload(asset.id)}
                  style={[styles.dlBtn, { borderColor: theme.error }]}
                >
                  <Trash2 size={16} color={theme.error} />
                  <Text style={[styles.dlBtnText, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                    মুছুন
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                disabled={downloadBusy}
                onPress={() => void handleDownload()}
                style={[
                  styles.dlBtn,
                  {
                    borderColor: theme.primary,
                    opacity: downloadBusy ? 0.6 : 1,
                  },
                ]}
              >
                <Download size={16} color={theme.primary} />
                <Text numberOfLines={1} style={[styles.dlBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  {downloadBusy ? 'ডাউনলোড হচ্ছে...' : 'অফলাইনে ডাউনলোড'}
                </Text>
              </Pressable>
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 19, lineHeight: 30 },
  playerBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.md },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  trackFill: { height: 6 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { fontSize: 12 },
  mainControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  secondaryCtrl: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusNote: { fontSize: 12, textAlign: 'center', lineHeight: 19 },
  optionBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  optTitle: { fontSize: 14, lineHeight: 22 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13 },
  dlRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dlText: { fontSize: 13, lineHeight: 20 },
  dlBtn: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dlBtnText: { fontSize: 13, lineHeight: 20 },
});

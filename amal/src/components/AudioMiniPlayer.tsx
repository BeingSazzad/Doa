import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Pause, Play, X } from 'lucide-react-native';
import { useAudioStore } from '../stores/useAudioStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { formatDurationMs } from '../utils/bengali';

export function AudioMiniPlayer() {
  const router = useRouter();
  const theme = useTheme();
  const {
    currentDuaId,
    titleBn,
    reciterNameBn,
    isPlaying,
    positionMs,
    durationMs,
    errorMessage,
    togglePlayPause,
    stop,
  } = useAudioStore();

  if (!currentDuaId) return null;

  const progress = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={[styles.progressTrack, { backgroundColor: theme.surfaceSubtle }]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: theme.primary, width: `${Math.round(progress * 100)}%` },
          ]}
        />
      </View>

      <View style={styles.innerRow}>
        <Pressable
          onPress={() => router.push('/audio-player')}
          style={styles.textBlock}
          accessibilityRole="button"
          accessibilityLabel="পূর্ণ অডিও প্লেয়ার খুলুন"
        >
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            {titleBn ?? 'দোয়া অডিও'}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.subtitle,
              {
                color: errorMessage ? theme.error : theme.textSecondary,
                fontFamily: FONT_FAMILIES.bengaliRegular,
              },
            ]}
          >
            {errorMessage
              ? errorMessage
              : `${reciterNameBn ?? ''} • ${formatDurationMs(positionMs)} / ${formatDurationMs(durationMs)}`}
          </Text>
        </Pressable>

        <View style={styles.controls}>
          {!errorMessage ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'বিরতি' : 'চালু করুন'}
              onPress={togglePlayPause}
              style={[styles.ctrlBtn, { backgroundColor: theme.primary }]}
            >
              {isPlaying ? (
                <Pause size={18} color={theme.primaryForeground} />
              ) : (
                <Play size={18} color={theme.primaryForeground} />
              )}
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="অডিও বন্ধ করুন"
            onPress={() => void stop()}
            style={styles.closeBtn}
          >
            <X size={18} color={theme.textSecondary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  progressTrack: {
    height: 2,
    width: '100%',
  },
  progressFill: {
    height: 2,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    gap: 8,
    minHeight: 56,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 11,
    lineHeight: 17,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctrlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: MIN_TOUCH_TARGET - 4,
    height: MIN_TOUCH_TARGET - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

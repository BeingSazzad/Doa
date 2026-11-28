import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Heart, Pause, Play, Volume2 } from 'lucide-react-native';
import { useAudioStore } from '../stores/useAudioStore';
import { useAppStore } from '../stores/useAppStore';
import { getAudioAssetForDua, getEvidencesForIds } from '../repositories/AmalRepository';
import type { Dua } from '../types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toBengaliDigits } from '../utils/bengali';

interface DuaListItemProps {
  dua: Dua;
  onPress: () => void;
  showDivider?: boolean;
}

export function DuaListItem({ dua, onPress, showDivider = true }: DuaListItemProps) {
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const isFav = snapshot?.favorites.some((f) => f.duaId === dua.id) ?? false;
  const evidences = snapshot ? getEvidencesForIds(snapshot, dua.evidenceIds) : [];
  const primaryEv = evidences[0];
  const shortRef = primaryEv
    ? primaryEv.sourceType === 'quran'
      ? `${primaryEv.surahName ?? ''} (${toBengaliDigits(primaryEv.surahNumber ?? '')}:${toBengaliDigits(primaryEv.ayahNumber ?? '')})`
      : `${primaryEv.sourceName}${primaryEv.hadithNumber ? ` ${toBengaliDigits(primaryEv.hadithNumber)}` : ''}`
    : '';

  const audioAsset = snapshot ? getAudioAssetForDua(snapshot, dua) : null;
  const downloaded = snapshot?.audioDownloads.find((d) => d.audioId === audioAsset?.id);
  const isThisPlaying = currentDuaId === dua.id && isPlaying;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: showDivider ? 1 : 0,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.content,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
          ]}
        >
          {dua.titleBn}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.ref,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          {shortRef}
        </Text>
      </Pressable>

      <View style={styles.actions}>
        {audioAsset ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isThisPlaying ? 'বিরতি দিন' : 'অডিও শুনুন'}
            onPress={() => void playDua(dua, audioAsset, downloaded)}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: isThisPlaying
                  ? theme.primary
                  : pressed
                    ? theme.surfaceSubtle
                    : theme.background,
                borderColor: theme.border,
                borderWidth: 1,
              },
            ]}
          >
            {isThisPlaying ? (
              <Pause size={18} color={theme.primaryForeground} />
            ) : (
              <Play size={18} color={theme.primary} />
            )}
          </Pressable>
        ) : (
          <View style={styles.noAudioHint} accessibilityLabel="অডিও নেই">
            <Volume2 size={15} color={theme.textMuted} />
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয়তে রাখুন'}
          onPress={() => void toggleFavorite(dua.id)}
          style={({ pressed }) => [
            styles.iconBtn,
            { backgroundColor: pressed ? theme.surfaceSubtle : 'transparent' },
          ]}
        >
          <Heart
            size={20}
            color={isFav ? theme.primary : theme.textSecondary}
            fill={isFav ? theme.primary : 'none'}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    minHeight: 68,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    lineHeight: 24,
  },
  ref: {
    fontSize: 12,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noAudioHint: {
    width: 32,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.45,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Heart, Pause, Play } from 'lucide-react-native';
import { useAudioStore } from '../stores/useAudioStore';
import { useAppStore } from '../stores/useAppStore';
import { getAudioAssetForDua, getEvidencesForIds } from '../repositories/AmalRepository';
import type { Dua } from '../types/domain';
import { getCategoryBadgeStyle, renderCategoryIcon } from '../theme/categoryVisuals';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toBengaliDigits } from '../utils/bengali';

interface DuaListItemProps {
  dua: Dua;
  onPress: () => void;
  showDivider?: boolean;
  cardMode?: boolean;
  badgeIndex?: number;
}

export function DuaListItem({
  dua,
  onPress,
  showDivider = true,
  cardMode = false,
  badgeIndex = 0,
}: DuaListItemProps) {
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
      : `${primaryEv.sourceName}${primaryEv.hadithNumber ? ` • ${toBengaliDigits(primaryEv.hadithNumber)}` : ''}`
    : '';

  const category = snapshot?.categories.find((c) => c.id === dua.categoryIds[0]);
  const badgeStyle = getCategoryBadgeStyle(badgeIndex);
  const badgeBg = theme.mode === 'dark' ? badgeStyle.bgDark : badgeStyle.bgLight;

  const audioAsset = snapshot ? getAudioAssetForDua(snapshot, dua) : null;
  const downloaded = snapshot?.audioDownloads.find((d) => d.audioId === audioAsset?.id);
  const isThisPlaying = currentDuaId === dua.id && isPlaying;

  return (
    <View
      style={[
        styles.row,
        cardMode && styles.cardRow,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderBottomColor: theme.border,
          borderBottomWidth: cardMode ? 1 : showDivider ? 1 : 0,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.contentPress,
          { opacity: pressed ? 0.72 : 1 },
        ]}
      >
        <View style={[styles.badgeCircle, { backgroundColor: badgeBg }]}>
          {renderCategoryIcon(category?.iconName ?? 'BookOpen', badgeStyle.tint, 18)}
        </View>
        <View style={styles.textCol}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            {dua.titleBn}
          </Text>
          {shortRef ? (
            <Text
              numberOfLines={1}
              style={[
                styles.ref,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
              ]}
            >
              {shortRef}
            </Text>
          ) : null}
        </View>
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
              <Pause size={16} color={theme.primaryForeground} />
            ) : (
              <Play size={16} color={theme.primary} />
            )}
          </Pressable>
        ) : null}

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
            size={18}
            color={isFav ? theme.primary : theme.textSecondary}
            fill={isFav ? theme.primary : 'none'}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="বিস্তারিত দেখুন"
          onPress={onPress}
          style={styles.chevronHit}
        >
          <ChevronRight size={18} color={theme.textMuted} />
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
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    minHeight: 64,
  },
  cardRow: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  contentPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  badgeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14,
    lineHeight: 22,
  },
  ref: {
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: 38,
    height: MIN_TOUCH_TARGET - 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronHit: {
    width: 24,
    height: MIN_TOUCH_TARGET - 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

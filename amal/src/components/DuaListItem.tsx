import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  BookMarked,
  BookOpen,
  ChevronRight,
  Compass,
  HandHeart,
  Heart,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react-native';
import { useAudioStore } from '../stores/useAudioStore';
import { useAppStore } from '../stores/useAppStore';
import { getAudioAssetForDua, getEvidencesForIds } from '../repositories/AmalRepository';
import type { Dua, IslamicContentType } from '../types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toBengaliDigits } from '../utils/bengali';

interface DuaListItemProps {
  dua: Dua;
  onPress: () => void;
  showDivider?: boolean;
  badgeLabel?: string;
}

function renderContentTypeIcon(contentType: IslamicContentType | undefined, color: string) {
  switch (contentType) {
    case 'quran_amal':
      return <BookOpen size={17} color={color} />;
    case 'dhikr':
      return <Sparkles size={17} color={color} />;
    case 'social_deed':
      return <HandHeart size={17} color={color} />;
    case 'action':
      return <Compass size={17} color={color} />;
    default:
      return <BookMarked size={17} color={color} />;
  }
}

export function DuaListItem({
  dua,
  onPress,
  showDivider = true,
  badgeLabel,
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
        style={({ pressed }) => [styles.contentPress, { opacity: pressed ? 0.72 : 1 }]}
      >
        <View style={[styles.typeBadge, { backgroundColor: theme.surfaceSubtle }]}>
          {renderContentTypeIcon(dua.contentType, theme.primary)}
        </View>
        <View style={styles.textCol}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.title,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            {dua.titleBn}
          </Text>
          <View style={styles.metaRow}>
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
            {badgeLabel ? (
              <Text
                style={[
                  styles.kindTag,
                  {
                    color: theme.primary,
                    backgroundColor: theme.surfaceSubtle,
                    fontFamily: FONT_FAMILIES.bengaliMedium,
                  },
                ]}
              >
                {badgeLabel}
              </Text>
            ) : null}
          </View>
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
              <Pause size={15} color={theme.primaryForeground} />
            ) : (
              <Play size={15} color={theme.primary} />
            )}
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয়তে রাখুন'}
          onPress={() => {
            if (Platform.OS !== 'web') {
              void Haptics.selectionAsync();
            }
            void toggleFavorite(dua.id);
          }}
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
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    minHeight: 62,
  },
  contentPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  typeBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  ref: {
    fontSize: 13,
    lineHeight: 18,
  },
  kindTag: {
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: 38,
    height: MIN_TOUCH_TARGET - 8,
    borderRadius: 19,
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

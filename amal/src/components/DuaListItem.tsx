import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ChevronRight,
  HandHeart,
} from 'lucide-react-native';
import {
  DuaHandsIcon,
  LanternFanoosIcon,
  QuranRehalIcon,
  TasbihBeadsIcon,
} from './IslamicIcons';
import type { Dua, IslamicContentType } from '../types/domain';
import { FONT_FAMILIES, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

interface DuaListItemProps {
  dua: Dua;
  onPress: () => void;
  showDivider?: boolean;
  badgeLabel?: string;
}

function renderContentTypeIcon(contentType: IslamicContentType | undefined, color: string) {
  switch (contentType) {
    case 'quran_amal':
      return <QuranRehalIcon size={17} color={color} />;
    case 'dhikr':
      return <TasbihBeadsIcon size={17} color={color} />;
    case 'social_deed':
      return <HandHeart size={17} color={color} />;
    case 'action':
      return <LanternFanoosIcon size={17} color={color} />;
    default:
      return <DuaHandsIcon size={17} color={color} />;
  }
}

export function DuaListItem({
  dua,
  onPress,
  showDivider = true,
  badgeLabel,
}: DuaListItemProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dua.titleBn}
      android_ripple={{ color: theme.surfaceSubtle }}
      style={[
        styles.row,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: showDivider ? 1 : 0,
        },
      ]}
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
      </View>

      {badgeLabel ? (
        <Text
          numberOfLines={1}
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

      <ChevronRight size={18} color={theme.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 3,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    minHeight: 54,
  },
  typeBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    lineHeight: 22,
  },
  kindTag: {
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.sm,
    overflow: 'hidden',
    flexShrink: 0,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES, RADII, SPACING } from '../theme/tokens';
import { useArabicFontSize, useTheme } from '../theme/useTheme';

interface ArabicVerseBlockProps {
  arabicText: string;
  compact?: boolean;
}

export function ArabicVerseBlock({ arabicText, compact = false }: ArabicVerseBlockProps) {
  const theme = useTheme();
  const fontSize = useArabicFontSize();
  const effectiveSize = compact ? Math.max(20, fontSize - 4) : fontSize;

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Text
        selectable
        style={[
          styles.arabic,
          {
            color: theme.textPrimary,
            fontFamily: FONT_FAMILIES.arabicRegular,
            fontSize: effectiveSize,
            lineHeight: Math.round(effectiveSize * 1.9),
          },
        ]}
      >
        {arabicText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  arabic: {
    textAlign: 'right',
    writingDirection: 'rtl',
    letterSpacing: 0,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Copy } from 'lucide-react-native';
import { FONT_FAMILIES, RADII, SPACING } from '../theme/tokens';
import { useArabicFontSize, useTheme } from '../theme/useTheme';

interface ArabicVerseBlockProps {
  arabicText: string;
  compact?: boolean;
  onCopy?: () => void;
  copied?: boolean;
}

export function ArabicVerseBlock({
  arabicText,
  compact = false,
  onCopy,
  copied = false,
}: ArabicVerseBlockProps) {
  const theme = useTheme();
  const fontSize = useArabicFontSize();
  const effectiveSize = compact ? Math.max(17, fontSize - 3) : Math.max(18, Math.min(28, fontSize));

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
            lineHeight: Math.round(effectiveSize * 1.65),
          },
        ]}
      >
        {arabicText}
      </Text>
      {onCopy ? (
        <View style={styles.footerRow}>
          <Pressable
            onPress={onCopy}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="আরবি দোয়া কপি করুন"
            android_ripple={{ color: theme.surfaceSubtle }}
            style={[
              styles.copyChip,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
              },
            ]}
          >
            {copied ? (
              <Check size={14} color={theme.success} />
            ) : (
              <Copy size={14} color={theme.primary} />
            )}
            <Text
              style={[
                styles.copyLabel,
                {
                  color: copied ? theme.success : theme.primary,
                  fontFamily: FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              {copied ? 'কপি হয়েছে' : 'কপি'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md + 2,
    paddingBottom: SPACING.sm + 2,
  },
  arabic: {
    textAlign: 'center',
    writingDirection: 'rtl',
    letterSpacing: 0,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: SPACING.sm,
  },
  copyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  copyLabel: {
    fontSize: 12,
    lineHeight: 18,
  },
});

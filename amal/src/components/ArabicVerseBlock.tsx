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
  const effectiveSize = compact ? Math.max(22, fontSize - 4) : Math.max(28, Math.min(34, fontSize + 2));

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
            lineHeight: Math.round(effectiveSize * 2.05),
          },
        ]}
      >
        {arabicText}
      </Text>
      {onCopy ? (
        <View style={styles.footerRow}>
          <Pressable
            onPress={onCopy}
            accessibilityRole="button"
            accessibilityLabel="আরবি দোয়া কপি করুন"
            style={({ pressed }) => [
              styles.copyChip,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : theme.background,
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
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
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

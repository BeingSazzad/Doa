import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text
        style={[
          styles.title,
          { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.desc,
          { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
        ]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={[styles.btn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text
            numberOfLines={1}
            style={[
              styles.btnText,
              { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  btn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  btnText: {
    fontSize: 14,
    lineHeight: 22,
  },
});

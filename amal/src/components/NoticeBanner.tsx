import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react-native';
import { FONT_FAMILIES, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

interface NoticeBannerProps {
  variant?: 'info' | 'warning' | 'success' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

export function NoticeBanner({
  variant = 'info',
  message,
  actionLabel,
  onAction,
  onDismiss,
}: NoticeBannerProps) {
  const theme = useTheme();
  const color =
    variant === 'warning'
      ? theme.warning
      : variant === 'success'
        ? theme.success
        : variant === 'error'
          ? theme.error
          : theme.primary;

  const Icon =
    variant === 'warning' || variant === 'error'
      ? AlertCircle
      : variant === 'success'
        ? CheckCircle2
        : Info;

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: theme.surface,
          borderColor: color,
        },
      ]}
    >
      <Icon size={18} color={color} style={styles.icon} />
      <View style={styles.body}>
        <Text
          style={[
            styles.text,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          {message}
        </Text>
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} style={styles.actionBtn}>
            <Text
              numberOfLines={1}
              style={[
                styles.actionText,
                { color, fontFamily: FONT_FAMILIES.bengaliSemiBold },
              ]}
            >
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="বন্ধ করুন"
          onPress={onDismiss}
          style={styles.dismissBtn}
        >
          <X size={16} color={theme.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 10,
  },
  icon: {
    marginTop: 2,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  text: {
    fontSize: 13,
    lineHeight: 21,
  },
  actionBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 13,
    lineHeight: 20,
  },
  dismissBtn: {
    padding: 4,
  },
});

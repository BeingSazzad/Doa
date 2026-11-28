import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  tone?: 'brand' | 'surface';
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  rightAction,
  tone = 'surface',
}: ScreenHeaderProps) {
  const router = useRouter();
  const theme = useTheme();
  const isBrand = tone === 'brand';
  const fg = isBrand ? theme.primaryForeground : theme.textPrimary;
  const subFg = isBrand ? theme.primaryForeground : theme.textSecondary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isBrand ? theme.primary : theme.background,
          borderBottomColor: isBrand ? theme.primary : theme.border,
        },
      ]}
    >
      <View style={styles.leftRow}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="পিছনে যান"
            hitSlop={8}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            android_ripple={{ color: isBrand ? 'rgba(255, 255, 255, 0.24)' : theme.border, borderless: true }}
            style={[
              styles.backBtn,
              {
                backgroundColor: isBrand ? 'rgba(255, 255, 255, 0.14)' : theme.surfaceSubtle,
              },
            ]}
          >
            <ArrowLeft size={20} color={fg} />
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              { color: fg, fontFamily: FONT_FAMILIES.bengaliBold },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[
                styles.subtitle,
                { color: subFg, opacity: isBrand ? 0.85 : 1, fontFamily: FONT_FAMILIES.bengaliRegular },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? <View style={styles.rightSlot}>{rightAction}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm + 3,
    paddingBottom: SPACING.sm + 2,
    borderBottomWidth: 1,
    minHeight: 60,
    gap: SPACING.sm,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: SPACING.md,
  },
  backBtn: {
    width: MIN_TOUCH_TARGET - 4,
    height: MIN_TOUCH_TARGET - 4,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 18,
    lineHeight: 27,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
});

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
  variant?: 'emerald' | 'surface';
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  rightAction,
  variant = 'emerald',
}: ScreenHeaderProps) {
  const router = useRouter();
  const theme = useTheme();
  const isEmerald = variant === 'emerald';
  const headerBg = isEmerald ? '#0E533A' : theme.background;
  const fgColor = isEmerald ? '#FFFFFF' : theme.textPrimary;
  const subColor = isEmerald ? 'rgba(255,255,255,0.78)' : theme.textSecondary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: headerBg,
          borderBottomColor: isEmerald ? '#0A402C' : theme.border,
        },
      ]}
    >
      <View style={styles.leftRow}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="পিছনে যান"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: pressed
                  ? isEmerald
                    ? 'rgba(255,255,255,0.14)'
                    : theme.surfaceSubtle
                  : 'transparent',
              },
            ]}
          >
            <ArrowLeft size={22} color={fgColor} />
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              { color: fgColor, fontFamily: FONT_FAMILIES.bengaliBold },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[
                styles.subtitle,
                { color: subColor, fontFamily: FONT_FAMILIES.bengaliRegular },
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
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    minHeight: 58,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  backBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});

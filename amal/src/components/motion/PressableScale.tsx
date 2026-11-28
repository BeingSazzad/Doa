import React, { useCallback, useState } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { DURATION, EASE, SCALE, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Layout style for the outer Pressable wrapper (e.g. flex or width in grids). */
  containerStyle?: StyleProp<ViewStyle>;
  /** How far to shrink on press. Defaults to SCALE.press (0.97). */
  scaleTo?: number;
  /** Press-in duration. Press-out always uses `quick` so release feels snappy. */
  duration?: number;
}

/**
 * Pressable with tactile scale feedback.
 *
 * Use for: primary buttons, FAB, tasbih tap ring, cards that navigate.
 * Do not use for: rows inside a FlatList (scroll would trigger it constantly),
 * text links, or anything where scale would shift a sibling's layout.
 */
export function PressableScale({
  children,
  style,
  containerStyle,
  scaleTo = SCALE.press,
  duration = DURATION.instant,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const reduced = useReducedMotion();

  const animateTo = useCallback(
    (toValue: number, ms: number) => {
      if (reduced) return;
      Animated.timing(scale, {
        toValue,
        duration: ms,
        easing: EASE.standard,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    },
    [reduced, scale]
  );

  return (
    <Pressable
      {...rest}
      style={containerStyle}
      disabled={disabled}
      onPressIn={(event) => {
        animateTo(scaleTo, duration);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateTo(1, DURATION.quick);
        onPressOut?.(event);
      }}
    >
      <Animated.View
        style={[style, { transform: [{ scale }] }, disabled ? styles.disabled : null]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = {
  disabled: { opacity: 0.55 },
} as const;

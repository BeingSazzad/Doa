import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleProp, View, ViewStyle } from 'react-native';
import { DURATION, EASE, clamp01 } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface AnimatedProgressProps {
  /** 0 → 1. Values outside the range are clamped. */
  value: number;
  color: string;
  trackColor: string;
  height?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/**
 * Progress bar that animates its fill instead of snapping.
 *
 * Used for: amal completion (0/3 → 3/3), tasbih target progress,
 * fasting plan completion, onboarding step indicator.
 *
 * Width cannot use the native driver — that is expected and handled here.
 */
export function AnimatedProgress({
  value,
  color,
  trackColor,
  height = 6,
  duration = DURATION.slow,
  style,
  accessibilityLabel,
}: AnimatedProgressProps) {
  const reduced = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useRef(new Animated.Value(clamp01(value))).current;

  useEffect(() => {
    const target = clamp01(value);
    if (reduced) {
      progress.setValue(target);
      return;
    }

    Animated.timing(progress, {
      toValue: target,
      duration,
      easing: EASE.enter,
      useNativeDriver: false,
    }).start();
  }, [value, duration, progress, reduced]);

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, trackWidth],
  });

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp01(value) * 100) }}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={[
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={{ width, height, borderRadius: height / 2, backgroundColor: color }}
      />
    </View>
  );
}

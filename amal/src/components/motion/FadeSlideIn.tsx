import React, { useEffect, useState } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { DURATION, EASE, OFFSET, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface FadeSlideInProps {
  children: React.ReactNode;
  /** Delay in ms. Use STAGGER.perItem * index for list rows. */
  delay?: number;
  duration?: number;
  /** Vertical travel distance. Keep small on mobile (8–16px). */
  offsetY?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Enter animation for content that appears after a screen is already mounted:
 * list rows, cards, empty states, inline notices.
 *
 * Rule of thumb: animate the container, never every text node.
 * Content is visible in its final position when reduced motion is on.
 */
export function FadeSlideIn({
  children,
  delay = 0,
  duration = DURATION.base,
  offsetY = OFFSET.enterY,
  style,
}: FadeSlideInProps) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }

    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: EASE.enter,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [delay, duration, progress, reduced]);

  const opacity = progress;
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offsetY, 0],
  });

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

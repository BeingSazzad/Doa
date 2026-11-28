import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Reads the OS "reduce motion" setting and keeps it in sync.
 *
 * When this returns true, every motion primitive in `src/components/motion/`
 * renders its *final* state immediately and skips the animation. Content is
 * never hidden — only the movement is dropped.
 *
 * DESIGN-SYSTEM.md §4: "Respect AccessibilityInfo.isReduceMotionEnabled() and
 * disable non-essential transitions when enabled."
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setReduced(Boolean(value));
      })
      .catch(() => {
        /* Not supported on this platform — keep animations on. */
      });

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      setReduced(Boolean(value));
    });

    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  return reduced;
}

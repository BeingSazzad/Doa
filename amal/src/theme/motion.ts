import { Easing, Platform } from 'react-native';

/**
 * Motion tokens for AMAL.
 * One source of truth for durations, easings and distances.
 * Every animation in the app must use these values — never inline magic numbers.
 *
 * Philosophy: motion here is *evidence of cause and effect*, not decoration.
 * A tap should feel answered; a screen should feel like it settled, not like it performed.
 */
export const DURATION = {
  /** Micro feedback: pressed state, checkbox tick. */
  instant: 100,
  /** Small state change: chip select, icon swap, favorite toggle. */
  quick: 160,
  /** Default for most transitions: fade in, row expand, progress fill. */
  base: 220,
  /** Larger surfaces: bottom sheet, screen-level enter, tab content swap. */
  slow: 320,
  /** Rare, deliberate: onboarding step change, first-paint hero. */
  deliberate: 420,
} as const;

/** Stagger between sibling rows on list enter. Capped so long lists never crawl. */
export const STAGGER = {
  perItem: 35,
  maxItems: 6,
  /** Single-item enter should still feel instant (never above this). */
  cap: 220,
} as const;

export const EASE = {
  /** Decelerate: things entering the screen. Starts fast, settles. */
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  /** Accelerate: things leaving the screen. */
  exit: Easing.bezier(0.4, 0, 1, 1),
  /** Both ends eased: position/size changes that stay on screen. */
  standard: Easing.bezier(0.2, 0, 0, 1),
  /** Slight overshoot, reserved for counted values (tasbih counter pop). */
  emphasis: Easing.bezier(0.34, 1.32, 0.64, 1),
} as const;

/** translateY offsets used on enter. Kept small: mobile screens are short. */
export const OFFSET = {
  enterY: 8,
  enterYLarge: 16,
} as const;

/** Press feedback scale factors. Subtle — anything under 0.95 reads as a bounce. */
export const SCALE = {
  press: 0.97,
  pressSubtle: 0.985,
} as const;

/**
 * react-native-web ignores the native driver; passing `true` there is a no-op
 * that only adds console noise. Opacity/transform animations are the only ones
 * allowed to use it — width/height/layout animations must stay on the JS driver.
 */
export const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/** Clamp helpers keep interpolations from producing out-of-range values. */
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

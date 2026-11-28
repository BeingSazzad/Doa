# AMAL (আমল) — Motion Guide (`MOTION.md`)

Companion to [`../DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md). Design tokens say *what it looks like*;
this file says *how it moves*.

Motion tokens live in [`src/theme/motion.ts`](src/theme/motion.ts). Primitives live in
[`src/components/motion/`](src/components/motion/). Try them at `/motion-demo` in the web preview.

---

## 1. What motion is for here

Amal is a quiet, reverent app. Motion is not a personality layer — it is **evidence of cause and effect**.

| Motion is allowed to | Motion must never |
|---|---|
| Confirm a tap was received | Perform for its own sake |
| Show where a new element came from | Move text the user is mid-read on |
| Explain that a value changed (0/3 → 1/3) | Bounce, wobble, or overshoot for decoration |
| Soften a screen appearing | Delay a screen from becoming usable |
| Show completion / progress | Draw the eye away from Quranic or hadith text |

If an animation cannot answer *"what does the user understand faster because of this?"* — delete it.

---

## 2. Tokens (never inline magic numbers)

| Token | Value | Use |
|---|---|---|
| `DURATION.instant` | 100ms | press feedback, checkbox tick |
| `DURATION.quick` | 160ms | chip select, icon swap, favourite toggle |
| `DURATION.base` | 220ms | default: fade in, row expand, notice banner |
| `DURATION.slow` | 320ms | progress fill, sheet content, tab panel swap |
| `DURATION.deliberate` | 420ms | onboarding step change, first-paint hero |
| `EASE.enter` | `cubic(0.16, 1, 0.3, 1)` | anything entering |
| `EASE.exit` | `cubic(0.4, 0, 1, 1)` | anything leaving |
| `EASE.standard` | `cubic(0.2, 0, 0, 1)` | position/size changes staying on screen |
| `EASE.emphasis` | `cubic(0.34, 1.32, 0.64, 1)` | counted values only (tasbih counter) |
| `OFFSET.enterY` | 8px | default enter travel |
| `OFFSET.enterYLarge` | 16px | sheet / hero enter travel |
| `SCALE.press` | 0.97 | buttons, FAB, cards |
| `SCALE.pressSubtle` | 0.985 | large surfaces (sheet handle, wide rows) |
| `STAGGER.perItem` | 35ms | list enter, capped at 6 items |

Hard ceiling: **no single animation longer than 420ms**, and a full screen should be interactive
within **250ms** of the tap that opened it.

---

## 3. Primitives

```tsx
import { AnimatedProgress, FadeSlideIn, PressableScale, useReducedMotion } from '@/components/motion';
```

### `PressableScale` — answered taps

```tsx
<PressableScale
  accessibilityRole="button"
  accessibilityLabel="টাসবিহ গণনা"
  onPress={increment}
  style={{ minHeight: 48, borderRadius: RADII.md, backgroundColor: theme.primary }}
>
  <Text>{count} / 33</Text>
</PressableScale>
```

- Use for: primary buttons, FAB, tasbih tap ring, navigable cards.
- **Not** for: rows inside a `FlatList` (scrolling would fire it constantly), text links, or
  anything whose scale would shift a sibling.

### `FadeSlideIn` — content arriving after mount

```tsx
{rows.map((row, i) => (
  <FadeSlideIn key={row.id} delay={Math.min(i * STAGGER.perItem, STAGGER.cap)}>
    <AmalRow {...row} />
  </FadeSlideIn>
))}
```

- Stagger the **first six** items only; beyond that, render instantly (long lists must not crawl).
- Animate the **container**, never each text node.
- Don't use it for content that is already on screen at first paint — that is a flash, not an entrance.

### `AnimatedProgress` — values that change

```tsx
<AnimatedProgress
  value={completed / total}
  color={theme.primary}
  trackColor={theme.surfaceSubtle}
  accessibilityLabel="আজকের আমল সম্পন্নতার অগ্রগতি"
/>
```

- Use for: daily amal completion, tasbih target, fasting plan progress, onboarding steps.
- Always pair the bar with a text label — the bar alone is not the information.

### `useReducedMotion` — respect the OS setting

Every primitive above already handles it. Use the hook directly only when you write a bespoke
animation: when `true`, jump to the final state and render content immediately.

---

## 4. Where motion belongs in this app

| Screen / flow | Motion | Why |
|---|---|---|
| Tasbih counter (`/tasbih`) | `EASE.emphasis` scale pop on the count + haptic | the count is the whole interaction |
| Daily amal rows (`/amal`) | checkbox tick 100ms, `AnimatedProgress` fill 320ms | completion must feel registered |
| Fasting plan (`/fasting`) | `+ পরিকল্পনা` → button morphs to a check, 160ms | avoids a toast for a trivial action |
| Dua list (`/duas`) | none on scroll; `FadeSlideIn` only on first 6 rows | long list — motion would stutter |
| Dua detail, Arabic verse | none on the verse itself; fade the evidence panel | never move scripture text |
| Prayer times | numeric cross-fade on the countdown, 220ms | value changes every minute |
| Onboarding steps | slide 16px + fade, `DURATION.deliberate` | signals progress through 4 steps |
| Notifications / empty states | `FadeSlideIn` 8px | arriving state, not a decoration |
| Settings toggles | scale 0.985 on the track, 160ms | touch confirmation |
| Bottom tabs | no motion — the indicator swap is instant | tab switching must feel free |

**Never animate:** Quranic/Arabic text position, screen background colour fades, list scroll,
keyboard-adjacent layout, or anything that runs while audio plays.

---

## 5. Performance rules

1. Only `opacity` and `transform` may set `useNativeDriver: true`. Width/height/layout stay on the JS driver
   (that is why `AnimatedProgress` does it internally).
2. `USE_NATIVE_DRIVER` from `motion.ts` is `false` on web on purpose — react-native-web has no native
   driver, and passing `true` only produces console noise.
3. One `Animated.Value` per animated element. Don't share a value between unrelated components.
4. Kill animations on unmount: `useEffect` returns nothing here because `Animated.timing(...).start()`
   on a mounted value is GC-safe, but any `Animated.loop` you add must be stopped in cleanup.
5. Never animate inside `renderItem` of a `FlatList` that re-renders on scroll.

---

## 6. QA checklist (add to `QA-CHECKLIST.md` runs)

- [ ] Turn on OS "reduce motion" → every screen still shows all content, just without movement.
- [ ] Tap every primary action twice quickly → no stacked or queued animations.
- [ ] Open each screen and try to interact within 250ms → nothing blocks input.
- [ ] Scroll a long list (duas, fasting) → no jank, no per-row animation.
- [ ] Check dark mode → no animation relies on a hard-coded colour.
- [ ] Arabic verse screens → the verse never translates, scales, or fades on interaction.

---

## 7. Why core `Animated`, not Reanimated (for now)

`react-native-reanimated` and `react-native-gesture-handler` are installed, but nothing in `app/` or
`src/` used them, and the babel pipeline does not explicitly register `react-native-worklets/plugin`.
The primitives here use React Native's built-in `Animated`, which behaves identically on
Android, iOS and the web preview with zero build risk.

When you genuinely need gesture-driven motion (swipe-to-complete an amal, drag a tasbih ring,
shared-element transition), that is the moment to add the worklets babel plugin and port the
primitive — not before. The token values in `motion.ts` carry over unchanged.

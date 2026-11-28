---
name: amal-motion
description: Motion and animation rules for the AMAL (আমল) React Native app. Use whenever adding, changing or reviewing any animation, transition, press feedback, progress bar, list entrance, sheet or onboarding step change in this repository. Enforces the motion tokens in amal/src/theme/motion.ts, the primitives in amal/src/components/motion/, and reduced-motion behaviour.
---

# AMAL — Motion

Motion in this app is **evidence of cause and effect**, never decoration. If an animation cannot answer
"what does the user understand faster because of this?", do not add it.

Authoritative files:

- `amal/src/theme/motion.ts` — durations, easings, offsets, scales, `USE_NATIVE_DRIVER`
- `amal/src/components/motion/` — `PressableScale`, `FadeSlideIn`, `AnimatedProgress`, `useReducedMotion`
- `amal/MOTION.md` — full guide, per-screen map, QA checklist

## Hard rules

1. **Never inline a duration, easing, or distance.** Import from `@/theme/motion` (`DURATION`, `EASE`,
   `OFFSET`, `SCALE`, `STAGGER`). A new value means changing the token file, not a literal.
2. **Max 420ms** for any single animation. Any screen must be interactive within **250ms** of the tap
   that opened it.
3. **Only `opacity` and `transform`** may use `useNativeDriver: true`. Width/height/layout animations
   must use the JS driver (`false`). Always use `USE_NATIVE_DRIVER` from the token file instead of
   writing `true` — it is `false` on web by design.
4. **Reuse the existing primitives.** Do not hand-roll `Animated` blocks when one of the three
   primitives fits. Only write a bespoke animation for gesture-driven or shared-element cases, and then
   still use the tokens and `useReducedMotion`.
5. **Reduced motion always wins.** Every animation must degrade to "final state, no movement" when
   `useReducedMotion()` is `true`. Content must never be hidden behind an animation that did not run.
6. **Do not animate `FlatList` rows on scroll.** No animation inside `renderItem`. Entrance stagger is
   for the first 6 rows only.
7. **Never animate Quranic/Arabic verse text** — no translate, scale, fade, or reflow on interaction.
   Fade the surrounding panel instead.

## Choosing a primitive

| Need | Use |
|---|---|
| A tap should feel answered (button, FAB, card, tasbih ring) | `PressableScale` |
| Content appears after mount (rows, notices, empty states) | `FadeSlideIn` with `delay={Math.min(i * STAGGER.perItem, STAGGER.cap)}` |
| A value changed and the change should be legible (amal progress, tasbih target, plan progress) | `AnimatedProgress` |
| Custom gesture / shared-element motion | `useReducedMotion` + `Animated` with tokens |
| Tab switch, scroll, background colour change | **nothing** |

## Values quick reference

`instant 100` · `quick 160` · `base 220` · `slow 320` · `deliberate 420`
`EASE.enter` for entering · `EASE.exit` for leaving · `EASE.standard` in-place · `EASE.emphasis` counted values only
`OFFSET.enterY 8` · `SCALE.press 0.97` · `STAGGER.perItem 35`, capped at 6 items

## Review checklist before calling motion work done

- [ ] Every animation reads a token, no literals.
- [ ] `useReducedMotion` path renders final state with all content visible.
- [ ] Press feedback does not shift sibling layout.
- [ ] No animation in `renderItem`; no animation on Arabic verse text.
- [ ] Dark mode checked — no hard-coded colours in animated styles.
- [ ] `/motion-demo` still renders all primitives (it is the regression page for this file).

## After changing anything

Run `npm run typecheck` inside `amal/`. Then open `/motion-demo` in the web preview and confirm the
changed primitive behaves in all four states: idle, pressed, animate-in, reduce-motion on.

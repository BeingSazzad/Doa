---
name: amal-design
description: Design system contract for the AMAL (আমল) React Native app — exact colour tokens, spacing, radii, Bengali and Arabic typography rules, touch targets and component patterns. Use whenever creating, restyling or reviewing any screen or component in this repository, so new UI matches the existing app instead of inventing a new style.
---

# AMAL — Design System Contract

AMAL is a **calm, reverent, high-craft Bengali Islamic companion**. Every new screen must look like it
already belonged to the app.

**Source of truth for values: `amal/src/theme/tokens.ts`.** The prose in `../DESIGN-SYSTEM.md` is the
intent; the code file is what actually renders. If they disagree, follow the code and fix the doc.

## Read these first

- `amal/src/theme/tokens.ts` — `LIGHT_THEME`, `DARK_THEME`, `SPACING`, `RADII`, `FONT_FAMILIES`, `MIN_TOUCH_TARGET`
- `amal/src/theme/useTheme.ts` — always get colours from `useTheme()`, never import a palette directly
- `amal/src/components/` — reuse `ScreenHeader`, `ArabicVerseBlock`, `EvidencePanel`, `DuaListItem`, `EmptyState`, `NoticeBanner`, `AudioMiniPlayer`, `MobileViewportFrame`
- `amal/MOTION.md` and the `amal-motion` skill for anything animated

## Colour — always from the theme hook

```tsx
const theme = useTheme();           // correct
<View style={{ backgroundColor: theme.background }} />
```

Never `import { LIGHT_THEME }` inside a screen, and never hard-code a hex in a component. Both themes
must work without a conditional.

Known drift to be aware of (light theme): `tokens.ts` currently uses `background #FAFBF8`,
`surfaceSubtle #E8F0E8`, `secondary #2B6853`, `textMuted #88938D`, `success #176647`,
`disabled #CFD7CF`, while `DESIGN-SYSTEM.md` documents older hexes. Dark theme matches. Treat the code
as correct.

Roles: `primary` = primary actions, active tabs · `secondary` = links, secondary actions ·
`accent` = muted gold, reserved for Hijri/date emphasis only · `border` = hairline dividers ·
`success` / `warning` / `error` = real state only, never decoration.

Contrast floor: body text ≥ 4.5:1, large text and UI controls ≥ 3:1 (WCAG 2.1 AA).

## Typography — the part that breaks most often

| Role | Family | Size / lineHeight |
|---|---|---|
| Arabic verse | `FONT_FAMILIES.arabic*` | user setting 22 / 26 / 30 / 34, **lineHeight = 1.85×**, `writingDirection: 'rtl'`, `letterSpacing: 0` |
| Bengali heading | `bengaliBold` | 18–24, lineHeight 1.45× |
| Bengali body | `bengaliRegular` / `bengaliMedium` | 15–16, lineHeight 1.6× |
| Bengali caption / reference | `bengaliRegular` | 12–13, lineHeight 1.45× |
| English / numerals | `latinRegular` / `latinMedium` | 13–16, tabular numerals for counters and timers |

Hard rules:

- **Never** apply `letterSpacing` to Arabic. Never truncate a verse with `numberOfLines`.
- Bengali needs generous lineHeight and vertical padding, otherwise *matra* and *kar* (ি ী ু ূ ে) clip.
  If a Bengali line looks cropped, fix `lineHeight`, not `fontSize`.
- Always pass `fontFamily` explicitly — the default system font renders Bengali and Arabic incorrectly.
- Use Bengali numerals (`০১২৩…`) in user-facing counts and dates; Latin numerals only for technical values.

## Layout

- Spacing scale only: `SPACING.xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 24 · xxxl 32`. No odd numbers.
- Screen padding: 16, or 20 on 412–430px wide screens.
- Radii: `sm 8` chips/inputs · `md 12` rows/containers · `lg 16` sheets/dialogs · `full` circular buttons and the tasbih ring.
- Touch targets: **≥ 48×48** (`MIN_TOUCH_TARGET`), 44 is the absolute floor and needs justification.
- Prefer a 1px `border` over a shadow. Elevation is reserved for the sticky audio mini-player and modal sheets.
- No nested cards. No card-inside-card. One surface level, then a divider.

## Forbidden — these are the "generic AI UI" tells

Neon or purple gradients · glassmorphism blur stacks · glow/aura on badges · every icon in a coloured
circle · five competing accent colours · emoji as UI icons (use `lucide-react-native`, stroke width
consistent) · shadows on flat list rows · centred body text · text smaller than 12px.

## Anti-slop — the visual half

Load the global `antislop` core, `antislop-ui` and `antislop-layoutmobile` skills alongside this one.
This section is the project-specific floor, not a replacement.

A screen reads as AI-generated when it repeats a template instead of making a decision. The local tells:

- **Icon inside a coloured circle, repeated in a row.** One such row per screen maximum, and only when
  the icons encode a real category. Otherwise use the icon bare at `theme.textSecondary`.
- **Every section a card.** If three consecutive blocks are bordered cards, at least one should be a
  plain block with a divider.
- **Symmetric three-column grids of tiny feature blurbs.** Prefer one strong statement, or an uneven
  layout that follows the content's real hierarchy.
- **Decorative pills and badges.** A badge must carry state (`আনুমানিক`, `৩ দিন বাকি`), never vibes.
- **Gradient + glow on the primary action.** One flat `theme.primary` fill, no gradient, no shadow.
- **Centred body text.** Bengali body copy is left-aligned; only hero titles and numerals centre.
- **Uniform 12px radius on everything.** Follow the role: 8 chips, 12 rows, 16 sheets, full circles.

Copy is policed separately by the `amal-copy` skill and `npm run check:slop`.

## New screen checklist

- [ ] Colours and spacing come from `useTheme()` + `SPACING`/`RADII`, zero literals.
- [ ] `fontFamily` set on every `<Text>`.
- [ ] Bengali text checked at 200% font scale — no clipping, no overlap.
- [ ] Arabic verse: RTL, lineHeight 1.85×, unbreakable, copy button intact.
- [ ] Every interactive element ≥ 48px and has a Bengali `accessibilityLabel`.
- [ ] Light **and** dark mode checked.
- [ ] Loading, empty, error and offline states exist (not just the happy path).
- [ ] `npm run typecheck` passes inside `amal/`.
- [ ] Motion (if any) follows the `amal-motion` skill — no inline durations.

## When the request conflicts with this contract

Say so, explain the trade-off in one sentence, and offer the compliant alternative. Do not silently
introduce a new colour, font, radius or spacing value.

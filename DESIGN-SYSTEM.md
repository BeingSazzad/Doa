# AMAL (আমল) — Design System (`DESIGN-SYSTEM.md`)

---

## 1. Visual Direction & Craft Philosophy

Amal is designed as a **calm, reverent, high-craft Bengali Islamic companion**—inspired by warm parchment manuscripts, quiet mosque courtyards at Fajr, and precision editorial typography.

- **Never generic AI UI:** No neon purple gradients, no glassmorphic blur stacks, no glowing badges everywhere, no nested cards-inside-cards.
- **Flat, structural clarity:** Clean surfaces, hairline borders (`#E2E7E0`), restrained `12px–16px` radii, intentional whitespace, and flat section dividers.
- **Anti-clutter:** Show only what helps the user act right now. Every badge, pill, and icon must earn its space.

---

## 2. Color System & Semantic Tokens

### Light Theme (Default)
| Token | Hex | Usage |
|---|---|---|
| `background` | `#F7F8F4` | Main screen canvas (warm ivory paper) |
| `surface` | `#FFFFFF` | Elevated sheets, list containers, mini-player |
| `surfaceSubtle` | `#EFF2EC` | Subtle input backgrounds, pressed states, tab pills |
| `primary` | `#174C3C` | Primary Forest Green — primary buttons, active tabs, key accents |
| `primaryForeground` | `#FFFFFF` | Text/icons on primary fill |
| `secondary` | `#34765C` | Secondary Green — links, secondary actions, active indicators |
| `accent` | `#C4A76B` | Muted Gold — subtle Hijri date highlights, pinned marker, divider accents |
| `textPrimary` | `#18251F` | Headings, Arabic & Bengali body copy |
| `textSecondary` | `#68736C` | References, metadata, helper copy |
| `textMuted` | `#8A948E` | Placeholders, disabled labels |
| `border` | `#E2E7E0` | Hairline dividers, subtle card outlines |
| `success` | `#236B4E` | Completed amal, confirmed date, valid action |
| `warning` | `#9A6B16` | Estimated Hijri date, pending scholar review notice |
| `error` | `#B33A3A` | Prohibited date, permission denied alert, destructive reset |
| `disabled` | `#D1D7CF` | Disabled controls |

### Dark Theme
| Token | Hex | Usage |
|---|---|---|
| `background` | `#0F1714` | Deep tranquil night canvas |
| `surface` | `#16221D` | Containers, bottom sheets, navigation bar |
| `surfaceSubtle` | `#1E2E27` | Inputs, secondary chips |
| `primary` | `#3D8B70` | Accessible forest green on dark |
| `primaryForeground` | `#0B120F` | High-contrast label on primary |
| `secondary` | `#5AAE8E` | Secondary links/highlights |
| `accent` | `#D1B47A` | Warm muted gold |
| `textPrimary` | `#EEF2EE` | Primary Bengali & Arabic text |
| `textSecondary` | `#A2AEA7` | Secondary text |
| `textMuted` | `#6E7B74` | Muted hints |
| `border` | `#273730` | Hairline dividers |
| `success` | `#4EA882` | Completion state |
| `warning` | `#D6A044` | Estimated / notice state |
| `error` | `#E06C6C` | Error / destructive state |
| `disabled` | `#2E3D36` | Disabled controls |

All primary text/background pairs maintain **WCAG 2.1 AA** contrast (`>= 4.5:1` for body text, `>= 3:1` for large text & UI controls).

---

## 3. Typography System

| Script / Role | Font Family | Size / Line Height | Rules |
|---|---|---|---|
| **Arabic (`ar`)** | `Noto Naskh Arabic` (Regular, Medium, Bold) | User-adjustable: `22px` (Small), `26px` (Default), `30px` (Large), `34px` (XL); lineHeight `1.85x` | `writingDirection: 'rtl'`, `letterSpacing: 0` (never add tracking to Arabic!), full harakat/diacritics preserved |
| **Bengali Heading** | `Noto Sans Bengali` / `Hind Siliguri` Bold | `20px–24px`, lineHeight `1.45x` | Generous line-height & vertical padding so *Matra* and *Kar* (`ি, ী, ু, ূ, ে`) never clip |
| **Bengali Body** | `Noto Sans Bengali` Regular/Medium | `15px–16px`, lineHeight `1.6x` | Clear paragraph spacing (`8px–12px`) |
| **Bengali Caption / Ref** | `Noto Sans Bengali` Regular | `12px–13px`, lineHeight `1.45x` | Used for references, countdowns, timestamps |
| **English / Numerals** | `Inter` Regular/Medium/SemiBold | `13px–16px`, tabular numerals where counting | Used for source URLs, technical settings, tabular timers |

---

## 4. Spacing, Layout & Ergonomics

- **Spacing Scale (4px / 8px grid):** `4, 8, 12, 16, 20, 24, 32, 40`.
- **Screen Horizontal Padding:** `16px` (`20px` on wider `412px–430px` screens).
- **Touch Targets:** Minimum `48px × 48px` (minimum `44px` absolute floor) for all buttons, tab items, audio controls, and list actions.
- **Corner Radii:** `8px` (small chips/inputs), `12px` (rows/containers), `16px` (bottom sheets/dialogs), `9999px` (circular icon buttons & Tasbih tap ring).
- **Elevation / Borders:** Prefer `1px solid border` over drop shadows; reserve subtle elevation solely for sticky audio mini-player and modal sheets.
- **Reduced Motion:** Respect `AccessibilityInfo.isReduceMotionEnabled()` and disable non-essential transitions when enabled. Every motion value (duration, easing, distance) and the per-screen rules live in [`amal/MOTION.md`](./amal/MOTION.md) — see also `amal/src/theme/motion.ts`.

---

## 5. Core Reusable Components

1. `MobileViewportFrame` — On `Platform.OS === 'web'`, centers the app inside a `412px` max-width mobile shell with subtle frame border and clear dev preview header note. On native iOS/Android, renders full-bleed edge-to-edge with `SafeAreaView`.
2. `ScreenHeader` — Compact native header with back button (stack screens), title, optional subtitle, and right action slot.
3. `ArabicVerseBlock` — Dedicated RTL Arabic typography container with dynamic font size from user preferences, copy button, and zero clipping.
4. `EvidencePanel` — Structured, collapsible or clean-section display of Source Type, Surah/Ayah or Hadith Collection/Number, Grade, Grading Authority, Review Status (`উৎস যাচাইকৃত` / `আলেম পর্যালোচনা মুলতবি`), and clickable source URL.
5. `DuaListItem` — Clean row with Bengali title, short reference, optional audio play/pause button (48x48 target), favorite icon toggle, and subtle hairline divider.
6. `FastingListItem` — Shows Hijri date, Bangladesh Gregorian date, weekday, countdown pill, date confirmation status (`আনুমানিক` vs `নিশ্চিত`), and `+ পরিকল্পনা` quick action.
7. `AudioMiniPlayer` — Sticky bar anchored cleanly above the bottom tab bar whenever `currentTrackId !== null`.
8. `EmptyState` & `NoticeBanner` — Purposeful, empathetic Bengali states for no search results, no favorites yet, offline mode, and permission-denied notifications.

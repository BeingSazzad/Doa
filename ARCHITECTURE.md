# AMAL (আমল) — Software Architecture (`ARCHITECTURE.md`)

---

## 1. Architectural Principles

1. **Offline-First Single Source of Truth:** All content, user plans, favorites, routines, Tasbih sessions, and scheduled notifications live in local SQLite (`expo-sqlite` on iOS/Android, with a schema-identical IndexedDB/localStorage-backed SQL-compatible adapter on Expo Web preview). No screen maintains disconnected mock data.
2. **Modular Feature-Sliced Architecture:**
   - `app/`: Thin Expo Router route files (tabs, stack screens, modals) handling navigation params and composing feature screens.
   - `src/features/*`: Domain UI + feature hooks (`home`, `duas`, `fasting`, `calendar`, `favorites`, `amal`, `tasbih`, `audio`, `reminders`, `personalization`, `prayer-times`).
   - `src/repositories/`: Typed data-access layer enforcing Zod validation, foreign-key integrity, and content-review visibility gates.
   - `src/services/`: Platform & domain engines (`HijriCalendarService`, `FastingSchedulerService`, `NotificationService`, `AudioPlayerService`, `PrayerTimeService`, `DataExportService`).
   - `src/stores/`: Reactive Zustand stores synchronized with repository mutations so Home, Favorites, Fasting, and Mini-Player update instantaneously across all mounted screens.
   - `src/content/`: Versioned, source-linked canonical Islamic seed dataset validated by Zod at bootstrap.
3. **Strict Content Governance Gate:** Repositories separate religious content tables from user-data tables and apply `ContentVisibilityPolicy` (`strict_approved` vs `verified_demo`) uniformly across queries, search, and recommendations.
4. **Native-First with Centered Mobile Web Preview:** `MobileViewportFrame` detects `Platform.OS === 'web'` and renders the mobile app inside a centered `412px` mobile viewport with clear indications where native-only capabilities (local OS scheduled notifications, native background lock-screen controls, compass magnetometer) are unavailable in a browser.

---

## 2. Directory Structure

```text
amal/
├── app/                         # Expo Router screens (41 mapped routes/sheets)
│   ├── _layout.tsx              # Root stack, theme/font/DB initialization, global mini-player
│   ├── index.tsx                # Splash & initial routing (onboarding vs tabs)
│   ├── onboarding/              # Welcome, interests, location, notifications intro
│   ├── (tabs)/                  # 5 primary bottom tabs (Home, Duas, Fasting, Amal, More)
│   ├── duas/                    # Category list, search, dua details, quranic duas
│   ├── favorites/               # Favorites & custom collections
│   ├── fasting/                 # Fasting details, add/edit plan, Islamic event details
│   ├── amal/                    # Add/edit amal, dhikr details
│   ├── tasbih/                  # Digital Tasbih & history
│   ├── reminders/               # Reminder hub & configuration
│   ├── tools/                   # Prayer times & Qibla direction
│   ├── settings/                # Personalization, home layout, notifications, appearance, downloads, privacy, about
│   ├── audio-player.tsx         # Modal full audio player
│   └── report.tsx               # Report incorrect information
├── src/
│   ├── components/              # Shared design-system UI primitives
│   ├── content/                 # Canonical seed dataset + Zod schemas
│   ├── database/                # SQLite schema, migrations, web adapter, seeding
│   ├── repositories/            # Canonical data access (Dua, Evidence, Fasting, UserPlan, Amal, Tasbih, etc.)
│   ├── services/                # Calendar, Fasting rules, Notifications, Audio, Prayer Times, Backup
│   ├── stores/                  # Zustand reactive state (AppStore, AudioStore, PreferencesStore)
│   ├── theme/                   # Light/Dark semantic tokens, typography, spacing
│   ├── types/                   # Strict TypeScript domain models
│   └── utils/                   # Bengali numerals, Hijri math, search normalization, date helpers
├── assets/                      # Fonts, icons, splash, audio placeholders/assets
├── tests/                       # Jest + RNTL unit & integration suites
├── maestro/                     # Maestro native E2E YAML flows
├── app.config.ts
├── eas.json
└── package.json
```

---

## 3. Hijri Calendar & Fasting Engine Architecture

- **Tabular Anchor + Bangladesh Override Layer:**
  1. Computes mathematical Umm al-Qura / tabular Hijri conversion as `dateStatus: 'estimated'`.
  2. Applies `calendar_overrides` (country `'BD'`, Hijri month/year length or start-date shift) to produce canonical Bangladesh local dates (`dateStatus: 'confirmed'` when officially sourced, or `'estimated'` otherwise).
  3. Tracks sunset-aware Hijri date transition indicator (Maghrib boundary note).
  4. Never substitutes Saudi dates silently for Bangladesh dates; stores both `localGregorianDate` (BD) and optional `saudiGregorianDate` for clarity on events like Arafah.
- **Calendar Correction Reconciliation:**
  - `reconcileCalendarChange(override)` recalculates `fasting_occurrences`, updates `user_fasting_plans`, cancels obsolete notification IDs, schedules corrected future reminders, and records an in-app notice banner.

---

## 4. Native Notification Architecture (`expo-notifications`)

- **Android Notification Channels:**
  - `fasting-reminders` (High importance — 2-day, 1-day, 7-day, Suhoor, Iftar alerts).
  - `amal-reminders` (Default importance — daily dua & adhkar reminders).
- **Truthful Scheduling:**
  - Never reports a reminder as scheduled if OS permission is denied or trigger timestamp is in the past.
  - Consolidates duplicate alerts when multiple fasting plans fall on the exact same Gregorian date.
  - Reconciles scheduled OS notifications against SQLite `notifications` on app startup and after plan edits/deletions/calendar overrides.
- **Deep Linking:** Notification `data.route` navigates directly to `/fasting/[ruleId]`, `/duas/[id]`, or `/amal`.

---

## 5. Global Audio Architecture (`expo-audio`)

- Single active player managed by `AudioStore` + `AudioService`.
- Starting a new dua stops & unloads the prior player instance cleanly before loading the next track.
- Supports speed (`0.5x`, `0.75x`, `1.0x`), loop/repeat count, offline local file resolution via `expo-file-system`, and graceful fallback messaging when an asset does not yet have a verified recording.

---

## 6. Future Backend Synchronization (Prepared Interfaces)

- Repository interfaces and `contentVersion` / `updatedAt` columns are structured for future Supabase PostgreSQL + Supabase Storage integration (authenticated sync for personal preferences/plans + signed public content bundles with `administrator`, `content_editor`, and `qualified_reviewer` server-side RLS).
- No admin UI or fake client-side role checks exist in the user app.

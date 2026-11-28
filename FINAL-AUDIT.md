# AMAL (আমল) — Final Product Audit Report (`FINAL-AUDIT.md`)

**Audit Date:** 2026-11-28  
**Application:** AMAL (আমল) — React Native / Expo (`~58.1.0`, `com.amal.app`, `v1.0.0`)  
**Repository Baseline Before Final Remediation:** Commit `c6c3229` (with prior UX/feature fixes across `de311be..c6c3229`)  
**Scope:** End-to-end codebase, database, UX/UI, business logic, search, prayer times, fasting calendar, notifications, Qibla sensors, audio playback, accessibility, privacy/security, Android release readiness, and full Islamic content audit.

---

## 1. Audited Metrics Summary (Observed Counts)

| Metric | Count | Notes |
|---|---|---|
| Route & layout files audited (`amal/app/**/*.tsx`) | 48 | Covers Home, Duas, Search, Quranic, Categories, Collections, Details, Fasting, Plans, Guides, Tasbih, Qibla, Prayer Times, Asmaul Husna, Reminders, Settings, Audio Player, Report |
| Canonical religious content entries audited | 83 `DUAS` (incl. 28 `VIRTUOUS_DEEDS`), 10 `FASTING_RULES`, 9 `ISLAMIC_EVENTS`, 12 `SALAH_GUIDES`, 12 `HIJRI_MONTH_GUIDES`, 99 `ASMAUL_HUSNA_99`, 2 `AUDIO_ASSETS` | Cross-linked across 126 `EVIDENCES`, 10 `CATEGORIES`, 12 `CURATED_COLLECTIONS`, 8 `LIFESTYLE_PROFILES` |
| Automated unit/integration suites & tests | 7 suites / 34 tests | All 34 passed after final edits (`jest --runInBand`) |
| Automated Playwright mobile web E2E checks | 23 checks | All 23 passed (`0` console errors, `0` uncaught page errors) |
| Production readiness blockers remaining | 2 external prerequisites | (1) Qualified human Islamic scholar sign-off (`strict_approved` gate currently yields 0 items until approved); (2) Physical Android APK smoke test (JDK 17 & Android SDK not installed locally; CI workflow configured) |

---

## 2. Issue Ledger (Discovered, Implemented & Retested)

### AUD-001 — Broken `linkedFastingRuleId` (`fast-mon-thu`) in Hijri Month 11 Guide
- **Affected Module:** `amal/src/content/islamicGuides.ts`, `amal/src/content/index.ts`, `amal/app/guides/hijri-months.tsx`
- **Severity:** **P1 (Major)**
- **Problem Description:** Month 11 (`জিলকদ`) linked to `fast-mon-thu`, whereas `FASTING_RULES` defines `fast-monday` and `fast-thursday`.
- **Steps to Reproduce:** Open `আরও` → `হিজরি মাসভিত্তিক আমল` → expand month `১১ (জিলকদ)` → tap `সংশ্লিষ্ট রোজার বিধান দেখুন`.
- **Expected Behavior:** Navigates cleanly to the Monday/Thursday Sunnah fasting detail screen.
- **Actual Behavior:** Landed on `/fasting/fast-mon-thu` showing empty fallback (`রোজার তথ্য পাওয়া যায়নি`).
- **Root Cause:** Identifier mismatch (`fast-mon-thu` vs `fast-monday`), unvalidated by `validateSeedDataset()`.
- **Implemented Fix:** Updated `linkedFastingRuleId` to `'fast-monday'` in `amal/src/content/islamicGuides.ts` and expanded `validateSeedDataset()` in `amal/src/content/index.ts` to cross-verify all `SALAH_GUIDES`, `HIJRI_MONTH_GUIDES`, `ISLAMIC_EVENTS`, `CATEGORIES`, and `AUDIO_ASSETS` foreign references on startup.
- **Files Changed:** `amal/src/content/islamicGuides.ts`, `amal/src/content/index.ts`
- **Verification Method:** `npm run typecheck`, `npm test -- --runInBand` (`validateSeedDataset` test).
- **Retest Result:** **PASS**
- **Remaining Limitation:** None.

### AUD-002 — Multi-Day & Monthly Fasting Plans Mis-Shifted on Local Hijri Calendar Override
- **Affected Module:** `amal/src/services/FastingCalendarService.ts` (`remapPlansForCalendarOverride`)
- **Severity:** **P1 (Major)**
- **Problem Description:** When confirming a local Bangladesh Hijri month override, `remapPlansForCalendarOverride` shifted saved plans using `rule.hijriDays[0]` and skipped rules with `rule.hijriMonth === null` (`fast-ayyam-al-bid`, `fast-shawwal-6` partial dates).
- **Steps to Reproduce:** Save a fasting plan for **10 Muharram** (`fast-ashura`, where `hijriDays = [9, 10]`), then apply a `CalendarOverride` for Muharram.
- **Expected Behavior:** The plan remains anchored on **10 Muharram** under the confirmed month start.
- **Actual Behavior:** The plan overwrote to **9 Muharram** (`hijriDays[0]`).
- **Root Cause:** Ignored each plan's pre-override Hijri day (`oldHijri.day`) when calculating the new Gregorian date.
- **Implemented Fix:** Computed each active plan's pre-override `(hijriYear, hijriMonth, hijriDay)` relative to `priorOverrides` and preserved `oldHijri.day` during remapping while skipping prohibited dates and `weekly_recurring` / `alternate_day` rules.
- **Files Changed:** `amal/src/services/FastingCalendarService.ts`, `amal/tests/hijri-fasting.test.ts`
- **Verification Method:** Added regression unit test verifying 10 Muharram stays day `10` across overrides.
- **Retest Result:** **PASS**
- **Remaining Limitation:** Relies on user-confirmed/admin overrides since mathematical tabular dates remain estimates until sighting confirmation.

### AUD-003 — Four Natural-Language Search Queries Returning 0 Results
- **Affected Module:** `amal/src/utils/search.ts`, `amal/src/repositories/AmalRepository.ts`
- **Severity:** **P1 (Major)**
- **Problem Description:** Queries `"কাজে মন বসে না"`, `"পড়া মনে রাখার দোয়া"`, `"রিজিক বৃদ্ধির আমল"`, and `"rizik baranor amal"` returned `0` results; `"বদনজর থেকে সুরক্ষা"` ranked `দুয়ায়ে খুরুজ / বাড়ি থেকে বের হওয়া` above specific protection duas.
- **Steps to Reproduce:** Open `দোয়া অনুসন্ধান` (`/duas/search`) and enter `"কাজে মন বসে না"` or `"rizik baranor amal"`.
- **Expected Behavior:** Returns topically relevant verified duas/amal ranked by direct title/keyword match.
- **Actual Behavior:** Displayed empty state (`কোনো মিল পাওয়া যায়নি`).
- **Root Cause:** Conversational Bengali/Banglish particles (`মন`, `বসে`, `না`, `রাখার`, `amal`, `বৃদ্ধির`, `baranor`) lacked synonym/stop-word normalization while `matchesAll` required every raw token to match literally.
- **Implemented Fix:** Added targeted Bengali & Banglish synonym mappings and conversational stop-words in `amal/src/utils/search.ts`, and boosted raw exact keyword/title matches in `searchDuasRanked`.
- **Files Changed:** `amal/src/utils/search.ts`, `amal/src/repositories/AmalRepository.ts`, `amal/tests/content-integrity.test.ts`
- **Verification Method:** Added Jest test validating all 17 Section-12 Bengali and Banglish queries return relevant non-empty results without relaxing exact unknown-query empty behavior.
- **Retest Result:** **PASS**
- **Remaining Limitation:** Novel colloquial typos outside covered stems/synonyms still intentionally avoid fabricating unrelated matches.

### AUD-004 — Duplicate / Invalid Date Crash Vector in Editing Fasting Plans
- **Affected Module:** `amal/src/stores/useAppStore.ts` (`updateFastingPlanDatesAndReminders`), `amal/app/fasting/plan/[id].tsx`
- **Severity:** **P1 (Major)**
- **Problem Description:** Editing a saved fasting plan accepted unvalidated `YYYY-MM-DD` strings and did not check for an existing active plan on `(fastingRuleId, newTargetDate)`, risking a SQLite `UNIQUE(fasting_rule_id, target_date)` constraint error during `syncNativeUserTables`.
- **Steps to Reproduce:** Create two Monday plans on different dates; edit the first plan's date to match the second plan's date or enter `2030-99-99`.
- **Expected Behavior:** Clear Bengali validation error without modifying DB or crashing SQLite.
- **Actual Behavior:** Accepted invalid strings or threw an uncaught SQLite uniqueness failure on native.
- **Root Cause:** Missing `parseIsoDateLocal` check and missing conflict check in `updateFastingPlanDatesAndReminders`.
- **Implemented Fix:** Validated `parseIsoDateLocal(newTargetDate)` and rejected duplicate `(fastingRuleId, newTargetDate)` entries cleanly.
- **Files Changed:** `amal/src/stores/useAppStore.ts`, `amal/tests/app-store.test.ts`
- **Verification Method:** Added `Flow F` integration test in `tests/app-store.test.ts`.
- **Retest Result:** **PASS**
- **Remaining Limitation:** None.

### AUD-005 — Data Deletion Left Orphaned OS Notifications & Secondary Favorites Cache
- **Affected Module:** `amal/src/stores/useAppStore.ts` (`deleteAllUserData`), `amal/src/database/AmalDatabase.ts`
- **Severity:** **P1 (Major)**
- **Problem Description:** Resetting all user data cleared local database arrays without first cancelling scheduled native OS notifications (`cancelScheduledOsNotifications`) and without deleting `amal_asmaul_husna_favs_v1`; additionally, concurrent `amalDb.mutate` calls had no write serialization mutex for Android SQLite transactions.
- **Steps to Reproduce:** Schedule fasting/amal reminders and favorite Asmaul Husna names, then trigger `সব ডেটা মুছে ফেলুন` in `তথ্য ও গোপনীয়তা`.
- **Expected Behavior:** All scheduled OS alarms, offline audio files, and secondary preference caches are cleanly removed alongside SQLite reset.
- **Actual Behavior:** Scheduled OS notifications could continue firing after data wipe; concurrent mutations risked SQLite transaction nesting errors.
- **Root Cause:** Missing `cancelScheduledOsNotifications` call and missing write-queue serialization.
- **Implemented Fix:** Added `enqueueWrite` promise chain in `AmalDatabase`, plus OS notification cancellation and `amal_asmaul_husna_favs_v1` cleanup inside `deleteAllUserData`.
- **Files Changed:** `amal/src/stores/useAppStore.ts`, `amal/src/database/AmalDatabase.ts`
- **Verification Method:** Typecheck + `tests/app-store.test.ts` + E2E privacy flow.
- **Retest Result:** **PASS** (full native OS notification cancellation requires physical device check; marked in QA ledger).
- **Remaining Limitation:** Native OS alarm cancellation verified by code inspection & mocked test mode only until run on physical Android.

### AUD-006 — Notification Date Resolution & Stale Native SQLite Withdrawal Sync
- **Affected Module:** `amal/src/services/NotificationService.ts`, `amal/src/database/sqliteDriver.ts`
- **Severity:** **P1 (Major)**
- **Problem Description:** (a) Fasting & prayer reminder calculation passed local-midnight/noon dates to `calculatePrayerTimesForLocation`, risking date shift if device OS timezone differed materially from `Asia/Dhaka`; (b) Upgrading an installed APK did not archive previously seeded `duas` or prune removed `islamic_events` when withdrawn from seed arrays.
- **Implemented Fix:** Added timezone-safe `isoToTargetNoonDate` (`Date.UTC(..., 6, 0, 0)`) in `NotificationService.ts`; added archival (`review_status = 'archived'`) for withdrawn `duas` and pruning for removed `islamic_events` in `sqliteDriver.ts` without touching user favorites/routines.
- **Files Changed:** `amal/src/services/NotificationService.ts`, `amal/src/database/sqliteDriver.ts`
- **Verification Method:** `tests/notifications.test.ts`, `npm run typecheck`.
- **Retest Result:** **PASS**

### AUD-007 — Real-Phone Top/Bottom Safe-Area Coverage & Modal Insets
- **Affected Module:** `amal/app/_layout.tsx`, `amal/app/(tabs)/_layout.tsx`, `amal/app/audio-player.tsx`, `amal/app/duas/[id].tsx`, `amal/app/(tabs)/index.tsx`, `amal/src/components/ScreenHeader.tsx`
- **Severity:** **P1 (Major)**
- **Problem Description:** `SafeAreaProvider` lacked `initialMetrics={initialWindowMetrics}`, `audio-player` (`presentation: 'modal'`) rendered outside the root safe wrapper, `duas/[id]` modal backdrop ignored bottom gesture-bar insets, and tab bar bottom padding sat close on narrow devices.
- **Implemented Fix:** Passed `initialMetrics={initialWindowMetrics}`, added `SafeRootShell` with clean `insets.top + 6` / `insets.bottom + 6` floors, updated tab bar bottom padding to `insets.bottom > 0 ? insets.bottom + 8 : 10`, added modal safe-area insets to `audio-player.tsx` and `duas/[id].tsx`, and improved Home/ScreenHeader breathing room.
- **Files Changed:** `_layout.tsx`, `(tabs)/_layout.tsx`, `audio-player.tsx`, `duas/[id].tsx`, `(tabs)/index.tsx`, `ScreenHeader.tsx`
- **Verification Method:** Visual inspection (`v22_home.png`, `v21_dua_detail.png`), E2E Playwright run (`23/23`).
- **Retest Result:** **PASS**

### AUD-008 — Qibla Compass Permissionless 3D Tilt-Compensation & Layout Cleanup (Prior Cycle + Final Cleanup)
- **Affected Module:** `amal/app/tools/qibla.tsx`, `amal/src/utils/qiblaGeometry.ts`, `amal/tests/qibla.test.tsx`
- **Severity:** **P1 (Major)**
- **Problem Description:** Android heading failed silently when Location permission remained undetermined, handheld tilt skewed magnetometer readings, and bloated cards below the dial cluttered the viewport.
- **Implemented Fix:** Implemented `computeTiltCompensatedHeading` (3D Accelerometer + Magnetometer rotation-matrix orientation), auto-upgraded to `Location.watchHeadingAsync` when granted, and moved city/distance + native GPS trigger into the compact header.
- **Retest Result:** **PASS** (3 unit tests + visual verification `v22_qibla.png`; physical sensor rotation on real phone marked for device smoke test).

### AUD-009 — Uncluttering Duas, Home Shortcuts, 7-Day Prayer Calendar, Bengali District Leak & Production Hygiene
- **Affected Module:** `amal/app/(tabs)/index.tsx`, `amal/app/(tabs)/duas.tsx`, `amal/app/(tabs)/amal.tsx`, `amal/app/(tabs)/more.tsx`, `amal/app/tools/prayer-times.tsx`, `amal/app/fasting/[ruleId].tsx`, `amal/app/motion-demo.tsx`, `amal/src/components/DuaListItem.tsx`, `amal/src/theme/categoryVisuals.tsx`, `amal/eas.json`
- **Severity:** **P2 / P3 (Moderate / Minor)**
- **Implemented Fix:**
  - Replaced duplicate `নামাজ` quick tile on Home with `নামাজ আমল` (`/guides/salah-guide`), placed Home location calmly on line 3, limited Home fasting highlight to seasonal events (≤30 days) or user-saved plans, removed `কপি` clutter button on `duas/[id].tsx`.
  - Replaced all `Sparkles` slop icons across 6 files with domain-consistent icons (`Star`, `CheckCircle2`, `Repeat`, `MoonStar`, `BookMarked`, `RefreshCcw`).
  - Added 7-day interactive weekday+date strip with prev/next week navigation and `আজ` reset in `prayer-times.tsx`.
  - Fixed raw English `prefs.city` display in `fasting/[ruleId].tsx` via `getCityDisplayBn`.
  - Guarded `motion-demo.tsx` so it redirects immediately in native non-dev builds (`!__DEV__ && Platform.OS !== 'web'`).
  - Added `amal/eas.json` for `development`, `preview` (APK), and `production` (AAB).
- **Retest Result:** **PASS** (`v22_home.png`, `v22_prayer_times.png`, `23/23` E2E, `34/34` Jest).

---

## 3. Final Product Scorecard (Evidence-Based, Out of 10)

| Dimension | Baseline Observed | Post-Audit | Reasoning |
|---|---|---|---|
| Islamic Content Integrity | 7.5 | 8.5 | All 83 `DUAS`, 10 `FASTING_RULES`, 9 `ISLAMIC_EVENTS`, and 126 `EVIDENCES` have traceable Quran/Sahih/Hasan sources with zero fabricated approvals (`pending_scholar_review`), honest `strict_approved` production gate, and zero weak/mawdu content; capped at 8.5 because formal **human qualified scholar sign-off** is still pending. |
| UX Architecture | 8.5 | 9.2 | Eliminated duplicate shortcuts (`নামাজ`), cluttered `কপি` action, bloated Qibla bottom cards, and routine fasting noise on Home; clean 5-tab IA with 2–3 tap discovery. |
| UI Visual Consistency | 8.4 | 9.3 | Unified emerald/sage editorial system, eliminated `Sparkles` slop icons across 6 files, improved top/bottom safe-area spacing and Home typography hierarchy. |
| Ease of Use | 8.2 | 9.1 | Added 7-day prayer schedule strip with prev/next dates, calm line-3 location selector, 12-hour Bengali time inputs, and unambiguous labels. |
| Navigation | 8.2 | 9.0 | Fixed broken `fast-mon-thu` route in Hijri Month 11; consolidated guide access without orphaned menus or loops. |
| Content Organization | 8.5 | 9.1 | Exact 10 topical categories, adjacent topical ordering, 12 curated collections, and 8 lifestyle profiles reusing canonical IDs cleanly. |
| Bengali & Arabic Readability | 8.8 | 9.1 | Uthmani/Naskh Arabic (`arabicNormalized` 83/83 verified), adjustable font size, learning-aid disclaimer, zero exclamation/AI-slop phrasing (`check:slop` PASS). |
| Search Accuracy | 6.8 | 9.0 | Fixed 4 broken Section-12 Bengali/Banglish queries and re-ranked exact matches ahead of generic incidental hits (`17/17` queries verified passing). |
| Functional Completeness | 8.5 | 9.0 | Full offline Dua, Tasbih, Daily Amal, Fasting Plan, Hijri Override, Reminders, Prayer Times, Qibla, Audio Player, Asmaul Husna, JSON Export & Delete flows. |
| Business Logic | 7.6 | 9.1 | Fixed multi-day Hijri remap bug (`remapPlansForCalendarOverride`), duplicate/invalid plan-edit bug, timezone date bug in reminders, and delete-all notification cancellation. |
| Prayer Timing Reliability | 8.7 | 9.0 | Uses `adhan` library with Karachi/MWL/UmmAlQura/Egyptian methods, Hanafi/Shafi Asr, explicit Sahih Muslim 831 forbidden windows, and 7-day multi-date inspection; capped until verified across DST/device-TZ shifts on physical phone. |
| Fasting Calendar Reliability | 8.0 | 9.0 | Properly separates Saudi reference from BD local estimates, enforces 1 Shawwal & 10–13 Dhul Hijjah bans, preserves specific days on override, and deduplicates overlapping completed dates. |
| Notification Reliability | 7.8 | 8.3 | Fixed timezone noon calculation, deletion cleanup, and overlapping-fast consolidation; native Android background/reboot AlarmManager delivery remains untested on physical hardware in this workspace. |
| Database Integrity | 8.0 | 9.2 | SQLite schema v2 + additive migrations, unique constraints, write-queue mutex against concurrent transaction errors, non-destructive withdrawn-content archival. |
| Offline Functionality | 8.8 | 9.1 | Entire SQLite/seed dataset, search, Hijri calendar, prayer math, Qibla math, Tasbih, and downloaded audio operate offline; offline APK runtime not executed locally. |
| Performance | 8.6 | 8.8 | Instant memoized search/filter and compact bundle (`4,178` modules, `8.3MB` Hermes `.hbc`), though very large future libraries (`1,000+` rows) should swap `ScrollView` for `FlatList`. |
| Accessibility | 8.0 | 8.6 | `MIN_TOUCH_TARGET = 48`, reduced-motion primitives, non-color status badges, screen-reader labels & roles across buttons/tabs; TalkBack physical sweep still recommended. |
| Privacy & Security | 8.5 | 9.2 | 100% local storage, no telemetry/ads, no secrets in client, JSON export & complete delete (including OS notifications & secondary caches). |
| Code Quality | 8.6 | 9.3 | `tsc --noEmit` PASS, `expo lint` 0 warnings/0 errors, `check:slop` PASS, zero unused imports/dead dev routes in release native mode. |
| Android Release Readiness | 6.5 | 8.0 | `expo-doctor` 20/20 PASS, `expo export --platform android` 0 errors, `eas.json` + `.github/workflows/android-apk.yml` configured; **NOT YET PRODUCTION-RELEASED** due to missing local JDK/SDK APK build verification & pending scholar sign-off. |

---

## 4. Final Production Acceptance Verdict

**Status:** **TECHNICALLY VERIFIED PREVIEW / CONDITIONAL BLOCK ON PRODUCTION RELEASE**

- **Resolved in Workspace:** All identified P1/P2 functional, search, database, notification-logic, safe-area, Qibla, and UX issues have been fixed and retested cleanly (`34/34` Jest, `23/23` E2E, `20/20` `expo-doctor`, Android Hermes JS export exit `0`).
- **Remaining Release Blockers Before Play Store / Public Release (`strict_approved`):**
  1. **Qualified Islamic Scholar Review:** Switch `useAppStore` default visibility only after independent human scholars approve each record (`reviewStatus = 'approved'`), as required by `CONTENT-POLICY.md`. Currently `strict_approved` intentionally returns `0` items to prevent unreviewed publication.
  2. **Physical Android APK Build & Device Testing:** Execute `.github/workflows/android-apk.yml` (or `eas build -p android --profile preview`) and verify cold boot, SQLite upgrade migration, Qibla magnetometer calibration, and OS notification alarms on physical Android devices (320dp–430dp).

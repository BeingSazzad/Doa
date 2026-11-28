# AMAL (আমল) — QA & Automation Test Results (`QA-TEST-RESULTS.md`)

**Test Execution Date:** 2026-11-28 (Post-Final-Edit Run)  
**Test Environment:** Windows 11, Node.js v24.18.0, Jest (`--runInBand`), Playwright Chromium (`390x844` mobile shell against live Expo Web server `http://localhost:8081`), `expo-doctor`, `expo export --platform android`.

---

## 1. Automated Verification Summary

| Check | Command | Scope | Result | Details |
|---|---|---|---|---|
| Anti-Slop Copy Check | `npm.cmd run check:slop` | 102 files in `app/` + `src/` | **PASS** | 0 AI-slop violations; 4 punctuation exemptions in religious source text |
| ESLint / Expo Lint | `npx.cmd expo lint` | Entire `amal` TS/TSX codebase | **PASS** | 0 errors, 0 warnings |
| TypeScript Strict Check | `npm.cmd run typecheck` (`tsc --noEmit`) | Entire `amal` project | **PASS** | 0 type errors |
| Jest Unit & Integration | `npm.cmd test -- --runInBand` | 7 suites / 34 tests | **PASS** | `qibla.test.tsx`, `ui-screens.test.tsx`, `content-integrity.test.ts`, `app-store.test.ts`, `hijri-fasting.test.ts`, `notifications.test.ts`, `prayer-timeline.test.ts` — 34/34 passed |
| Expo Project Health | `npx.cmd expo-doctor` | 20 SDK 54 compatibility checks | **PASS** | 20/20 checks passed |
| Playwright E2E Suite | `node .../scratch/qa_e2e_clicks.mjs` | 23 interactive flows | **PASS** | 23/23 checks passed, `consoleErrors: []`, `pageErrors: []` |
| Android Hermes JS Export | `npx.cmd expo export --platform android` | 4,178 modules + 61 assets | **PASS** | Exited 0; generated `8.3MB` Hermes bytecode (`entry-*.hbc`) |

---

## 2. Playwright End-to-End Interactive Checks (23 / 23 Passed)

1. `welcome-visible` — Welcome screen loads cleanly (`শুরু করুন`)
2. `interests-route` — Interest selection step navigates (`onboarding/interests`)
3. `location-route` — District selection step navigates (`onboarding/location`)
4. `notifications-route` — Notification onboarding step navigates (`onboarding/notifications`)
5. `home-loaded-after-onboarding` — Home renders live prayer countdown, greeting → date → quiet location order, and `নামাজ আমল` quick action
6. `qibla-no-english-only-bug` — Qibla displays Bengali district (`মৌলভীবাজার • পশ্চিম • কাবা ৫৩০০ কিমি`), Qibla bearing (`২৭৭.৪°`), clean dial without bottom card clutter
7. `prayer-times-no-gmt6` — Prayer times renders 12h Bengali labels (zero `GMT+6`/`পূর্বাহ্ণ`), 7-day weekday/date bar, and prev/next week navigation
8. `dua-copy-button-removed` — Verified `কপি` clutter button absent on Dua detail
9. `dua-favorite-toggled` — Favorite toggle updates state cleanly (`সংরক্ষিত`)
10. `dua-overflow-sheet-opens` — `⋮` overflow sheet opens cleanly
11. `amal-empty-validation` — Empty Amal title shows inline validation error (`অনুগ্রহ করে আমলের নাম লিখুন।`)
12. `amal-12h-preview` — 12h Bengali reminder time preview updates live
13. `amal-saved-shows-in-list` — Saved custom Amal persists and displays in list
14. `tasbih-reset-works-on-web` — Tasbih increment & web confirmation reset returns count to `০ / ৩৩`
15. `reminder-prefilled-deed-visible` — `/reminders/configure?duaId=amal-jumuah-early-bath` pre-fills non-top-10 deed
16. `reminder-12h-live-preview` — Reminder time picker displays live 12h Bengali period preview
17. `reminders-list-shows-12h-time` — Configured reminder displays cleanly in Reminders screen
18. `fasting-plan-add-loaded` — Upcoming fasting flow loads cleanly
19. `virtuous-deeds-loaded` — Virtuous deeds screen (`/amal/virtuous`) loads cleanly
20. `report-empty-validation` — Content report screen (`/report`) rejects empty submissions
21. `home-layout-reorder-ok` — Home section visibility/reordering screen loads
22. `privacy-export-ok` — JSON privacy export executes without error
23. `motion-demo-ok` — Web motion preview renders (redirect-gated on native release builds)

---

## 3. Rendered Screenshot Inspection Ledger

- Inspected mobile web renders at `390x844` (`v21_dua_detail.png`, `v22_home.png`, `v22_qibla.png`, `v22_prayer_times.png`, plus earlier `v18_virtuous.png`, `v18_cat_daily.png`, `v16_salah_guide.png`):
  - Zero horizontal overflow, zero text truncation on buttons/tabs, legible Arabic (`Noto Naskh Arabic`) and Bengali (`Anek Bangla`), clean top & bottom safe breathing space, consistent emerald/sage styling.

---

## 4. Physical Android & External Test Limitations (`NOT TESTED` / `BLOCKED`)

| Journey / Feature | Status | Exact Reason / Environment Blocker |
|---|---|---|
| Fresh Android APK Gradle compile (`./gradlew assembleRelease`) | **BLOCKED (Local)** | Local Windows environment lacks JDK 17 (`java` not installed) and Android SDK (`ANDROID_HOME=NOT_SET`); automated via GitHub Actions workflow `.github/workflows/android-apk.yml` |
| Physical-device OS alarm delivery, reboot persistence, battery optimization & background playback (`Journeys C, D, H, I`) | **NOT TESTED ON DEVICE** | No Android emulator or physical USB device connected; verified logic via `notifications.test.ts` (fixed timestamps) and Jest |
| Physical Magnetometer + Accelerometer 3D tilt-compensated compass rotation (`Qibla`) | **NOT TESTED ON DEVICE** | Browser environment disables native hardware sensors; rotation matrix math (`computeTiltCompensatedHeading` at 0°, 90°, 45° tilt) verified in `tests/qibla.test.tsx` |
| Offline MP3 streaming & `expo-file-system` binary download (`Journey B, E, F, G`) | **NOT TESTED ON DEVICE** | File-system download & native `expo-audio` require Android runtime; playback state & unavailable-audio handling covered in `tests/app-store.test.ts` |
| Upgrade migration on pre-existing `amal_v1.db` APK install | **NOT TESTED ON DEVICE** | Requires installing new APK over an existing v1 install; additive SQLite migrations & withdrawn-row archival verified by schema inspection |

# AMAL (আমল) — Master Product & Engineering Plan

> **Tagline:** ছোট ছোট আমল, সুন্দর হোক জীবন।  
> **Platform:** Native Mobile Application (Android-first, iOS-compatible, Expo Web preview for development)  
> **Primary Language:** Bengali (`bn-BD`), with Arabic (`ar`) original texts and English (`en`) technical/transliteration support.

---

## 1. Executive Summary

Amal (আমল) is a native Islamic companion mobile application built with React Native and Expo for Bengali-speaking Muslims, especially users in Bangladesh. Unlike generic Islamic directories overloaded with unverified content, ads, or cluttered dashboards, Amal prioritizes:

1. **Islamic Content Integrity First** — Strictly sourced Quranic verses and Sahih/Hasan hadith with traceable primary references, honest verification states, and zero fabricated claims, counts, or virtues.
2. **Personalized Daily Relevance** — Answering three core user questions immediately:
   - *What authentic dua or amal can I perform for my current situation?*
   - *What upcoming fasting opportunities should I know about?*
   - *What is the authentic Islamic evidence for this practice?*
3. **Bangladesh-First Hijri Calendar & Smart Fasting Plans** — Separating Bangladesh moon-sighting calendar estimates/confirmations from Saudi dates, and scheduling automatic 2-day and 1-day native reminders when a user saves a fasting plan.
4. **Offline-First & Privacy-Respecting** — Local SQLite storage, zero mandatory login, zero trackers, zero public worship leaderboards, and user-controlled data export/deletion.

---

## 2. User Personas & Core Needs

| Persona | Background | Primary Goals | Key Pain Points |
|---|---|---|---|
| **রাহাত (Rahat, 26)** | Software engineer in Dhaka | Quick authentic duas for daily stress, rizq, and morning/evening adhkar; audio to learn pronunciation | Overwhelmed by unverified Facebook posts; wants exact Sahih references and clean Bengali UI |
| **তাসনিম (Tasnim, 31)** | Teacher & mother in Chattogram | Track Ayyam al-Bid, Monday/Thursday fasts, Shawwal 6 fasts; needs advance reminders so she prepares Suhoor | Often realizes Ayyam al-Bid or Arafah passed because Saudi dates differ from Bangladesh |
| **জাহিদ (Jahid, 42)** | Small business owner in Sylhet | Quiet daily istighfar, tasbih counter, prayer times, and debt/rizq duas offline | Dislikes ad-heavy apps, noisy gamification, and confusing English-only interfaces |

---

## 3. Core Value Proposition

- **Trustworthy:** Every dua, amal, and fasting rule carries explicit source metadata (`surahNumber`, `ayahNumber`, `hadithCollection`, `hadithNumber`, `hadithGrade`, `sourceUrl`) and honest review status.
- **Actionable:** Users don't just read; they favorite, pin to Home, play audio inline, add to Daily Amal, track Tasbih, and save Fasting Plans with automatic 2-day / 1-day reminders.
- **Calm & Bengali-First:** Minimalist forest-green (`#174C3C`) and warm ivory (`#F7F8F4`) palette, crisp `Noto Sans Bengali` and `Noto Naskh Arabic` typography, generous whitespace, and native Android ergonomics.

---

## 4. Phased Implementation Roadmap

### Phase 1 — Product, Design System & Foundation
- Complete product documentation (`PLAN.md`, `PRD.md`, `UX-FLOWS.md`, `DESIGN-SYSTEM.md`, `ARCHITECTURE.md`, `DATABASE.md`, `CONTENT-POLICY.md`, `QA-CHECKLIST.md`, `README.md`).
- Initialize Expo SDK TypeScript project under `amal/` with Expo Router, NativeWind, Zustand, Zod, Expo SQLite, Expo Notifications, Expo Audio, Reanimated, and Safe Area Context.
- Build semantic light/dark design tokens, typography setup, centered mobile viewport wrapper for Expo Web preview, and core reusable UI primitives.

### Phase 2 — Database, Content Dataset & Core Dua Experience
- Implement SQLite schema, migrations, repository layer, and web storage adapter.
- Curate source-verified demonstration dataset (Quranic & Sahih/Hasan duas, categories, interests, evidence records, fasting rules, Islamic events).
- Implement Onboarding (Welcome, Interests, Location, Notification intro), Home screen, Dua Categories, Dua Listing, Search & Search Results, Dua Details, Quranic Duas, Favorites & Personal Collections, and Global Audio Player with Sticky Mini-Player + Full Player.

### Phase 3 — Bangladesh Hijri Calendar, Fasting & Smart Reminders
- Implement Bangladesh-first Hijri calendar engine (estimated vs confirmed status, sunset transition awareness, manual/verified override flow, prohibited fasting dates exclusion).
- Implement Fasting module tabs (আসন্ন, আমার পরিকল্পনা, ক্যালেন্ডার, ইতিহাস), Fasting Details, Add/Edit Fasting Plan, Recurring rule support (Monday/Thursday, Ayyam al-Bid, Shawwal 6), overlap consolidation, and calendar correction rescheduling.
- Implement native Expo Notifications service (channels, 2-day & 1-day default reminders, Suhoor/Iftar optional reminders, deep links, cancellation, reconciliation on startup, honest permission-denied & web-unsupported states).

### Phase 4 — Daily Companion & Tools
- Implement Daily Amal (Sunnah vs personal goals, completion tracking, undo, private history).
- Implement Digital Tasbih (target vs free-count, undo, reset confirmation, haptic feedback, persistent session, history).
- Implement Prayer Times (using `adhan` astronomical library with Bangladesh/Karachi/MWL methods, Hanafi/Shafi Asr, Tahajjud last-third calculation, Suhoor/Iftar) & Qibla Direction.
- Implement More tab screens (Settings, Personalization, Home Customization, Notification Settings, Appearance, Offline Downloads, Data Export/Deletion, About & Sources, Report Incorrect Information).

### Phase 5 — Testing, Visual Audit & EAS Packaging
- Jest + React Native Testing Library unit & integration tests covering database repositories, fasting calculations, notification scheduling logic, audio single-playback state, and content integrity rules.
- Expo Web visual inspection across mobile viewports (`360px`, `390px`, `412px`) in light and dark themes.
- Maestro E2E flows under `maestro/`.
- `app.config.ts`, `eas.json` (`development`, `preview` APK, `production` AAB), `npx expo-doctor` validation, and honest build/environment report.

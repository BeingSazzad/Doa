# AMAL (আমল) — Product Requirements Document (PRD)

## 1. Product Vision & Scope

**Amal (আমল)** — *ছোট ছোট আমল, সুন্দর হোক জীবন।* — is an offline-first, privacy-respecting native Android (and iOS-compatible) Islamic companion built for Bengali-speaking Muslims, centered on Bangladesh's local Hijri calendar and daily spiritual practice.

### Three Core Questions Answered
1. **What authentic dua or amal can I perform for my current situation?** → Interest-based personalization, categorized & searchable Dua Library, Daily Amal routines.
2. **What upcoming fasting opportunities should I know about?** → Chronological Bangladesh-aware Nafl Fasting feed, Fasting Plans, automatic 2-day/1-day reminders.
3. **What is the authentic Islamic evidence for this practice?** → Mandatory Evidence blocks on every Dua, Amal, Fasting Rule, and Islamic Event with explicit source & grading transparency.

---

## 2. Non-Goals (Strictly Excluded)
- Mandatory login or account wall.
- Social feeds, public profiles, worship leaderboards, or faith scores.
- Advertisements, subscriptions, or third-party tracking SDKs.
- AI-generated religious rulings, invented dua counts, or fabricated virtues.
- Separate desktop website layout (Expo Web renders the mobile viewport only for dev preview).

---

## 3. Information Architecture & Primary Navigation

### Bottom Tab Bar (5 Tabs)
1. **হোম (Home)** — Personal worship & fasting command center.
2. **দোয়া (Dua Library)** — Categories, Search, Quranic Duas, Morning/Evening Adhkar, Favorites.
3. **রোজা (Fasting)** — Upcoming fasts, My Plan, Bangladesh Hijri Calendar, History, Islamic Events.
4. **আমার আমল (My Amal)** — Daily routine, Digital Tasbih, Personal reminders, Favorite collections, Private history.
5. **আরও (More)** — Prayer times, Tahajjud, Qibla, Personalization, Home customization, Notification settings, Appearance, Offline downloads, Data & Privacy, About & Sources, Report Incorrect Info.

---

## 4. Functional Requirements

### 4.1 Onboarding (Optional & Skippable)
- **Welcome:** Concise Bengali value proposition; zero forced sign-up.
- **Personal Interests:** Multi-select from 11 life/spiritual themes (রিজিক ও বরকত, চাকরি ও ব্যবসা, গুনাহ মাফ ও তওবা, বিয়ে ও পরিবার, ঋণমুক্তি, মানসিক প্রশান্তি, সুস্থতা ও শিফা, জ্ঞান ও শিক্ষা, বিপদ থেকে সুরক্ষা, ঈমান ও আত্মশুদ্ধি, আখিরাতের কল্যাণ).
- **Location:** Default Bangladesh (Dhaka/major districts selectable + manual city/country + optional GPS).
- **Reminders:** Clear explanation of fasting & daily amal reminders before requesting OS permission; skippable.

### 4.2 Home Screen
- **Header:** Islamic greeting, Gregorian date, Bangladesh Hijri date with date-status indicator (`আনুমানিক` / `নিশ্চিত`), Notification bell, Settings button.
- **My Next Fast:** Nearest saved fast (or nearest eligible upcoming fast with "আমার পরিকল্পনায় যোগ করুন" if none saved). Shows Hijri date, BD Gregorian date, weekday, countdown, fasting days, reminder status, and quick actions.
- **Quick Access:** Compact 4-tile grid (`সব দোয়া`, `নফল রোজা`, `তাসবিহ`, `দৈনিক আমল`).
- **My Favorite Duas:** Pinned & favorited duas with quick inline play, short reference, open details, reorder/pin support.
- **For You (আপনার জন্য):** Distinct from Favorites; filtered by selected interests with "আগ্রহ পরিবর্তন" action.
- **Upcoming Nafl Fasts:** Chronological list avoiding duplication with My Next Fast where appropriate.
- **Today's Amal:** Configured daily routine & time-relevant practices with completion toggles.
- **Home Customization:** Show/hide sections, reorder sections, pin favorites, edit shortcuts.

### 4.3 Dua Library, Search & Details
- **20 Required Categories** covering Rizq, Forgiveness, Anxiety, Marriage/Family, Career, Debt, Healing, Protection, Knowledge, Morning/Evening Adhkar, Sleep, Waking, Travel, Food, Home entry/exit, Salah, Fasting/Ramadan, Quranic Duas, Parents/Children, Jannah/Akhirah.
- **Search:** Instant filtering across Bengali title/meaning/pronunciation, Arabic text (normalized without diacritics), English keywords, and transliteration variants (`rizq`, `istighfar`, `shifa`, `sleep`, `debt`, etc.).
- **Filters:** Category, Quranic, Hadith, Favorites, Audio available, Daily Amal.
- **Dua Details:** Title, Arabic RTL (`Noto Naskh Arabic`), Bengali pronunciation (with explicit learning-aid disclaimer), Bengali meaning, context, when to recite (or `নির্দিষ্ট সময় প্রমাণিত নয়।`), repetition count (or `নির্দিষ্ট সংখ্যা প্রমাণিত নয়।`), established virtues (omitted if none), conditions, full Quran/Hadith evidence, source URL, scholarly note if applicable, and actions (Play, Favorite, Copy, Share, Pin to Home, Add to Daily Amal, Set Reminder, Open Tasbih, Report Incorrect Info).

### 4.4 Audio Playback System
- Global Zustand audio state backed by `expo-audio` (with clean web fallback).
- Single-track playback rule: starting track B immediately stops track A.
- Controls: Play/Pause, Resume, Seek, Duration/Progress, Speed (`0.5x`, `0.75x`, `1x`), Repeat toggle & listening repeat count, Sticky Mini-Player above bottom tabs, Full Audio Player modal, Offline audio download manager (`expo-file-system`), honest unavailable state when an asset has no verified recording.

### 4.5 Fasting Module, Bangladesh Hijri Calendar & Smart Reminders
- **Fasting Rules:** Monday, Thursday, Ayyam al-Bid (13, 14, 15 Hijri), Day of Arafah (9 Dhul Hijjah — non-pilgrims), First 9 days of Dhul Hijjah, Ashura (10 Muharram + recommended 9th/11th), Muharram voluntary fasts, 6 days of Shawwal, Sha'ban voluntary fasts, Fasting of Dawud (AS).
- **Prohibited Dates Guard:** Eid al-Fitr (1 Shawwal), Eid al-Adha (10 Dhul Hijjah), and Days of Tashreeq (11–13 Dhul Hijjah) are strictly blocked from planning.
- **Calendar Corrections:** Updating a Hijri month override recalculates occurrences, updates active fasting plans, cancels outdated notifications, schedules corrected notifications, and logs a user notification banner.
- **Smart Reminders:** Saving a fasting plan automatically prepares 2-days-before and 1-day-before reminders (plus optional 7-day, Suhoor, Fajr, Iftar, post-Iftar prompts). Overlapping fasts on the same Gregorian date consolidate redundant alerts while preserving separate plan intentions and counting 1 unique completed fasting date in history.

### 4.6 Daily Amal, Tasbih, Prayer Times & Settings
- **Daily Amal:** Distinguishes Sunnah-prescribed practices vs `ব্যক্তিগত লক্ষ্য` (personal goals). Track completions with undo and private history.
- **Digital Tasbih:** Select dhikr or custom target, large ergonomic tap zone, haptic feedback, undo last tap, reset confirmation dialog, session persistence across restarts, Tasbih history.
- **Prayer Times & Qibla:** Astronomical calculation via `adhan` library for Bangladesh districts & global cities; displays Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha, next prayer countdown, Suhoor end, Iftar time, Last Third of Night (Tahajjud), and Qibla compass bearing.
- **Data & Privacy:** Export local JSON backup, delete all personal data with confirmation, view content policy & source citations, submit local/structured incorrect-information reports.

---

## 5. Complete Screen Inventory (41 Screens / Routes Mapped)

All 41 required screens are mapped cleanly into Expo Router stack, tab, and modal routes (with inline bottom sheets where ergonomically superior):
1. Splash (`/`) -> 2. Welcome (`/onboarding/welcome`) -> 3. Interest Selection (`/onboarding/interests`) -> 4. Location (`/onboarding/location`) -> 5. Notification Intro (`/onboarding/notifications`) -> 6. Home (`/(tabs)/index`) -> 7. Dua Categories (`/(tabs)/duas`) -> 8. Dua Listing (`/duas/category/[id]`) -> 9. Search (`/duas/search`) -> 10. Search Results (integrated live view in `/duas/search`) -> 11. Dua Details (`/duas/[id]`) -> 12. Quranic Duas (`/duas/quranic`) -> 13. Favorites (`/favorites`) -> 14. Collection Details (`/favorites/collection/[id]`) -> 15. Create Collection (sheet/modal in `/favorites`) -> 16. Full Audio Player (`/audio-player`) -> 17. Upcoming Nafl Fasts (`/(tabs)/fasting`) -> 18. Fasting Details (`/fasting/[ruleId]`) -> 19. Add to Fasting Plan (`/fasting/plan/add`) -> 20. My Fasting Plan (`/(tabs)/fasting?tab=plan`) -> 21. Edit Fasting Plan (`/fasting/plan/[id]`) -> 22. Fasting History (`/(tabs)/fasting?tab=history`) -> 23. Islamic Calendar (`/(tabs)/fasting?tab=calendar`) -> 24. Islamic Event Details (`/fasting/event/[id]`) -> 25. Reminder Configuration (`/reminders/configure`) -> 26. Notifications (`/reminders/index`) -> 27. Daily Amal (`/(tabs)/amal`) -> 28. Add/Edit Amal (`/amal/edit`) -> 29. Dhikr Details (`/amal/dhikr/[id]`) -> 30. Digital Tasbih (`/tasbih`) -> 31. Tasbih History (`/tasbih/history`) -> 32. Prayer Times (`/tools/prayer-times`) -> 33. Qibla Direction (`/tools/qibla`) -> 34. Personalization Settings (`/settings/personalization`) -> 35. Home Customization (`/settings/home-layout`) -> 36. Notification Settings (`/settings/notifications`) -> 37. Appearance Settings (`/settings/appearance`) -> 38. Offline Downloads (`/settings/downloads`) -> 39. Data and Privacy (`/settings/privacy`) -> 40. About and Sources (`/settings/about`) -> 41. Report Incorrect Information (`/report`).

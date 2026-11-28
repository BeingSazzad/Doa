# AMAL (আমল) — QA & Verification Checklist (`QA-CHECKLIST.md`)

---

## 1. Religious Authenticity & Integrity
- [ ] Unapproved content (`draft`, `rejected`, `pending_scholar_review`) is strictly blocked when `strictProductionMode` is enabled.
- [ ] Demonstration dataset carries transparent `pending_scholar_review` / source-verified notice—zero fabricated scholar names, dates, or approval badges.
- [ ] Every Quranic dua includes exact Surah name, Surah number, Ayah number, and verified Arabic text.
- [ ] Every Hadith dua includes collection name, hadith number, grading, grading authority, and direct source URL.
- [ ] Missing specific timings display `নির্দিষ্ট সময় প্রমাণিত নয়।`; missing specific counts display `নির্দিষ্ট সংখ্যা প্রমাণিত নয়।`.
- [ ] Bengali pronunciation includes the learning-aid disclaimer.
- [ ] Prohibited fasting dates (1 Shawwal, 10–13 Dhul Hijjah) cannot be added to a fasting plan.
- [ ] Islamic events (e.g., Shab-e-Miraj, Shab-e-Barat) are separated from recommended fasting rules and include neutral scholarly notes.

## 2. Dua Library, Search, Favorites & Audio
- [ ] Search supports Bengali, Arabic (with or without diacritics), English, and transliteration keywords.
- [ ] Empty search query and zero-result queries render helpful Bengali empty states—never fabricated duas.
- [ ] Favoriting a dua immediately updates Home (`আমার প্রিয় দোয়া`) and Favorites screen.
- [ ] Pinning to Home and reordering favorites persist across app restart.
- [ ] Removing a favorite does not delete existing Daily Amal routines or reminders.
- [ ] Changing personal interests immediately updates Home (`আপনার জন্য`) recommendations.
- [ ] Only one audio track plays at a time; starting another stops the previous audio.
- [ ] Speed (`0.5x`, `0.75x`, `1x`), repeat, pause/resume, and unavailable-audio messaging work cleanly.

## 3. Fasting, Hijri Calendar & Smart Reminders
- [ ] Upcoming fasts render chronologically with Bangladesh Gregorian date, Hijri date, weekday, countdown, and date status (`আনুমানিক` / `নিশ্চিত`).
- [ ] Nearest saved fast appears on Home (`আমার পরবর্তী রোজা`).
- [ ] Saving a fast prepares default 2-day and 1-day reminders.
- [ ] Recurring fast prompt explicitly asks *This occurrence only* vs *Every eligible occurrence*.
- [ ] Overlapping fasts on the same date consolidate redundant reminders while keeping separate plan intentions.
- [ ] Fasting history counts unique completed calendar dates.
- [ ] Removing or editing a fasting plan cancels outdated reminders and schedules corrected ones.
- [ ] Calendar override recalculates dates, updates affected plans, and reschedules reminders.
- [ ] Denied notification permission shows honest warning state—never fake "Scheduled" confirmation.
- [ ] Expo Web clearly informs user that native background notifications are unsupported in browser preview.

## 4. Daily Amal, Tasbih, Prayer Times & Navigation
- [ ] Daily Amal clearly distinguishes Sunnah practices from `ব্যক্তিগত লক্ষ্য`.
- [ ] Digital Tasbih supports tap increment, haptic toggle, undo, reset confirmation, and restart persistence.
- [ ] Prayer Times calculate dynamically using `adhan` for Bangladesh & custom locations (including Last Third / Tahajjud, Suhoor, Iftar).
- [ ] Light and dark themes maintain accessible contrast across `320px`–`430px` mobile viewports.
- [ ] Sticky audio mini-player never overlaps bottom tabs or scroll content.
- [ ] Android back navigation and notification deep links route accurately.

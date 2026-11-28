# AMAL (আমল) — End-to-End UX Flows

---

## Flow A: Favorite a Dua & Pin to Home
1. User browses **Home**, **Dua Categories**, or **Search Results**.
2. User taps a dua item → opens **Dua Details (`/duas/[id]`)**.
3. User taps **প্রিয়তে যোগ করুন (Favorite)** → `favorites` table updates immediately; Zustand store notifies subscribers.
4. Dua immediately appears in **Favorites (`/favorites`)** and in **Home → আমার প্রিয় দোয়া**.
5. User can tap **হোমে পিন করুন (Pin to Home)** to keep it prioritized at the top of Home, reorder pinned/favorite items, tap inline **Play** to trigger the global mini-player, or remove favorite (without deleting any existing Daily Amal routine or reminder).

---

## Flow B: Plan a Fast & Automatic Smart Reminders
1. User opens **রোজা (Fasting)** tab → **আসন্ন (Upcoming)** list sorted chronologically.
2. User taps an eligible fast (e.g., *আরাফার রোজা* or *আইয়ামে বীজের রোজা*) → opens **Fasting Details (`/fasting/[ruleId]`)**.
3. User taps **আমার পরিকল্পনায় যোগ করুন (Add to My Plan)** → opens **Add to Fasting Plan (`/fasting/plan/add`)**.
4. For recurring rules (Monday/Thursday/Ayyam al-Bid), app explicitly asks:
   - *শুধুমাত্র এই তারিখ (Only this occurrence)*
   - *প্রতিটি প্রযোজ্য তারিখ (Every eligible occurrence)*
5. For flexible monthly fasts (e.g., 6 days of Shawwal), user picks specific eligible dates (prohibited dates disabled).
6. Default reminders are pre-selected: **২ দিন আগে** and **১ দিন আগে** (plus optional 7-day, Suhoor, Iftar).
7. On **Save**:
   - Checks notification permission; if granted, schedules valid future local notifications and saves unique notification IDs in SQLite `notifications` table.
   - If denied, saves the fasting plan honestly and marks reminder state as *অনুমতি প্রয়োজন (Permission needed)* — never faking success.
   - Nearest upcoming saved fast immediately displays in **Home → আমার পরবর্তী রোজা**.
8. On fasting day / after Iftar, user explicitly marks **সম্পন্ন (Completed)** or **বাদ দেওয়া হয়েছে (Skipped)**. Unique calendar dates are counted once in Fasting History even if multiple fast intentions overlapped on that date.

---

## Flow C: Personalized Recommendations
1. During **Onboarding** or later in **More → পছন্দ ও আগ্রহ (Personalization Settings)**, user selects/updates interests (e.g., *রিজিক ও বরকত*, *গুনাহ মাফ ও তওবা*, *বিয়ে ও পরিবার*).
2. Preferences persist to SQLite `user_preferences`.
3. **Home → আপনার জন্য (For You)** immediately recomputes recommendations matching selected `interestIds`, excluding already-favorited items if desired or keeping the sections clearly distinct.
4. User opens a recommended dua → Favorites or adds to Daily Amal.

---

## Flow D: Daily Amal & Digital Tasbih
1. From **Dua Details** (tap *দৈনিক আমলে যোগ করুন*) or **আমার আমল (My Amal)** tab (tap *নতুন আমল*), user configures title, linked dua (optional), time of day, recurrence, target count (clearly distinguishing Sunnah counts from `ব্যক্তিগত লক্ষ্য`), and optional reminder.
2. On **আমার আমল**, Today's routines show progress (`0/3`, `33/33`) and one-tap increment or complete/undo controls.
3. User can open **Digital Tasbih (`/tasbih`)** for focused counting with large tap target, subtle haptic pulse, **এক ধাপ পেছনে (Undo)**, and **রিসেট (Reset)** confirmation dialog. Session persists across app termination.

---

## Flow E: Global Audio Playback & Offline Listening
1. User taps **Play** on any dua row (Home, Favorites, Category list, Search, Dua Details, or Daily Amal) that has an approved audio asset.
2. If another dua is currently playing, it stops immediately before the new track starts.
3. **Sticky Mini-Player** appears cleanly above the bottom navigation bar (with bottom padding adjusted so lists are never obscured).
4. Tapping the Mini-Player opens **Full Audio Player (`/audio-player`)** with seek bar, speed (`0.5x`, `0.75x`, `1x`), repeat & repeat-count, and **অফলাইনে সংরক্ষণ (Download)** via `expo-file-system`.
5. If offline and downloaded, playback uses the local file URI automatically; if unrecorded or unavailable, UI states honestly: *অডিও রেকর্ডিং এখনো যুক্ত হয়নি* or *অফলাইনে শুনতে আগে ডাউনলোড করুন*.

---

## Flow F: Bangladesh Calendar Correction & Reconciliation
1. A verified Bangladesh moon-sighting calendar override arrives (e.g., Sha'ban has 29 vs 30 days, shifting 1 Ramadan or Ayyam al-Bid by 1 day).
2. `CalendarService.applyOverride()` updates canonical `calendar_overrides` & recalculates `fasting_occurrences`.
3. `FastingPlanService.reconcileWithCalendar()` updates affected `user_fasting_plans` and countdowns.
4. `NotificationService.reconcileAllReminders()` cancels outdated notification IDs for shifted dates and schedules corrected future reminders.
5. An in-app notice informs the user of the updated local date and rescheduled reminders.

---

## Flow G: Offline-First Usage
1. Device is offline (Airplane mode / no Wi-Fi).
2. App opens immediately from local SQLite database with all verified text, Arabic, Bengali translations, references, saved favorites, routines, Tasbih sessions, and downloaded audio.
3. Calendar displays last-updated timestamp and local status (`সর্বশেষ আপডেট` / `আনুমানিক`).
4. Any report or future sync action queues gracefully or informs the user clearly without silent failure.

# AMAL (আমল) — Islamic Content Integrity & Verification Policy (`CONTENT-POLICY.md`)

> **Core Principle:** Accuracy, authenticity, and religious integrity take absolute priority over content quantity, user engagement, or feature completeness.

---

## 1. Accepted vs. Strictly Excluded Content

### Accepted
- Verified Quranic verses (text verified against Uthmani/standard script with exact Surah & Ayah numbers).
- Authentic **Sahih** hadith from recognized primary collections (Sahih al-Bukhari, Sahih Muslim, and authenticated chapters in Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Ahmad, Hisn al-Muslim).
- Verified **Hasan** hadith with documented grading and grading authority.
- Widely recognized scholarly positions presented neutrally when valid disagreement exists (e.g., Ashura 9th+10th vs 10th+11th; Shawwal 6 fasts consecutive vs non-consecutive).

### Strictly Excluded
- **Da'if** (weak) or **Mawdu'** (fabricated) hadith.
- Unverified quotes, folk stories, or social-media "viral" duas.
- Invented Arabic text, unverified transliterations presented as exact, or fabricated Quranic references.
- Unsupported virtues or guaranteed worldly outcomes (e.g., *"read X times for guaranteed wealth/marriage/job"*).
- Unestablished repetition counts or timings attached to general duas without evidence.
- AI-fabricated religious claims or missing references filled by guessing.

---

## 2. Mandatory Evidence Schema

Every `Dua`, `DailyAmalTemplate`, `FastingRule`, and `IslamicEvent` must link to one or more `Evidence` records containing:

- `sourceType`: `'quran' | 'hadith' | 'scholarly_consensus'`
- `sourceName`: e.g. `"সহীহ বুখারী"`, `"আল-কুরআন"`
- `surahName` / `surahNumber` / `ayahNumber` (for Quran)
- `hadithCollection` / `hadithNumber` / `hadithGrade` / `gradingAuthority` (for Hadith)
- `originalText`: Exact Arabic reference text
- `sourceUrl`: Direct traceable reference (`https://quran.com/...`, `https://sunnah.com/...`, `https://dorar.net/...`)
- `supportedClaim`: Precisely what the reference proves (and nothing beyond it)
- `conditions`: Any Shariah conditions (e.g., Arafah fast is for non-pilgrims)
- `verificationStatus`: `'draft' | 'source_verified' | 'translation_reviewed' | 'pending_scholar_review' | 'approved' | 'rejected'`
- `reviewedAt` & `reviewerId`: `null` unless verified by a real human reviewer — **never fabricated**.

---

## 3. Mandatory Content Review Workflow

```
Draft
  → Source Verification (Primary Arabic text & reference URL checked)
  → Arabic & Bengali Translation Review (Tashkeel, meaning accuracy)
  → Qualified Scholar Review (Islamic scholar signs off)
  → Approved
  → Published to Production Dataset
```

### Strict Production vs. Development Rule
- **Production Filter (`enforceApprovedOnly = true`):** Repositories return ONLY `reviewStatus === 'approved'` items. Any item in `draft`, `source_verified`, `pending_scholar_review`, `rejected`, or `archived` is blocked from user visibility.
- **Development / Demonstration Mode:** Because qualified human scholar sign-off is external to automated code generation, the initial dataset ships with verified primary-source references marked `pending_scholar_review` (and explicitly tagged `isDemoDataset = true`), **never** falsely labeled `approved` or given a fake scholar name/badge. The UI displays an honest, transparent banner:
  > *"প্রাথমিক উৎস যাচাইকৃত ডেমো ডেটা — চূড়ান্ত আলেম পর্যালোচনা প্রক্রিয়াধীন।"*
- Switching the content repository flag to `production` immediately enforces `reviewStatus === 'approved'`, proving the gate works end-to-end (and covered by automated tests).

---

## 4. Field Fallback Rules (Anti-Fabrication UI Rules)

- If `prescribedTiming` has no established specific time in the source → display: **“নির্দিষ্ট সময় প্রমাণিত নয়।”**
- If `prescribedCount` has no established specific repetition in the source → display: **“নির্দিষ্ট সংখ্যা প্রমাণিত নয়।”**
- If `virtues` has no specifically established virtue in the source → omit the virtues section completely.
- Always display the Bengali pronunciation disclaimer:
  > *"বাংলা উচ্চারণ কেবল শেখার সহায়ক হিসেবে দেওয়া হয়েছে; সঠিক তেলাওয়াত ও উচ্চারণের জন্য মূল আরবি ও বিশুদ্ধ অডিও অনুসরণ করুন।"*

---

## 5. Islamic Events & Calendar Integrity

- **Islamic Events ≠ Recommended Fasting Days:** Events like *শবে মেরাজ (Shab-e-Miraj)* or *শবে বরাত (Shab-e-Barat)* are categorized strictly as informational calendar events with neutral scholarly context—never promoted as established obligatory or special fasting/prayer rituals without authentic proof.
- **Bangladesh Hijri Calendar:** Mathematical tabular Hijri dates are always labeled `আনুমানিক (হিসাবভিত্তিক)` until confirmed by an official Bangladesh moon-sighting source or verified administrative override (`নিশ্চিত — স্থানীয় চাঁদ দেখা`). Saudi dates are shown only as separate reference context when helpful.
- **Prohibited Fasting Days:** 1 Shawwal (Eid al-Fitr), 10 Dhul Hijjah (Eid al-Adha), and 11–13 Dhul Hijjah (Days of Tashreeq) are strictly excluded from selectable fasting plans.

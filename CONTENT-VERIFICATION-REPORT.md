# AMAL (আমল) — Content Verification Report (`CONTENT-VERIFICATION-REPORT.md`)

**Report Date:** 2026-11-28  
**Verification Standard:** [CONTENT-POLICY.md](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/CONTENT-POLICY.md) & [COPY.md](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/amal/COPY.md)

---

## 1. Automated & Primary-Source Integrity Checks Performed

1. **Zod Schema & Foreign Reference Integrity (`validateSeedDataset`):**
   - Verified all 126 `EVIDENCES` entries contain valid `sourceType` (`quran` / `hadith`), non-empty Arabic `originalText`, traceable HTTPS `sourceUrl` (`quran.com`, `sunnah.com`, `dorar.net`), explicit `supportedClaim`, and `hadithGrade` + `gradingAuthority` for every Hadith record.
   - Verified 83/83 `DUAS`, 10/10 `FASTING_RULES`, 9/9 `ISLAMIC_EVENTS`, 12/12 `SALAH_GUIDES`, 12/12 `HIJRI_MONTH_GUIDES`, 12/12 `CURATED_COLLECTIONS`, and 8/8 `LIFESTYLE_PROFILES` resolve 100% of linked IDs (`AUD-001` fixed `fast-mon-thu` -> `fast-monday`).

2. **Weak / Fabricated / Exaggerated Claim Screening:**
   - **Grades Present Across 126 Evidences:** Quranic Ayahs (`quran`), Muttafaqun Alayh (`agreed_upon`), `sahih`, and verified `hasan` (with authority cited, e.g., Imam Bukhari, Imam Muslim, Imam Tirmidhi, Al-Albani, Shuaib Al-Arna'ut).
   - **Zero `da'if` or `mawdu'` Hadith** included in the active dataset.
   - **Anti-Fabrication UI Fallbacks Enforced in `duas/[id].tsx`:**
     - Items with `prescribedTimingBn === null` display `নির্দিষ্ট সময় প্রমাণিত নয়।`
     - Items with `prescribedCount === null` display `নির্দিষ্ট সংখ্যা প্রমাণিত নয়।`
     - Items with `virtuesBn === null` omit the virtues claim block rather than inventing rewards.
     - Action/social-only deeds (`action`, `social_deed`, 12 items) omit Arabic recitation, pronunciation, repetition, and audio controls.

3. **Arabic Script & RTL Normalization (`normalizeArabic`):**
   - Checked all 71 recitation entries (`arabicText` vs `arabicNormalized`) across diacritics, Alef variants, Ya, and Ta Marbuta: **71/71 passed (100% match)**.
   - Mandatory Bengali transliteration learning-aid disclaimer rendered consistently in `ArabicVerseBlock` (`বাংলা উচ্চারণ কেবল শেখার সহায়ক হিসেবে দেওয়া হয়েছে; সঠিক তেলাওয়াত ও উচ্চারণের জন্য মূল আরবি ও বিশুদ্ধ অডিও অনুসরণ করুন।`).

4. **Audio Recitation Integrity (`AUDIO_ASSETS`):**
   - Strictly restricted to 2 verified full-ayah Quranic recordings matching the exact displayed Arabic text word-for-word (`audio-quran-3-8` — Ali Imran 3:8; `audio-quran-2-255` — Al-Baqarah 2:255) from EveryAyah (`Mishary Rashid Alafasy 128kbps`).
   - Excerpted verses (`2:285-286`, `20:25-28`, `14:40-41`), multi-surah packages, and Hadith duas have `audioId = null` so mismatched audio is never played.

5. **Ruqyah, Munajat, Fasting & Disputed Occasions:**
   - Ruqyah (`/guides/ruqyah`) explicitly warns against shirk amulets, unverified diagnostics, and abandoning medical treatment, and never portrays headaches or anxiety as proof of Jinn/magic.
   - `শবে মেরাজ` and `শবে বরাত` are informational events with neutral scholarly caveats—never recommended as special innovated prayers or single-day fasts.
   - Forgiveness duas (`dua-sayyidul-istighfar`, `amal-jumuah-early-bath`, `dua-istighfar-zalamtu`, `amal-after-salah-istighfar-salam`) note major sins, sincere tawbah, and restitution of human rights (`হকুল ইবাদ`).

6. **Bengali Copy & Anti-Slop Audit (`npm run check:slop`):**
   - Scanned 102 files across `amal/app/` and `amal/src/`: **0 AI-slop violations**.

---

## 2. Explicit Human Review Blockers

- **Qualified Islamic Scholar Sign-Off:** Every religious item remains transparently tagged `reviewStatus: 'pending_scholar_review'` with `reviewerId: null` and `reviewedAt: null` (verified automatically by `tests/content-integrity.test.ts`). Automated code tooling cannot sign off as a human scholar; therefore public production deployment must hold until qualified scholars review and approve the inventory.
- **Audio Network Check in Restricted Sandbox:** Remote MP3 playback uses verified EveryAyah URLs; live remote audio streaming and offline MP3 download require network + physical Android device playback verification.

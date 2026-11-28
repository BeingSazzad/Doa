# AMAL (আমল) — Islamic Content Audit Inventory (`ISLAMIC-CONTENT-AUDIT.md`)

**Audit Scope:** Complete 100% inventory audit (no sampling) across `amal/src/content/` (`duas.ts`, `virtuousDeeds.ts`, `evidences.ts`, `fastingRules.ts`, `islamicEvents.ts`, `islamicGuides.ts`, `asmaulHusna.ts`, `audioAssets.ts`, `categories.ts`, `interests.ts`, `curationMap.ts`).  
**Policy Reference:** [CONTENT-POLICY.md](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/CONTENT-POLICY.md)

---

## 1. Summary Ledger

| Dataset | Total Records | Arabic Verified (`normalizeArabic`) | Primary Sources Linked | Current `reviewStatus` | `strict_approved` Eligibility | `verified_demo` Eligibility |
|---|---|---|---|---|---|---|
| `DUAS` (`duas.ts` + `virtuousDeeds.ts`) | 83 (71 recitation + 12 action/social) | 71 / 71 match `arabicNormalized` (100%) | 126 `EVIDENCES` entries | `pending_scholar_review` | Blocked until scholar sign-off | Eligible (`isDemoDataset: true`) |
| `FASTING_RULES` | 10 rules | N/A | 10 primary Hadith records | `pending_scholar_review` | Blocked until scholar sign-off | Eligible |
| `ISLAMIC_EVENTS` | 9 occasions | N/A | Linked Quran/Hadith proofs | `pending_scholar_review` | Blocked until scholar sign-off | Eligible |
| `SALAH_GUIDES` | 12 guides | Uses linked `DUAS` | Quran/Bukhari/Muslim/Abu Dawud/Tirmidhi/Nasa'i/Ibn Majah | Derived from `DUAS` | Follows linked `DUAS` | Eligible |
| `HIJRI_MONTH_GUIDES` | 12 months | Uses linked `DUAS`/`FASTING_RULES` | Quran/Sahihain + neutral fiqh warnings | Derived | Follows linked records | Eligible |
| `ASMAUL_HUSNA_99` | 99 names | 99/99 Arabic names present | Bukhari 2736, Muslim 2677 + Tirmidhi 3507 scholarly note | Informational guide + scholarly caveat | Needs scholar review | Eligible |
| `AUDIO_ASSETS` | 2 MP3 files | Full single-ayah word-for-word match (`3:8`, `2:255`) | EveryAyah (`Alafasy_128kbps`) | `isVerifiedRecording: true` | Eligible when linked dua approved | Eligible |

---

## 2. Core & Virtuous `DUAS` Inventory (All 83 Records)

> **Note on Columns:** Every entry links to traceable `EVIDENCES` in `amal/src/content/evidences.ts`. In compliance with Section 4 rules, `reviewerId` and `reviewedAt` remain `null` until human qualified Islamic scholar sign-off occurs. Under `strict_approved`, `getVisibleDuas` returns `0` records; under `verified_demo`, the UI displays the mandatory notice `"প্রাথমিক উৎস যাচাইকৃত ডেমো ডেটা — চূড়ান্ত আলেম পর্যালোচনা প্রক্রিয়াধীন"`.

| # | Content ID | Type | Title (Bn) | Category IDs | Original Reference & Grade | Audio | Review Status |
|---|---|---|---|---|---|---|---|
| 1 | `dua-rabbana-atina` | `dua` | দুনিয়া ও আখিরাতের কল্যাণ | `cat-akhirah`, `cat-rizq-career` | আল-কুরআন ২:২০১ (Quran) | — | `pending_scholar_review` |
| 2 | `dua-yunus` | `dua` | বিপদ ও দুশ্চিন্তার দোয়া | `cat-mental-peace`, `cat-forgiveness` | আল-কুরআন ২১:৮৭ (Quran) | — | `pending_scholar_review` |
| 3 | `dua-sayyidul-istighfar` | `dhikr` | সাইয়্যিদুল ইস্তিগফার | `cat-forgiveness`, `cat-worship` | সহীহ আল-বুখারী ৬৩০৬ (`sahih`) | — | `pending_scholar_review` |
| 4 | `dua-morning-rizq-ilm` | `dua` | জ্ঞান, রিজিক ও কবুল আমল | `cat-rizq-career`, `cat-education` | সুনান ইবনে মাজাহ ৯২৫ (`sahih`) | — | `pending_scholar_review` |
| 5 | `dua-debt-anxiety-bukhari` | `dua` | দুশ্চিন্তা ও ঋণ থেকে আশ্রয় | `cat-rizq-career`, `cat-mental-peace` | সহীহ আল-বুখারী ৬৩৬৯ (`sahih`) | — | `pending_scholar_review` |
| 6 | `dua-halal-rizq-debt` | `dua` | হালাল রিজিক ও ঋণমুক্তি | `cat-rizq-career` | জামে আত-তিরমিযী ৩৫৬৩ (`hasan`) | — | `pending_scholar_review` |
| 7 | `dua-shifa-bukhari` | `dua` | রোগমুক্তি ও শিফার দোয়া | `cat-healing` | সহীহ বুখারী ৫৭৪৩ ও মুসলিম ২১৯১ (`agreed_upon`) | — | `pending_scholar_review` |
| 8 | `dua-protection-morning-evening` | `dua` | অনিষ্ট ও বিপদ থেকে সুরক্ষা | `cat-protection`, `cat-mental-peace` | সুনান আবু দাউদ ৫০৮৮ ও তিরমিযী ৩৩৮৮ (`sahih`) | — | `pending_scholar_review` |
| 9 | `dua-knowledge-increase` | `dua` | জ্ঞান বৃদ্ধির কুরআনিক দোয়া | `cat-education` | আল-কুরআন ২০:১১৪ (Quran) | — | `pending_scholar_review` |
| 10 | `dua-musa-clarity` | `dua` | কাজ সহজ হওয়ার দোয়া | `cat-education`, `cat-rizq-career`, `cat-mental-peace` | আল-কুরআন ২০:২৫-২৮ (Quran) | — | `pending_scholar_review` |
| 11 | `dua-family-qurratu-ayun` | `dua` | নেক সন্তান ও পরিবার | `cat-family`, `cat-akhirah` | আল-কুরআন ২৫:৭৪ (Quran) | — | `pending_scholar_review` |
| 12 | `dua-parents-mercy` | `dua` | পিতা-মাতার জন্য রহমতের দোয়া | `cat-family` | আল-কুরআন ১৭:২৪ (Quran) | — | `pending_scholar_review` |
| 13 | `dua-children-protection` | `dua` | সন্তানদের সুরক্ষার দোয়া | `cat-family`, `cat-protection` | সহীহ আল-বুখারী ৩৩৭১ (`sahih`) | — | `pending_scholar_review` |
| 14 | `dua-ayyub-illness` | `dua` | কষ্টে ধৈর্য ও রহমতের দোয়া | `cat-healing`, `cat-mental-peace` | আল-কুরআন ২১:৮৩ (Quran) | — | `pending_scholar_review` |
| 15 | `dua-steadfast-iman` | `dua` | ঈমানের ওপর অবিচলতার দোয়া | `cat-forgiveness`, `cat-akhirah` | আল-কুরআন ৩:৮ (Quran) | `audio-quran-3-8` | `pending_scholar_review` |
| 16 | `dua-before-sleep` | `dua` | ঘুমানোর আগের দোয়া | `cat-daily`, `cat-protection` | সহীহ আল-বুখারী ৬৩২৪ (`sahih`) | — | `pending_scholar_review` |
| 17 | `dua-after-waking` | `dua` | ঘুম থেকে ওঠার দোয়া | `cat-daily` | সহীহ আল-বুখারী ৬৩১২ (`sahih`) | — | `pending_scholar_review` |
| 18 | `dua-travel` | `dua` | সফরের দোয়া | `cat-daily`, `cat-protection` | সহীহ মুসলিম ১৩৪২ (`sahih`) | — | `pending_scholar_review` |
| 19 | `dua-leaving-home` | `dua` | বাড়ি থেকে বের হওয়ার দোয়া | `cat-daily`, `cat-protection` | সুনান আবু দাউদ ৫০৯৫ ও তিরমিযী ৩৪২৬ (`sahih`) | — | `pending_scholar_review` |
| 20 | `dua-after-food` | `dua` | খাবার শেষ করার দোয়া | `cat-daily` | জামে আত-তিরমিযী ৩৪৫৮ (`hasan`) | — | `pending_scholar_review` |
| 21 | `dua-iftar` | `dua` | ইফতারের দোয়া | `cat-daily` | সুনান আবু দাউদ ২৩৫৭ (`hasan`) | — | `pending_scholar_review` |
| 22 | `dua-subhanallahi-bihamdihi` | `dhikr` | সকাল-সন্ধ্যার তাসবিহ | `cat-worship`, `cat-forgiveness` | সহীহ বুখারী ৬৪০৫ ও মুসলিম ২৬৯২ (`agreed_upon`) | — | `pending_scholar_review` |
| 23 | `dua-after-salah-tasbih` | `dhikr` | ফরজ নামাজের পরের তাসবিহ | `cat-worship` | সহীহ মুসলিম ৫৯৭ (`sahih`) | — | `pending_scholar_review` |
| 24 | `dua-pain-muslim` | `dua` | ব্যথা ও মাথাব্যথার দোয়া | `cat-healing`, `cat-protection` | সহীহ মুসলিম ২২০২ (`sahih`) | — | `pending_scholar_review` |
| 25 | `dua-three-quls-protection` | `quran_amal` | সুরক্ষার তিন কুল | `cat-protection`, `cat-worship` | সহীহ বুখারী ৫০১৭ (`sahih`); আবু দাউদ ৫০৮২ (`hasan`) | — | `pending_scholar_review` |
| 26 | `dua-wudu-after` | `dua` | ওযু শেষ করার পরের দোয়া | `cat-daily`, `cat-worship` | সহীহ মুসলিম ২৩৪ (`sahih`) | — | `pending_scholar_review` |
| 27 | `dua-eating-start` | `dua` | খাবার শুরুর দোয়া | `cat-daily` | সুনান আবু দাউদ ৩৭৬৭ (`sahih`) | — | `pending_scholar_review` |
| 28 | `dua-mosque-enter-leave` | `dua` | মসজিদে প্রবেশ ও বের হওয়া | `cat-daily`, `cat-worship` | সহীহ মুসলিম ৭১৩ (`sahih`) | — | `pending_scholar_review` |
| 29 | `dua-sleep-aslamtu` | `dua` | ঘুমানোর সময়ের মাসনুন দোয়া | `cat-daily`, `cat-protection` | সহীহ আল-বুখারী ৬৩১১ (`sahih`) | — | `pending_scholar_review` |
| 30 | `dua-after-salah-aini` | `dua` | সুন্দর ইবাদত ও শোকরের দোয়া | `cat-worship` | সুনান আবু দাউদ ১৫২২ (`sahih`) | — | `pending_scholar_review` |
| 31 | `dua-istighfar-zalamtu` | `dua` | নামাজে ক্ষমা ও রহমত চাওয়া | `cat-worship`, `cat-forgiveness` | সহীহ বুখারী ৮৩৪ ও মুসলিম ২৭০৫ (`agreed_upon`) | — | `pending_scholar_review` |
| 32 | `dua-visit-sick-abu-dawud` | `dua` | অসুস্থ ব্যক্তিকে দেখার দোয়া | `cat-healing` | সুনান আবু দাউদ ৩১০৬ (`sahih`) | — | `pending_scholar_review` |
| 33 | `dua-distress-ya-hayyu` | `dua` | কঠিন সঙ্কট মুহূর্তের দোয়া | `cat-mental-peace` | জামে আত-তিরমিযী ৩৫২৪ (`hasan`) | — | `pending_scholar_review` |
| 34 | `dua-musa-khairin-faqir` | `dua` | কল্যাণ ও জীবিকার দোয়া | `cat-rizq-career`, `cat-family` | আল-কুরআন ২৮:২৪ (Quran) | — | `pending_scholar_review` |
| 35 | `dua-useful-knowledge-tirmidhi` | `dua` | উপকারী জ্ঞান ও বিনয়ী হৃদয় | `cat-education` | সহীহ মুসলিম ২৭২২ (`sahih`) | — | `pending_scholar_review` |
| 36 | `dua-janazah-deceased` | `dua` | মৃত স্বজনদের জন্য দোয়া | `cat-family` | সহীহ মুসলিম ৯৬৩ (`sahih`) | — | `pending_scholar_review` |
| 37 | `dua-ayat-ul-kursi` | `quran_amal` | আয়াতুল কুরসী | `cat-protection`, `cat-worship` | আল-কুরআন ২:২৫৫ ও সহীহ বুখারী ২৩১১ (`sahih`) | `audio-quran-2-255` | `pending_scholar_review` |
| 38 | `dua-evening-kalimat` | `dua` | নতুন স্থানে সুরক্ষার দোয়া | `cat-protection`, `cat-daily` | সহীহ মুসলিম ২৭০৮ (`sahih`) | — | `pending_scholar_review` |
| 39 | `dua-huda-tuqa-muslim` | `dua` | হিদায়াত ও তাকওয়ার দোয়া | `cat-forgiveness`, `cat-akhirah` | সহীহ মুসলিম ২৭২১ (`sahih`) | — | `pending_scholar_review` |
| 40 | `dua-aslih-li-dini` | `dua` | দ্বীন ও দুনিয়া সংশোধন | `cat-akhirah`, `cat-mental-peace` | সহীহ মুসলিম ২৭২০ (`sahih`) | — | `pending_scholar_review` |
| 41 | `dua-four-things-protection` | `dua` | কবরের আজাব ও দাজ্জালের ফিতনা থেকে আশ্রয় | `cat-akhirah`, `cat-worship`, `cat-protection` | সহীহ মুসলিম ৫৮৮ (`sahih`) | — | `pending_scholar_review` |
| 42 | `dua-witr-qunoot` | `dua` | বিতর নামাজের দোয়া কুনূত | `cat-worship`, `cat-protection` | আবু দাউদ ১৪২৫ ও তিরমিযী ৪৬৪ (`sahih`) | — | `pending_scholar_review` |
| 43 | `dua-istikhara` | `dua` | সিদ্ধান্ত গ্রহণের ইস্তিখারা দোয়া | `cat-worship`, `cat-rizq-career`, `cat-family` | সহীহ আল-বুখারী ১১৬২ (`sahih`) | — | `pending_scholar_review` |
| 44 | `dua-durood-ibrahim` | `dua` | দরূদে ইব্রাহিম | `cat-worship`, `cat-forgiveness` | সহীহ আল-বুখারী ৩৩৭০ (`sahih`) | — | `pending_scholar_review` |
| 45 | `dua-tahajjud-opening` | `dua` | তাহাজ্জুদ নামাজ শুরুর দোয়া | `cat-worship`, `cat-forgiveness`, `cat-akhirah` | সহীহ আল-বুখারী ১১২০ (`sahih`) | — | `pending_scholar_review` |
| 46 | `dua-laylatul-qadr` | `dua` | কদরের রাত ও সাধারণ ক্ষমার দোয়া | `cat-forgiveness`, `cat-worship` | জামে আত-তিরমিযী ৩৫১৩ (`sahih`) | — | `pending_scholar_review` |
| 47 | `dua-poverty-kufr-protection` | `dua` | অভাব, দারিদ্র্য ও কুফর থেকে আশ্রয় | `cat-rizq-career`, `cat-akhirah` | সুনান আবু দাউদ ও নাসাঈ ৫০৯০ (`hasan`) | — | `pending_scholar_review` |
| 48 | `dua-jannah-jahannam` | `dua` | জান্নাত প্রার্থনা ও জাহান্নাম থেকে মুক্তি | `cat-akhirah`, `cat-worship` | সুনান আবু দাউদ ৭৯২ (`sahih`) | — | `pending_scholar_review` |
| 49 | `dua-akhlaq-purification` | `dua` | উত্তম চরিত্র ও অন্তর পরিশুদ্ধির দোয়া | `cat-forgiveness`, `cat-mental-peace` | সহীহ মুসলিম ৭৭১ (`sahih`) | — | `pending_scholar_review` |
| 50 | `dua-adam-repentance` | `dua` | আদম (আ.)-এর তওবা ও ক্ষমার দোয়া | `cat-forgiveness`, `cat-akhirah` | আল-কুরআন ৭:২৩ (Quran) | — | `pending_scholar_review` |
| 51 | `dua-ibrahim-salah-parents` | `dua` | ইব্রাহীম (আ.)-এর নামাজ ও মা-বাবার দোয়া | `cat-worship`, `cat-family`, `cat-akhirah` | আল-কুরআন ১৪:৪০-৪১ (Quran) | — | `pending_scholar_review` |
| 52 | `dua-hasbunallah` | `dua` | সঙ্কটে তাওয়াক্কুলের জিকির (হাসবুনাল্লাহ) | `cat-mental-peace`, `cat-protection` | আল-কুরআন ৩:১৭৩ (Quran) | — | `pending_scholar_review` |
| 53 | `dua-anger-protection` | `dua` | রাগ নিয়ন্ত্রণ ও শয়তান থেকে আশ্রয় | `cat-mental-peace`, `cat-protection` | সহীহ আল-বুখারী ৬১১৫ (`sahih`) | — | `pending_scholar_review` |
| 54 | `dua-rain-benefit` | `dua` | বৃষ্টির সময় উপকারী বৃষ্টির দোয়া | `cat-daily`, `cat-protection` | সহীহ আল-বুখারী ১০৩২ (`sahih`) | — | `pending_scholar_review` |
| 55 | `dua-gratitude-blessings` | `dua` | আল্লাহর নেয়ামত ও শোকরিয়ার দোয়া | `cat-daily`, `cat-akhirah` | সুনান আবু দাউদ ৫০৭৩ (`hasan`) | — | `pending_scholar_review` |
| 56 | `amal-jumuah-early-bath` | `action` | জুমার দিনের প্রস্তুতি ও খুতবা | `cat-worship` | সহীহ আল-বুখারী ৮৮৩ (`sahih`), ৮৮১ (`agreed_upon`) | — | `pending_scholar_review` |
| 57 | `amal-jumuah-walking-conditions` | `action` | জুমার দিনে হেঁটে মসজিদে যাওয়া | `cat-worship` | সুনান আবী দাউদ ৩৪৫ (`sahih`, ৬টি শর্তসহ) | — | `pending_scholar_review` |
| 58 | `amal-jumuah-dua-hour` | `action` | জুমার দিনে দোয়া কবুলের সময় | `cat-worship`, `cat-akhirah` | সহীহ আল-বুখারী ৯৩৫ (`agreed_upon`) | — | `pending_scholar_review` |
| 59 | `amal-jumuah-kahf` | `quran_amal` | জুমার দিনে সূরা কাহফ পাঠ | `cat-worship`, `cat-protection` | আল-মুস্তাদরাক ৩৩৯২ / বাইহাকী (`hasan` / `sahih al-Jami 6470`) | — | `pending_scholar_review` |
| 60 | `amal-durud-salawat` | `dhikr` | নবী ﷺ-এর প্রতি দরূদ পাঠ | `cat-worship`, `cat-forgiveness` | সহীহ মুসলিম ৪০৮ (`sahih`), আবু দাউদ ১০৪৭ (`sahih`) | — | `pending_scholar_review` |
| 61 | `amal-wudu-hardship-mosque` | `action` | পূর্ণাঙ্গ অজু ও মসজিদে গমন | `cat-worship`, `cat-daily` | সহীহ মুসলিম ২৫১, ২৪৪, ৬৬৬ (`sahih`) | — | `pending_scholar_review` |
| 62 | `amal-adhan-reply-dua` | `dua` | আজানের জবাব ও পরের দোয়া | `cat-worship`, `cat-daily` | সহীহ আল-বুখারী ৬১৪, মুসলিম ৩৮৪ (`sahih`) | — | `pending_scholar_review` |
| 63 | `amal-congregation-fajr-isha` | `action` | জামাতে ফজর ও এশা আদায় | `cat-worship` | সহীহ বুখারী ৬৪৫ (`agreed_upon`), মুসলিম ৬৫৬ (`sahih`) | — | `pending_scholar_review` |
| 64 | `amal-rawatib-12-fajr-sunnah` | `action` | ফজরের সুন্নত ও রাওয়াতিব | `cat-worship` | সহীহ মুসলিম ৭২৫, ৭২৮ (`sahih`) | — | `pending_scholar_review` |
| 65 | `amal-duha-prayer` | `action` | চাশতের নফল নামাজ | `cat-worship`, `cat-rizq-career` | সহীহ মুসলিম ৭২০ (`sahih`) | — | `pending_scholar_review` |
| 66 | `amal-sujud-dua-frequent` | `action` | সিজদায় দোয়া ও নফল সিজদা | `cat-worship` | সহীহ মুসলিম ৪৮২, ৪৮৮ (`sahih`) | — | `pending_scholar_review` |
| 67 | `amal-build-mosque` | `social_deed` | মসজিদ নির্মাণে সহযোগিতা | `cat-akhirah`, `cat-worship` | সহীহ আল-বুখারী ৪৫০ (`agreed_upon`) | — | `pending_scholar_review` |
| 68 | `amal-dhikr-heavy-scale` | `dhikr` | মিজানে ভারী দুটি সহজ জিকির | `cat-worship`, `cat-mental-peace` | সহীহ আল-বুখারী ৬৪০৬ (`agreed_upon`) | — | `pending_scholar_review` |
| 69 | `amal-dhikr-tahlil-100` | `dhikr` | দৈনিক ১০০ বার তাওহীদ জিকির | `cat-worship`, `cat-protection`, `cat-forgiveness` | সহীহ আল-বুখারী ৬৪০৩ (`agreed_upon`) | — | `pending_scholar_review` |
| 70 | `amal-dhikr-subhanallah-100` | `dhikr` | দৈনিক ১০০ বার সুবহানাল্লাহ | `cat-worship`, `cat-forgiveness` | সহীহ মুসলিম ২৬৯৮ (`sahih`) | — | `pending_scholar_review` |
| 71 | `amal-dhikr-la-hawla` | `dhikr` | জান্নাতের ভাণ্ডার জিকির | `cat-mental-peace`, `cat-rizq-career` | সহীহ আল-বুখারী ৬৪০৯ (`agreed_upon`) | — | `pending_scholar_review` |
| 72 | `amal-after-salah-istighfar-salam` | `dua` | সালামের পর ইস্তিগফার ও দোয়া | `cat-worship` | সহীহ মুসলিম ৫৯১ (`sahih`) | — | `pending_scholar_review` |
| 73 | `amal-after-salah-ayat-kursi` | `quran_amal` | নামাজের পর আয়াতুল কুরসি | `cat-worship`, `cat-protection` | নাসাঈ কুবরা ৯৮৪৮ (`sahih`) | — | `pending_scholar_review` |
| 74 | `amal-sleep-baqarah-last-two` | `quran_amal` | রাতে বাকারার শেষ ২ আয়াত | `cat-protection`, `cat-daily` | আল-কুরআন ২:২৮৫-২৮৬ ও বুখারী ৫০০৯ (`agreed_upon`) | — | `pending_scholar_review` |
| 75 | `amal-sleep-tasbih-fatima` | `dhikr` | ঘুমানোর আগের তাসবিহে ফাতিমী | `cat-daily`, `cat-worship` | মুসলিম ২৭২৭ / বুখারী ৬৩১৮ (`agreed_upon`) | — | `pending_scholar_review` |
| 76 | `amal-nightmare-sunnah` | `action` | দুঃস্বপ্ন দেখলে সুন্নাহ আমল | `cat-protection`, `cat-mental-peace` | সহীহ মুসলিম ২২৬১ (`sahih`) | — | `pending_scholar_review` |
| 77 | `amal-quran-learn-teach-letter` | `action` | কুরআন শিক্ষা ও তিলাওয়াত | `cat-education`, `cat-worship` | বুখারী ৫০২৭, তিরমিযী ২৯১০ (`hasan`), মুসলিম ৭৯৮ | — | `pending_scholar_review` |
| 78 | `amal-quran-surahs-intercession` | `action` | বিশেষ সূরা ও কুরআন তিলাওয়াত | `cat-protection`, `cat-akhirah` | মুসলিম ৮০৪, ৭৮০, ৮০৯; বুখারী ৪৪৭৪, ৫০১৩ (`sahih`) | — | `pending_scholar_review` |
| 79 | `amal-parents-silatur-rahim` | `social_deed` | মা-বাবা ও আত্মীয়তার হক | `cat-family`, `cat-rizq-career` | সহীহ আল-বুখারী ৫৯৭১, ৫৯৮৬, ৫৫ (`agreed_upon`) | — | `pending_scholar_review` |
| 80 | `amal-orphan-widow-needy` | `social_deed` | এতিম ও অসহায় মানুষের সেবা | `cat-family`, `cat-akhirah` | সহীহ বুখারী ৬০০৫, ৬০০৭, ২৪৬৬; মুসলিম ২৫৬৮ | — | `pending_scholar_review` |
| 81 | `amal-social-relieve-forgive-character` | `social_deed` | গোপন দান, হাসিমুখ ও পরোপকার | `cat-mental-peace`, `cat-akhirah` | মুসলিম ২৬৯৯, ২৫৮৮, ১০০৯, ১৮৯৩; বুখারী ১৪২৩; তিরমিযী ১৯৫৬ | — | `pending_scholar_review` |
| 82 | `amal-tahajjud-last-third` | `action` | তাহাজ্জুদ ও দোয়ার বিশেষ সময় | `cat-worship`, `cat-akhirah` | বুখারী ১১৪৫, ১১৪২, ২০০৯, ১৯০১, ৯৬৯; আবু দাউদ ৫২১ | — | `pending_scholar_review` |
| 83 | `amal-sadaqah-jariyah` | `social_deed` | সদকায়ে জারিয়ার ৩টি আমল | `cat-akhirah`, `cat-family`, `cat-education` | সহীহ মুসলিম ১৬৩১ (`sahih`) | — | `pending_scholar_review` |

---

## 3. Fasting Rules (`FASTING_RULES` — 10 Records) & Islamic Events (`ISLAMIC_EVENTS` — 9 Records)

All 10 `FASTING_RULES` (`fast-monday`, `fast-thursday`, `fast-ayyam-al-bid`, `fast-arafah`, `fast-dhul-hijjah-9`, `fast-ashura`, `fast-muharram`, `fast-shawwal-6`, `fast-shaban`, `fast-dawud`) and 9 `ISLAMIC_EVENTS` link to authenticated primary evidences (`Tirmidhi 747`, `Nasa'i 2424`, `Muslim 1162/1163/1164/1141`, `Bukhari 969/1970/1976/1979/1990`, `Quran 17:1, 2:185, 97:1-5`). Prohibited days (`1 Shawwal`, `10-13 Dhul Hijjah`) are strictly blocked in both `FastingCalendarService` and `useAppStore`, and `ev-shab-e-miraj` / `ev-shab-e-barat` explicitly state that no special fixed fasting or innovated salah ritual is authentically established.

---

## 4. Production Publication Gate Decision

- **Current Visibility Default (`useAppStore.ts`):** `'verified_demo'` for internal/beta testing alongside explicit `"আলেম পর্যালোচনা মুলতবি"` honesty notices.
- **Release Gate Requirement:** Before Play Store public release, qualified Islamic scholars must audit and mark records `'approved'` with authentic `reviewedAt` and `reviewerId`, and default visibility must flip to `'strict_approved'`.

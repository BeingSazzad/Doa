---
name: amal-ux-architecture
description: Senior Product Design, UX Architecture & Islamic Content Integrity rules for the AMAL mobile application.
---

# AMAL UX Architecture & Design Skill

Follow these rules whenever designing, refactoring, or auditing AMAL screens:

1. **Five Primary Tabs Only**: `হোম`, `দোয়া`, `রোজা`, `আমার আমল`, `আরও`. Never add a search tab or extra top-level tabs.
2. **Consolidation & Single Source of Truth**:
   - Maintain exactly 10 primary Dua categories (`cat-daily` through `cat-akhirah`).
   - Treat Lifestyle Profiles (`চাকরিজীবী`, `শিক্ষার্থী`, etc.) as personalized collections/filters over canonical Duas—never duplicate Arabic text or database records.
   - Deep link to shared screens instead of building duplicate views.
3. **Reading-First Dua Details**:
   - Keep Title, Arabic (`28-34px`), Bengali Pronunciation, Bengali Meaning, Audio (if verified), Established Timing/Count (ONLY if authentic), and Source Reference directly visible without hiding behind tabs.
   - Never place historical `contextBn` / Shaan-e-Nuzul inside "কখন ও কতবার পড়বেন?". Keep secondary context, virtues, and scholarly notes progressively disclosed below.
4. **Editorial Visual Discipline (Zero AI Slop)**:
   - Palette: Primary `#174C3C`, Background `#FAFBF8`, Surface `#FFFFFF`, Soft Green `#E8F0E8`, Text `#18251F` / `#68736C`, Border `#E2E7E0`, Accent `#C4A76B`.
   - Fonts: `Hind Siliguri` (Bengali), `Noto Naskh Arabic` (Arabic), `Inter` (Latin).
   - Prefer flat lists with subtle `1px` dividers (`#E2E7E0`) and intentional whitespace (`4, 8, 12, 16, 24, 32`) over wrapping every section in rounded cards, gradients, random colored icon circles, or ornamental backgrounds.
5. **Contextual Reminder Placement**:
   - Fasting reminders live in fasting plans; Dua reminders in Dua Details & routines; Prayer-window-end reminders (20 min prior) live in Prayer settings—never clutter Home with redundant switches.
6. **Islamic Authenticity Gate**:
   - Only verified Quran, Sahih, or documented Hasan hadith. Never fabricate counts, virtues, audio, or scholar approval status.

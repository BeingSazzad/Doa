# AMAL (আমল) — Copy Guide (`COPY.md`)

How the app talks. Design tokens cover what it looks like, `MOTION.md` covers how it moves, this file
covers every word on screen.

Rule zero: **if a sentence could appear in any other app, it is not this app's sentence.**

---

## 1. Voice

Three words: **শান্ত · সুনির্দিষ্ট · বিনয়ী** (calm · specific · humble).

| Calm | Specific | Humble |
|---|---|---|
| No exclamation marks on normal actions | Numbers, place names, dates, collections | Never claims to be the best, first, or only |
| No urgency ("এখনই", "শেষ সুযোগ") | "সহীহ মুসলিম ৫৯৭" not "বিশ্বস্ত সূত্রে" | Says "আনুমানিক" when the Hijri date is estimated |
| One idea per sentence | Names the exact thing that happens | Admits what the app cannot do (web preview notices) |

The app already does this well. The onboarding subtitle is the reference sentence:

> দৈনন্দিন নির্ভরযোগ্য দোয়া, সুন্নাহ আমল, নফল রোজার পরিকল্পনা ও বাংলাদেশের স্থানীয় হিজরি ক্যালেন্ডার
> অনুযায়ী রিমাইন্ডার—সবকিছু একসাথে ও অফলাইনে।

It names four concrete things, one place, two properties. Nothing inflated. Keep that bar.

---

## 2. Banned — these are the AI tells

### 2.1 Hype vocabulary

| Banned (Bengali) | Banned (English) | Write instead |
|---|---|---|
| সহজেই, নিমেষে, এক ক্লিকে | seamless, effortless, instant | what the user actually does: "এক ট্যাপে যোগ করুন" |
| শক্তিশালী, অসাধারণ, অভূতপূর্ব | powerful, game-changing, revolutionary | the concrete outcome |
| বিশ্বমানের, বিশ্বস্ত, সেরা | world-class, trusted, industry-leading | a real number, or cut the claim |
| আধুনিক, স্মার্ট | smart, next-level | the feature's actual behaviour |
| আপনার জীবনে রূপান্তর, নতুন যাত্রা | transform your life, journey | nothing — delete the sentence |
| সমাধান (as a product noun) | solution | the thing it does |

### 2.2 Significance inflation
"একটি নতুন যুগের সূচনা", "marking a pivotal moment", "a testament to". The sentence reads the same no
matter what the app does — that is the tell. Replace with the mechanism.

### 2.3 Empty proof
"হাজারো ব্যবহারকারী বিশ্বাস করেন", "Trusted by thousands", "বিশেষজ্ঞদের মতে". If the number, name or
source is not real, the sentence does not exist. In this app the source *is* the feature — see
`CONTENT-POLICY.md`.

### 2.4 Cadence tricks
- **Rule of three everywhere.** Three features, three adjectives, three clauses. Once is fine. If a
  screen has two triads, rewrite one.
- **"শুধু নয়... বরং" / "Not just X, but Y".** Says nothing and sounds like a pitch deck. State Y.
- **Em dash as a pause in every paragraph.** One per screen maximum. Bengali prose has its own rhythm;
  commas and full stops do the work.
- **Exclamation marks.** Reserved for nothing. If a moment needs excitement, the design carries it.
- **Emoji.** Never in product copy. (Icons are `lucide-react-native`, not characters.)

### 2.5 Filler openers
"আসলে", "মূল কথা হলো", "এটা মনে রাখা গুরুত্বপূর্ণ যে", "Let's dive in", "Here's the thing". Delete the
first four words of most sentences and check whether anything was lost. It usually wasn't.

---

## 3. Religious copy — the hard boundary

This is not a style preference. `CONTENT-POLICY.md` governs it.

- Never write a hadith, ayah, reward (ফজিলত), or scholarly ruling that was not supplied with a
  reference. No paraphrasing "in the spirit of".
- Every dua and virtue carries its source: collection, number, grade. If the grade is unknown, say so.
- Bengali transliteration is never a substitute for the Arabic text — show both, Arabic first.
- Where verification is pending, the copy says so plainly: `আলেম পর্যালোচনা মুলতবি`. Do not soften it.
- No promises about spiritual outcomes ("এই আমল করলে অবশ্যই...") unless it is a cited text.
- The pronunciation disclaimer from `CONTENT-POLICY.md` §66 must not be shortened or reworded.

---

## 4. Tone per surface

| Surface | Register | Example shape |
|---|---|---|
| Onboarding | Plain, concrete, no promises | names what the app holds and that it works offline |
| Empty state | Empathetic, never cute | `এখনো কোনো দুয়া প্রিয়তে রাখা হয়নি।` + one action |
| Error | Cause + next step, no blame | `সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন — তথ্য ডিভাইসেই সংরক্ষিত আছে।` |
| Permission denied | Consequence, no pressure | `অনুমতি পাওয়া যায়নি। পরে সেটিংস থেকে যেকোনো সময় দিতে পারবেন।` |
| Destructive confirm | States what is lost | `সব কাউন্টার মুছে যাবে। এটি ফেরানো যাবে না।` |
| Notification | Time + one action, ≤ 90 characters | `আগামীকাল দাউদ (আ.)-এর রোজা — সেহরির প্রস্তুতি নিন` |
| Section heading | Noun phrase, no verb, no colon | `আজকের রুটিন`, `আসন্ন নফল রোজা` |

Never address the user as "বন্ধু", "প্রিয় ব্যবহারকারী", or with a name the app does not have.

---

## 5. Formatting

- Bengali numerals (০–৯) in everything the user reads: counts, dates, times, progress. Latin numerals
  only for technical values (source URLs, version numbers, hadith numbers stay Latin: `সহীহ মুসলিম ৫৯৭`).
- Dates: `২৮ নভেম্বর ২০২৬ • শনিবার`. Hijri alongside, and label it estimated when it is:
  `১৮ জুমাদাস সানী ১৪৪৮ হিজরি (আনুমানিক — চাঁদ দেখার সাপেক্ষে)`.
- Times: `১১:৪৭ পূর্বাহ্ণ`, `৩:৩৫ অপরাহ্ণ`. Never 24-hour clock.
- Counts: `০ / ৩` with spaces around the slash.
- No trailing periods on buttons, chips, tabs, or headings. Full stops in body copy only.
- Buttons are verbs in the user's voice: `শুরু করুন`, `যোগ করুন`, `সংরক্ষণ করুন`. Never `ঠিক আছে` for
  something irreversible.

---

## 6. Before → after

| Slop | This app |
|---|---|
| আপনার আধ্যাত্মিক যাত্রাকে সহজ করুন | প্রতিদিনের আমল এক জায়গায়, অফলাইনেও |
| শক্তিশালী রিমাইন্ডার সিস্টেম | ২ দিন ও ১ দিন আগে স্মরণ |
| বিশ্বস্ত সূত্র থেকে সংগৃহীত | কুরআন ও সহীহ-হাসান হাদীস, নম্বর ও গ্রেডসহ |
| কোনো ফলাফল পাওয়া যায়নি! | এই অনুসন্ধানে কোনো দুয়া পাওয়া যায়নি |
| আপনি কি নিশ্চিত? | সব কাউন্টার মুছে যাবে। এটি ফেরানো যাবে না। |

---

## 7. Delivery gate — run before calling copy work done

- [ ] Read the screen aloud. Any sentence you would not say to another person, rewrite.
- [ ] Search the screen for: hype words, `!`, emoji, two or more `—`, "শুধু নয়", "আসলে".
- [ ] Every claim on the screen has a number, a name, or a source — or it is gone.
- [ ] Any religious statement carries its reference; nothing invented.
- [ ] Numbers, dates and times use the formats in §5.
- [ ] Buttons are verbs; no `ঠিক আছে` on destructive actions.
- [ ] Run `npm run check:slop` — zero errors.

Related: `../CONTENT-POLICY.md` (religious accuracy), `../DESIGN-SYSTEM.md` (visual system),
`MOTION.md` (movement). Agent-facing version of these rules: `.agents/skills/amal-copy/`.

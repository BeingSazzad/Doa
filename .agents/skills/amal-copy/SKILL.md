---
name: amal-copy
description: Writing rules for the AMAL (আমল) app — every user-facing string, in Bengali and English. Use whenever adding or editing labels, buttons, headings, empty states, errors, permission prompts, notifications or onboarding text in this repository, or when reviewing copy for AI-slop tells. Enforces the voice in amal/COPY.md, the religious accuracy rules in CONTENT-POLICY.md, and the runnable check `npm run check:slop`.
---

# AMAL — Copy & Anti-Slop

Voice: **শান্ত · সুনির্দিষ্ট · বিনয়ী** (calm · specific · humble).
Full guide with before/after examples: `amal/COPY.md`. Religious accuracy: `CONTENT-POLICY.md`.

Also load the global `antislop` core and `antislop-copywriting` skills; this file only adds the
project-specific layer and does not restate their rule numbers.

## The one test

> Could this sentence appear in any other app? If yes, it is not this app's sentence.

Every claim needs a number, a name, or a source — or it gets deleted. Never invent a fact, a hadith
number, a scholar's name, a statistic, or a testimonial to make a sentence land.

## Banned here (see `amal/COPY.md` §2 for the full table)

- Hype vocabulary: সহজেই, নিমেষে, শক্তিশালী, অসাধারণ, অভূতপূর্ব, বিশ্বমানের, সেরা, আধুনিক, স্মার্ট ·
  seamless, effortless, unlock, elevate, empower, robust, world-class, revolutionary, next-level.
- Significance inflation: "নতুন যুগের সূচনা", "a pivotal moment", "a testament to".
- Empty proof: "হাজারো ব্যবহারকারী", "বিশেষজ্ঞদের মতে", "trusted by thousands" — cut, or name the source.
- Cadence tricks: "শুধু নয়... বরং", rule-of-three on every screen, em dash as a pause (max one per
  screen), exclamation marks (never in normal UI), emoji (never in product copy).
- Filler openers: "আসলে", "মূল কথা হলো", "এটা মনে রাখা জরুরি", "Let's dive in".

## Religious copy — non-negotiable

No dua, ayah, hadith, virtue (ফজিলত) or ruling may be written, paraphrased or "completed" by the
agent. Text comes from `src/content/` with its reference; if the reference is missing, the string does
not ship. Pending verification is stated plainly (`আলেম পর্যালোচনা মুলতবি`), never softened. Arabic
always precedes Bengali transliteration; the pronunciation disclaimer in `CONTENT-POLICY.md` is never
shortened or reworded.

## Register by surface

| Surface | Shape |
|---|---|
| Onboarding | plain, concrete, names what the app holds — no promises |
| Empty state | empathetic, one action: `এখনো কোনো দুয়া প্রিয়তে রাখা হয়নি।` |
| Error | cause + next step, no blame: `সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন।` |
| Permission denied | consequence, no pressure |
| Destructive confirm | states what is lost: `সব কাউন্টার মুছে যাবে। এটি ফেরানো যাবে না।` |
| Notification | time + one action, ≤ 90 characters |
| Button | verb in user's voice: `শুরু করুন`, `যোগ করুন` — never `ঠিক আছে` for something irreversible |

## Formatting

Bengali numerals for everything the user reads (`০–৯`); Latin numerals only for hadith numbers, source
URLs and technical values. Dates `২৮ নভেম্বর ২০২৬ • শনিবার`. Times `১১:৪৭ পূর্বাহ্ণ`. Counts `০ / ৩`.
No trailing periods on buttons, chips, tabs or headings.

## Before you call it done

1. `npm run check:slop` — must print PASS (errors fail the run; `src/content/` punctuation is relaxed).
2. Read each new string aloud. If you would not say it to a person, rewrite it.
3. Every new claim is backed or removed; every religious string carries its reference.
4. Nothing added that is not in the source text or supplied by the user.

If a request would require slop to satisfy it (hype, invented proof, a fabricated reference), say so in
one sentence and offer the plain version. Do not produce the slop and explain it afterwards.

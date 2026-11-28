# AMAL (আমল) — ছোট ছোট আমল, সুন্দর হোক জীবন।

A native, offline-first Bengali Islamic companion built with **React Native**, **Expo**, **TypeScript**, **Expo Router**, and **Expo SQLite**, designed primarily for Android (with iOS compatibility and a centered mobile Expo Web development preview).

---

## Documentation Index

- [PLAN.md](./PLAN.md) — Product vision, personas, value proposition, and phased roadmap
- [PRD.md](./PRD.md) — Complete product requirements and 41-screen inventory
- [UX-FLOWS.md](./UX-FLOWS.md) — End-to-end user journeys
- [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md) — Color tokens, Bengali/Arabic typography, and component craft rules
- [amal/MOTION.md](./amal/MOTION.md) — Motion tokens, animation primitives, and per-screen motion rules
- [amal/COPY.md](./amal/COPY.md) — Voice, banned AI-slop patterns, and copy rules (`npm run check:slop`)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Modular feature-sliced architecture and native services
- [DATABASE.md](./DATABASE.md) — SQLite schema, relationships, and persistence guarantees
- [CONTENT-POLICY.md](./CONTENT-POLICY.md) — Islamic authenticity rules, evidence schema, and review gate
- [QA-CHECKLIST.md](./QA-CHECKLIST.md) — Functional, religious integrity, and UI audit checklist

---

## Project Location & Running Locally

The Expo application lives in [`./amal`](./amal).

```bash
cd amal
npm install
npx expo start          # Metro bundler (QR code for Expo Go / Dev Client)
npx expo start --web    # PC browser centered mobile preview
npx expo start --android
```

See [`./amal/README.md`](./amal/README.md) for testing, `expo-doctor`, EAS Android APK/AAB build instructions, and environment notes.

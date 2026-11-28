# AMAL (আমল) — ছোট ছোট আমল, সুন্দর হোক জীবন।

Native Islamic companion mobile application built with **React Native**, **Expo SDK 58**, **TypeScript**, **Expo Router**, **Expo SQLite**, **Expo Audio**, and **Expo Notifications**.

---

## 1. Local Development Setup (Windows PC)

```bash
cd amal
npm install
```

### Start Metro / Expo Dev Server
```bash
npx expo start
```

### PC Browser Mobile Preview (Centered 412px Mobile Viewport)
```bash
npx expo start --web
```

### Android Emulator / Physical Android Device
```bash
npx expo start --android
```

---

## 2. Verification & Automated Testing

```bash
npm run typecheck      # TypeScript strict check
npm test               # Jest unit & integration test suite
npx expo-doctor        # Expo SDK compatibility check
```

Maestro E2E flows are provided under `maestro/` for Android emulator/device execution once Maestro CLI & an Android APK/dev build are installed.

---

## 3. Building an Installable Android APK & Production AAB (EAS)

Ensure EAS CLI is installed and you are logged into your Expo account:

```bash
npm install -g eas-cli
eas login
```

Update `extra.eas.projectId` in `app.config.ts` via `eas init`, then run:

### Android Preview APK (Direct APK Installation on Physical Devices)
```bash
eas build --platform android --profile preview
```

### Android Development Client Build
```bash
eas build --platform android --profile development
```

### Android Production AAB (Google Play Store)
```bash
eas build --platform android --profile production
```

---

## 4. Known Platform & Environment Notes
- **PC Web Preview:** Displays the mobile interface inside a centered 412px shell. OS-level local notifications (`expo-notifications`), offline file downloads (`expo-file-system`), and live compass magnetometer (`expo-sensors`) are native mobile capabilities and are clearly marked as unavailable in a desktop browser.
- **Content Review Status:** The bundled Islamic dataset is primary-source verified (`quran.com`, `sunnah.com`) and honestly labeled as **Pending Scholar Review** (`pending_scholar_review`) until signed off by a qualified human scholar.

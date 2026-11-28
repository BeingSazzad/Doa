# AMAL (আমল) — Android Build & Release Readiness Checklist (`RELEASE-CHECKLIST.md`)

**Package Identifier:** `com.amal.app`  
**App Display Name:** `আমল — AMAL`  
**Version:** `1.0.0` (Expo SDK 54 / React Native `0.88.1`)  
**Build Profiles:** [amal/eas.json](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/amal/eas.json) & [.github/workflows/android-apk.yml](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/.github/workflows/android-apk.yml)

---

## 1. Configuration & Build Hygiene Verification

- [x] **App Name & Scheme:** `আমল — AMAL` (`scheme: "amal"`) verified in [app.json](file:///c:/Users/Bhaijaan/Downloads/Projects/Dua/amal/app.json)
- [x] **Android Package ID:** `com.amal.app` configured
- [x] **App Icon, Adaptive Icon & Splash Screen:** Present and bundled (`icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`)
- [x] **Expo Config Plugins:** `expo-router`, `expo-sqlite`, `expo-audio`, `expo-localization`, `expo-font`, `expo-location`, `expo-notifications`, `expo-splash-screen`
- [x] **EAS Profiles Created:** `development`, `preview` (`android.buildType: "apk"`), `production` (`android.buildType: "app-bundle"`) in `amal/eas.json`
- [x] **Zero Secrets / Dev Credentials:** Audited source code — zero API keys, zero analytics trackers, zero admin backdoors
- [x] **Debug Playground Guarded:** `app/motion-demo.tsx` redirects safely to `/(tabs)` in non-dev native release builds (`!__DEV__ && Platform.OS !== 'web'`)
- [x] **Expo Doctor:** 20/20 checks passed
- [x] **Android JS / Hermes Bundle Export:** `npx expo export --platform android` exited `0` (4,178 modules -> `8.3MB` `.hbc`)
- [ ] **CI / Local Native APK Compile:** Run GitHub Actions `Build Android APK` workflow (`./gradlew assembleRelease`) or `eas build -p android --profile preview` (blocked locally by missing JDK 17 / Android SDK)
- [ ] **Upgrade & Physical Device Smoke Test:** Install release APK on Android device (360dp & 412dp), verify cold start, notch/gesture-bar safe areas, Qibla hardware sensors, audio download/background play, and scheduled fasting/prayer notifications
- [ ] **Qualified Scholar Review & `strict_approved` Gate Switch:** Obtain human scholar sign-off (`reviewStatus = 'approved'`), populate `reviewedAt`/`reviewerId`, and switch default `contentMode` from `'verified_demo'` to `'strict_approved'` before Play Store submission

import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Amal (আমল)',
  slug: 'amal',
  scheme: 'amal',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'app.amal.islamic',
    infoPlist: {
      UIBackgroundModes: ['audio'],
      NSLocationWhenInUseUsageDescription:
        'আপনার জেলার সঠিক নামাজ ও ইফতারের সময় নির্ণয়ের জন্য অবস্থান প্রয়োজন।',
    },
  },
  android: {
    package: 'app.amal.islamic',
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: '#174C3C',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    permissions: [
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.SCHEDULE_EXACT_ALARM',
      'android.permission.RECEIVE_BOOT_COMPLETED',
      'android.permission.VIBRATE',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
    predictiveBackGestureEnabled: true,
    softwareKeyboardLayoutMode: 'pan',
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    'expo-asset',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#174C3C',
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/icon.png',
        color: '#174C3C',
        defaultChannel: 'fasting-reminders',
      },
    ],
    [
      'expo-audio',
      {
        microphonePermission: false,
      },
    ],
    'expo-localization',
    'expo-font',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'আপনার জেলার সঠিক নামাজ ও ইফতারের সময় নির্ণয়ের জন্য অবস্থান প্রয়োজন।',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    contentMode: 'verified_demo',
    eas: {
      projectId: '00000000-0000-0000-0000-000000000000',
    },
  },
});

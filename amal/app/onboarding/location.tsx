import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BangladeshDistrictPicker } from '../../src/components/BangladeshDistrictPicker';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import type { CityLocation } from '../../src/content/locations';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function OnboardingLocationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const detectAndSetLocation = useAppStore((s) => s.detectAndSetLocation);

  const selectCity = async (loc: CityLocation) => {
    await updatePreferences({
      country: loc.country,
      city: loc.city,
      latitude: loc.latitude,
      longitude: loc.longitude,
      timezone: loc.timezone,
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="জেলা ও অবস্থান" subtitle="ধাপ ৩ / ৪" tone="surface" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text
          style={[
            styles.lead,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          সঠিক নামাজের সময়, সেহরি-ইফতার ও হিজরি তারিখ পেতে আপনার জেলা নির্ণয় বা নির্বাচন করুন।
        </Text>

        <BangladeshDistrictPicker
          selectedCity={prefs?.city ?? 'Dhaka'}
          onSelectDistrict={selectCity}
          onDetectLocation={() => detectAndSetLocation({ requestPermission: true })}
        />
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => router.push('/onboarding/notifications')}
          style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.primaryBtnText,
              { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            পরবর্তী ধাপ
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: SPACING.xl },
  lead: { fontSize: 15, lineHeight: 23 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
});

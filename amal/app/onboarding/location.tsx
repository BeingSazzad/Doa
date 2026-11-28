import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, MapPin } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SUPPORTED_LOCATIONS } from '../../src/content/locations';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function OnboardingLocationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const selectCity = async (loc: (typeof SUPPORTED_LOCATIONS)[number]) => {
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
      <ScreenHeader title="অবস্থান নির্বাচন" subtitle="ধাপ ৩ / ৪" tone="surface" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text
          style={[
            styles.lead,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          সঠিক নামাজের সময়, সেহরি-ইফতার ও বাংলাদেশের স্থানীয় হিজরি তারিখ প্রদর্শনের জন্য আপনার শহর নির্বাচন করুন। (ডিফল্ট: ঢাকা, বাংলাদেশ)
        </Text>

        <View style={[styles.list, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {SUPPORTED_LOCATIONS.map((loc, idx) => {
            const active = prefs?.city === loc.city && prefs?.country === loc.country;
            return (
              <Pressable
                key={loc.id}
                onPress={() => void selectCity(loc)}
                style={[
                  styles.row,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < SUPPORTED_LOCATIONS.length - 1 ? 1 : 0,
                    backgroundColor: active ? theme.surfaceSubtle : 'transparent',
                  },
                ]}
              >
                <View style={styles.rowLeft}>
                  <MapPin size={18} color={active ? theme.primary : theme.textSecondary} />
                  <View>
                    <Text
                      style={[
                        styles.cityTitle,
                        { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
                      ]}
                    >
                      {loc.cityBn}
                    </Text>
                    <Text
                      style={[
                        styles.countrySub,
                        { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
                      ]}
                    >
                      {loc.countryBn} • {loc.timezone}
                    </Text>
                  </View>
                </View>
                {active ? <Check size={18} color={theme.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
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
  scroll: { padding: SPACING.lg, gap: SPACING.lg },
  lead: { fontSize: 14, lineHeight: 23 },
  list: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cityTitle: { fontSize: 15, lineHeight: 24 },
  countrySub: { fontSize: 12, lineHeight: 19 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
});

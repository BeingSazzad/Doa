import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SUPPORTED_LOCATIONS } from '../../src/content/locations';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function PersonalizationSettingsScreen() {
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleInterest = useAppStore((s) => s.toggleInterest);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  if (!snapshot) return null;
  const selectedSet = new Set(snapshot.userPreferences.selectedInterests);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="আগ্রহ ও অবস্থান" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          ব্যক্তিগত আগ্রহসমূহ (আপনার জন্য সেকশনের জন্য)
        </Text>
        <View style={styles.chipGrid}>
          {snapshot.interests.map((item) => {
            const active = selectedSet.has(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => void toggleInterest(item.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                {active ? <Check size={15} color={theme.primaryForeground} /> : null}
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active ? theme.primaryForeground : theme.textPrimary,
                      fontFamily: FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {item.nameBn}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold, marginTop: 8 }]}>
          শহর ও টাইমজোন
        </Text>
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {SUPPORTED_LOCATIONS.map((loc, idx) => {
            const active =
              snapshot.userPreferences.city === loc.city &&
              snapshot.userPreferences.country === loc.country;
            return (
              <Pressable
                key={loc.id}
                onPress={() =>
                  void updatePreferences({
                    country: loc.country,
                    city: loc.city,
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    timezone: loc.timezone,
                  })
                }
                style={[
                  styles.cityRow,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < SUPPORTED_LOCATIONS.length - 1 ? 1 : 0,
                    backgroundColor: active ? theme.surfaceSubtle : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.cityName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  {loc.cityBn} ({loc.countryBn})
                </Text>
                {active ? <Check size={18} color={theme.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  sectionTitle: { fontSize: 15, lineHeight: 24 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: RADII.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipText: { fontSize: 13 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  cityRow: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityName: { fontSize: 14 },
});

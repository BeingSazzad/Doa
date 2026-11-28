import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { BangladeshDistrictPicker } from '../../src/components/BangladeshDistrictPicker';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import type { CityLocation } from '../../src/content/locations';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function PersonalizationSettingsScreen() {
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleInterest = useAppStore((s) => s.toggleInterest);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const detectAndSetLocation = useAppStore((s) => s.detectAndSetLocation);

  if (!snapshot) return null;
  const selectedSet = new Set(snapshot.userPreferences.selectedInterests);

  const handleSelectDistrict = async (loc: CityLocation) => {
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
      <ScreenHeader title="আগ্রহ ও জেলা" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold },
          ]}
        >
          ব্যক্তিগত আগ্রহসমূহ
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

        <Text
          style={[
            styles.sectionTitle,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold, marginTop: 8 },
          ]}
        >
          আপনার জেলা (বাংলাদেশ)
        </Text>
        <BangladeshDistrictPicker
          selectedCity={snapshot.userPreferences.city}
          onSelectDistrict={handleSelectDistrict}
          onDetectLocation={() => detectAndSetLocation({ requestPermission: true })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  sectionTitle: { fontSize: 16, lineHeight: 24 },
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
  chipText: { fontSize: 14 },
});

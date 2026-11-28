import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArabicVerseBlock } from '../../src/components/ArabicVerseBlock';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

const THEMES: Array<{ key: 'light' | 'dark' | 'system'; label: string }> = [
  { key: 'light', label: 'লাইট থিম' },
  { key: 'dark', label: 'ডার্ক থিম' },
  { key: 'system', label: 'সিস্টেম অনুযায়ী' },
];

const ARABIC_SIZES = [22, 26, 30, 34];

export default function AppearanceSettingsScreen() {
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  if (!prefs) return null;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="থিম ও আরবি ফন্ট" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            অ্যাপের থিম
          </Text>
          <View style={styles.chipRow}>
            {THEMES.map((t) => {
              const active = prefs.theme === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => void updatePreferences({ theme: t.key })}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.primaryForeground : theme.textPrimary,
                        fontFamily: FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            আরবি ফন্টের আকার ({toBengaliDigits(prefs.arabicFontSize)}px)
          </Text>
          <View style={styles.chipRow}>
            {ARABIC_SIZES.map((sz) => {
              const active = prefs.arabicFontSize === sz;
              return (
                <Pressable
                  key={sz}
                  onPress={() => void updatePreferences({ arabicFontSize: sz })}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.primaryForeground : theme.textPrimary,
                        fontFamily: FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {toBengaliDigits(sz)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[styles.previewCap, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
          আরবি প্রিভিউ:
        </Text>
        <ArabicVerseBlock arabicText="رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  label: { fontSize: 15, lineHeight: 24 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: MIN_TOUCH_TARGET - 6,
    paddingHorizontal: 14,
    borderRadius: RADII.sm,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: { fontSize: 13 },
  previewCap: { fontSize: 13 },
});

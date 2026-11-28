import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function OnboardingInterestsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleInterest = useAppStore((s) => s.toggleInterest);

  const interests = snapshot?.interests ?? [];
  const selected = new Set(snapshot?.userPreferences.selectedInterests ?? []);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="আপনার প্রয়োজন ও আগ্রহ"
        subtitle="ধাপ ২ / ৪"
        variant="surface"
        rightAction={
          <Pressable
            onPress={() => router.push('/onboarding/location')}
            style={styles.skipBtn}
          >
            <Text
              style={[
                styles.skipText,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium },
              ]}
            >
              পরবর্তী
            </Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text
          style={[
            styles.lead,
            { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular },
          ]}
        >
          আপনি কোন বিষয়গুলোর দোয়া ও আমল হোম স্ক্রিনে অগ্রাধিকার দিতে চান? (একাধিক নির্বাচন করা যাবে এবং পরে পরিবর্তনযোগ্য)
        </Text>

        <View style={styles.chipGrid}>
          {interests.map((item) => {
            const isSelected = selected.has(item.id);
            return (
              <Pressable
                key={item.id}
                onPress={() => void toggleInterest(item.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? theme.primary : theme.surface,
                    borderColor: isSelected ? theme.primary : theme.border,
                  },
                ]}
              >
                {isSelected ? <Check size={16} color={theme.primaryForeground} /> : null}
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isSelected ? theme.primaryForeground : theme.textPrimary,
                      fontFamily: isSelected
                        ? FONT_FAMILIES.bengaliSemiBold
                        : FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {item.nameBn}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
        <Pressable
          onPress={() => router.push('/onboarding/location')}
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
  skipBtn: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: 8 },
  skipText: { fontSize: 14, lineHeight: 22 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipText: { fontSize: 14, lineHeight: 22 },
  footer: { padding: SPACING.lg, borderTopWidth: 1 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, lineHeight: 24 },
});

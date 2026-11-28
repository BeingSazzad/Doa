import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { formatBengaliDate, toBengaliDigits } from '../../src/utils/bengali';

export default function TasbihHistoryScreen() {
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);

  if (!snapshot) return null;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="তাসবিহ ইতিহাস" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {snapshot.tasbihHistory.length === 0 ? (
          <EmptyState
            title="তাসবিহ ইতিহাস এখনো খালি"
            description="কোনো তাসবিহ সেশন সম্পন্ন করে রিসেট করলে তা ব্যক্তিগত ইতিহাসে সংরক্ষিত হবে।"
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {snapshot.tasbihHistory.map((h, idx) => (
              <View
                key={h.id}
                style={[
                  styles.row,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < snapshot.tasbihHistory.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {h.dhikrTitleBn} — {toBengaliDigits(h.completedCount)} বার
                </Text>
                <Text style={[styles.date, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {formatBengaliDate(h.recordedAt.slice(0, 10))}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: { padding: SPACING.lg, gap: 2 },
  title: { fontSize: 15, lineHeight: 23 },
  date: { fontSize: 12, lineHeight: 19 },
});

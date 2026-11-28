import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookMarked, ChevronRight, Heart, Search } from 'lucide-react-native';
import { getCategoriesWithCounts } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function DuaCategoriesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;
  const categories = getCategoriesWithCounts(snapshot, contentMode);

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scroll}
    >
      <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
        দোয়া ও জিকির লাইব্রেরি
      </Text>

      {/* Search Trigger */}
      <Pressable
        onPress={() => router.push('/duas/search')}
        style={[styles.searchBar, { backgroundColor: theme.surface, borderColor: theme.border }]}
        accessibilityRole="search"
      >
        <Search size={18} color={theme.textSecondary} />
        <Text style={[styles.searchPlaceholder, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          বাংলা, আরবি বা ইংরেজিতে দোয়া খুঁজুন...
        </Text>
      </Pressable>

      {/* Quick Collection Shortcuts */}
      <View style={styles.shortcutRow}>
        <Pressable
          onPress={() => router.push('/duas/quranic')}
          style={[styles.shortcutBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <BookMarked size={18} color={theme.primary} />
          <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            কুরআনিক দোয়া
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/favorites')}
          style={[styles.shortcutBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Heart size={18} color={theme.primary} />
          <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            প্রিয় দোয়া ({toBengaliDigits(snapshot.favorites.length)})
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionHeading, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
        সকল বিষয়ভিত্তিক বিভাগ ({toBengaliDigits(categories.length)})
      </Text>

      <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {categories.map((cat, idx) => (
          <Pressable
            key={cat.id}
            onPress={() => router.push(`/duas/category/${cat.id}`)}
            style={({ pressed }) => [
              styles.catRow,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                borderBottomColor: theme.border,
                borderBottomWidth: idx < categories.length - 1 ? 1 : 0,
              },
            ]}
          >
            <View style={styles.catTextCol}>
              <Text style={[styles.catName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                {cat.nameBn}
              </Text>
              <Text style={[styles.catCount, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                {cat.duaCount > 0
                  ? `${toBengaliDigits(cat.duaCount)}টি যাচাইকৃত দোয়া`
                  : 'যাচাইকৃত এন্ট্রি যুক্ত হচ্ছে'}
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSecondary} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 28 },
  title: { fontSize: 21, lineHeight: 32 },
  searchBar: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 22 },
  shortcutRow: { flexDirection: 'row', gap: SPACING.sm },
  shortcutBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.sm,
  },
  shortcutText: { fontSize: 13, lineHeight: 21 },
  sectionHeading: { fontSize: 13, lineHeight: 20, marginTop: 4 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  catRow: {
    minHeight: 60,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catTextCol: { flex: 1, gap: 2 },
  catName: { fontSize: 15, lineHeight: 24 },
  catCount: { fontSize: 12, lineHeight: 19 },
});

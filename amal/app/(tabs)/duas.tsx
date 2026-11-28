import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookMarked, ChevronRight, Heart, Search } from 'lucide-react-native';
import { getCategoriesWithCounts } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { getCategoryBadgeStyle, renderCategoryIcon } from '../../src/theme/categoryVisuals';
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
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {/* Deep Emerald Header */}
      <View style={styles.emeraldHeader}>
        <Pressable
          onPress={() => router.push('/duas/quranic')}
          style={styles.headerActionBtn}
          accessibilityRole="button"
          accessibilityLabel="কুরআনিক দোয়া"
        >
          <BookMarked size={20} color="#FFFFFF" />
        </Pressable>
        <Text style={[styles.headerTitle, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
          দোয়ার বিভাগ
        </Text>
        <Pressable
          onPress={() => router.push('/duas/search')}
          style={styles.headerActionBtn}
          accessibilityRole="search"
          accessibilityLabel="দোয়া খুঁজুন"
        >
          <Search size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Quick Collection Pills */}
        <View style={styles.shortcutRow}>
          <Pressable
            onPress={() => router.push('/duas/quranic')}
            style={({ pressed }) => [
              styles.shortcutBtn,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <BookMarked size={17} color={theme.primary} />
            <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              কুরআনিক দোয়া
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/favorites')}
            style={({ pressed }) => [
              styles.shortcutBtn,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Heart size={17} color={theme.primary} />
            <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              প্রিয় দোয়া ({toBengaliDigits(snapshot.favorites.length)})
            </Text>
          </Pressable>
        </View>

        {/* Individual Rounded White Category Cards */}
        <View style={styles.catList}>
          {categories.map((cat, idx) => {
            const badge = getCategoryBadgeStyle(idx);
            const badgeBg = theme.mode === 'dark' ? badge.bgDark : badge.bgLight;
            return (
              <Pressable
                key={cat.id}
                onPress={() => router.push(`/duas/category/${cat.id}`)}
                style={({ pressed }) => [
                  styles.catCard,
                  {
                    backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={[styles.badgeCircle, { backgroundColor: badgeBg }]}>
                  {renderCategoryIcon(cat.iconName, badge.tint, 20)}
                </View>
                <View style={styles.catTextCol}>
                  <Text
                    numberOfLines={1}
                    style={[styles.catName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}
                  >
                    {cat.nameBn}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.catCount, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
                  >
                    {cat.duaCount > 0
                      ? `${toBengaliDigits(cat.duaCount)}টি যাচাইকৃত দোয়া ও দলীল`
                      : `${cat.nameEn} • যাচাইকৃত এন্ট্রি যুক্ত হচ্ছে`}
                  </Text>
                </View>
                <ChevronRight size={18} color={theme.textMuted} />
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
  emeraldHeader: {
    backgroundColor: '#0E533A',
    minHeight: 58,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActionBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 28,
  },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  shortcutRow: { flexDirection: 'row', gap: SPACING.sm },
  shortcutBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: RADII.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.sm,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  shortcutText: { fontSize: 13, lineHeight: 20 },
  catList: { gap: 10 },
  catCard: {
    minHeight: 68,
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  badgeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextCol: { flex: 1, gap: 2 },
  catName: { fontSize: 15, lineHeight: 23 },
  catCount: { fontSize: 12, lineHeight: 19 },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookMarked, ChevronRight, Heart, Search } from 'lucide-react-native';
import { LIFESTYLE_PROFILES } from '../../src/content';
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
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.pageTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          দোয়া লাইব্রেরি
        </Text>

        {/* Smart Search Trigger */}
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

        {/* Quick Shortcuts */}
        <View style={styles.shortcutRow}>
          <Pressable
            onPress={() => router.push('/duas/quranic')}
            style={[styles.shortcutBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <BookMarked size={17} color={theme.primary} />
            <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              কুরআনিক দোয়া
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/favorites')}
            style={[styles.shortcutBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Heart size={17} color={theme.primary} />
            <Text style={[styles.shortcutText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              প্রিয় দোয়া ({toBengaliDigits(snapshot.favorites.length)})
            </Text>
          </Pressable>
        </View>

        {/* Consolidated 10 Primary Categories (Flat List + Subtle 1px Dividers) */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            মূল বিষয়ভিত্তিক বিভাগ ({toBengaliDigits(categories.length)})
          </Text>

          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {categories.map((cat, idx) => {
              const badge = getCategoryBadgeStyle(idx, theme.mode === 'dark');
              const badgeBg = theme.mode === 'dark' ? badge.bgDark : badge.bgLight;
              return (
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
                  <View style={[styles.iconBox, { backgroundColor: badgeBg }]}>
                    {renderCategoryIcon(cat.iconName, badge.tint, 18)}
                  </View>
                  <View style={styles.catTextCol}>
                    <Text
                      numberOfLines={1}
                      style={[styles.catName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                    >
                      {cat.nameBn}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.catCount, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
                    >
                      {toBengaliDigits(cat.duaCount)}টি দোয়া
                    </Text>
                  </View>
                  <ChevronRight size={17} color={theme.textMuted} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Lifestyle Collections (Personalized Collections, NOT primary categories) */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            ব্যক্তিগত ও জীবনযাত্রা সংগ্রহ
          </Text>
          <View style={styles.profileGrid}>
            {LIFESTYLE_PROFILES.map((prof) => (
              <Pressable
                key={prof.id}
                onPress={() => router.push(`/duas/collection/${prof.id}` as never)}
                style={({ pressed }) => [
                  styles.profilePill,
                  {
                    backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.profileName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {prof.nameBn}
                </Text>
                <ChevronRight size={15} color={theme.textMuted} />
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: 32, gap: SPACING.lg },
  pageTitle: { fontSize: 23, lineHeight: 32 },
  searchBar: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 21, flex: 1 },
  shortcutRow: { flexDirection: 'row', gap: SPACING.sm },
  shortcutBtn: {
    flex: 1,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.sm,
  },
  shortcutText: { fontSize: 13, lineHeight: 20 },
  section: { gap: SPACING.sm },
  sectionHeading: { fontSize: 17, lineHeight: 25 },
  listPanel: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  catRow: {
    minHeight: 60,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextCol: { flex: 1, gap: 1 },
  catName: { fontSize: 15, lineHeight: 23 },
  catCount: { fontSize: 12, lineHeight: 18 },
  profileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  profilePill: {
    width: '48.5%',
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileName: { fontSize: 14, lineHeight: 21 },
});

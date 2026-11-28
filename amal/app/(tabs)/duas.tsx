import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookMarked, ChevronRight, Heart, Search, Sparkles } from 'lucide-react-native';
import { LIFESTYLE_PROFILES } from '../../src/content';
import { getCategoriesWithCounts } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { renderCategoryIcon } from '../../src/theme/categoryVisuals';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

const CATEGORY_HINTS_BN: Record<string, string> = {
  'cat-daily': 'খাবার, ঘুম, ওযু, ঘর থেকে বের হওয়া',
  'cat-worship': 'আযান, নামাজ, জিকির ও তাহাজ্জুদ',
  'cat-healing': 'রোগমুক্তি, সুস্থতা, ব্যথা ও আরোগ্য',
  'cat-mental-peace': 'দুশ্চিন্তা, উদ্বেগ, ভয় ও প্রশান্তি',
  'cat-rizq-career': 'হালাল রিজিক, চাকরি, ব্যবসা ও কাজ',
  'cat-education': 'পড়াশোনা, মনোযোগ ও উপকারী জ্ঞান',
  'cat-family': 'দাম্পত্য, সন্তান, মা-বাবা ও মৃত স্বজন',
  'cat-protection': 'তিন কুল, বদনজর, শয়তান ও রুকইয়াহ',
  'cat-forgiveness': 'তাওবা, ইস্তিগফার ও গুনাহ মাফ',
  'cat-akhirah': 'দুনিয়ার কল্যাণ ও আখিরাতের মুক্তি',
};

export default function DuaCategoriesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const [segment, setSegment] = useState<'categories' | 'collections'>('categories');

  if (!snapshot) return null;
  const categories = getCategoriesWithCounts(snapshot, contentMode);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.brandHeader,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.pageTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          দোয়া
        </Text>
        <Pressable
          onPress={() => router.push('/duas/search')}
          style={styles.headerSearchBtn}
          accessibilityRole="button"
          accessibilityLabel="দোয়া খুঁজুন"
        >
          <Search size={20} color={theme.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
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

        {/* Segmented Control */}
        <View style={[styles.segmentBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Pressable
            onPress={() => setSegment('categories')}
            style={[
              styles.segmentBtn,
              segment === 'categories' ? { backgroundColor: theme.primary } : null,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color: segment === 'categories' ? theme.primaryForeground : theme.textPrimary,
                  fontFamily: segment === 'categories' ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              সব বিভাগ ({toBengaliDigits(categories.length)})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSegment('collections')}
            style={[
              styles.segmentBtn,
              segment === 'collections' ? { backgroundColor: theme.primary } : null,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color: segment === 'collections' ? theme.primaryForeground : theme.textPrimary,
                  fontFamily: segment === 'collections' ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              আমার সংগ্রহ ({toBengaliDigits(LIFESTYLE_PROFILES.length)})
            </Text>
          </Pressable>
        </View>

        {segment === 'categories' ? (
          <>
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

            {/* Consolidated 10 Primary Categories */}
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
                  <View style={[styles.iconBox, { backgroundColor: theme.surfaceSubtle }]}>
                    {renderCategoryIcon(cat.iconName, theme.primary, 18)}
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
                      {CATEGORY_HINTS_BN[cat.id] ?? `${toBengaliDigits(cat.duaCount)}টি দোয়া`}
                    </Text>
                  </View>
                  <Text style={[styles.countPill, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {toBengaliDigits(cat.duaCount)}টি
                  </Text>
                  <ChevronRight size={17} color={theme.textMuted} />
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.section}>
            <Pressable
              onPress={() => router.push('/amal/virtuous')}
              style={[styles.shortcutBtn, { backgroundColor: theme.surface, borderColor: theme.border, marginBottom: SPACING.xs }]}
            >
              <Sparkles size={17} color={theme.primary} />
              <Text style={[styles.shortcutText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                ফজিলতপূর্ণ আমল সংগ্রহ দেখুন
              </Text>
            </Pressable>
            <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {LIFESTYLE_PROFILES.map((prof, idx) => (
                <Pressable
                  key={prof.id}
                  onPress={() => router.push(`/duas/collection/${prof.id}` as never)}
                  style={({ pressed }) => [
                    styles.catRow,
                    {
                      backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < LIFESTYLE_PROFILES.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View style={styles.catTextCol}>
                    <Text style={[styles.catName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      {prof.nameBn}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.catCount, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
                    >
                      {prof.subtitleBn}
                    </Text>
                  </View>
                  <ChevronRight size={17} color={theme.textMuted} />
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  brandHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    minHeight: 56,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageTitle: { fontSize: 20, lineHeight: 30 },
  headerSearchBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  searchBar: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 21, flex: 1 },
  segmentBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.xs,
    gap: SPACING.xs,
  },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontSize: 13, lineHeight: 20 },
  shortcutRow: { flexDirection: 'row', gap: SPACING.sm },
  shortcutBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  shortcutText: { fontSize: 13, lineHeight: 20 },
  section: { gap: SPACING.sm },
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
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextCol: { flex: 1, gap: 2 },
  catName: { fontSize: 15, lineHeight: 23 },
  catCount: { fontSize: 12, lineHeight: 18 },
  countPill: { fontSize: 12, lineHeight: 18 },
});

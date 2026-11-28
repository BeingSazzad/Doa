import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  BookMarked,
  Briefcase,
  ChevronRight,
  Coins,
  Compass,
  GraduationCap,
  Heart,
  HeartHandshake,
  Home,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { CURATED_COLLECTIONS, LIFESTYLE_PROFILES } from '../../src/content';
import { getCategoriesWithCounts } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { renderCategoryIcon } from '../../src/theme/categoryVisuals';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

function renderProfileIcon(id: string, color: string) {
  switch (id) {
    case 'life-employee':
      return <Briefcase size={18} color={color} />;
    case 'life-student':
      return <GraduationCap size={18} color={color} />;
    case 'life-homemaker':
      return <Home size={18} color={color} />;
    case 'life-business':
      return <Coins size={18} color={color} />;
    case 'life-jobseeker':
      return <Compass size={18} color={color} />;
    case 'life-unmarried':
      return <Heart size={18} color={color} />;
    case 'life-parents':
      return <HeartHandshake size={18} color={color} />;
    case 'life-elderly':
      return <ShieldCheck size={18} color={color} />;
    default:
      return <Sparkles size={18} color={color} />;
  }
}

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
        {/* Smart Search Trigger (Tonal borderless pill) */}
        <Pressable
          onPress={() => router.push('/duas/search')}
          style={({ pressed }) => [
            styles.searchBar,
            { backgroundColor: pressed ? theme.border : theme.surfaceSubtle },
          ]}
          accessibilityRole="search"
        >
          <Search size={19} color={theme.textSecondary} />
          <Text style={[styles.searchPlaceholder, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            বাংলা, আরবি বা ইংরেজিতে দোয়া খুঁজুন...
          </Text>
        </Pressable>

        {/* Clean Underline Tabs (Removes double-box fatigue) */}
        <View style={[styles.segmentBar, { borderBottomColor: theme.border }]}>
          <Pressable
            onPress={() => setSegment('categories')}
            style={[
              styles.segmentBtn,
              {
                borderBottomColor: segment === 'categories' ? theme.primary : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color: segment === 'categories' ? theme.primary : theme.textSecondary,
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
              {
                borderBottomColor: segment === 'collections' ? theme.primary : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color: segment === 'collections' ? theme.primary : theme.textSecondary,
                  fontFamily: segment === 'collections' ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              আমার সংগ্রহ ({toBengaliDigits(CURATED_COLLECTIONS.length + LIFESTYLE_PROFILES.length)})
            </Text>
          </Pressable>
        </View>

        {segment === 'categories' ? (
          <>
            {/* Quick Shortcuts (Soft tonal pills without heavy boxes) */}
            <View style={styles.shortcutRow}>
              <Pressable
                onPress={() => router.push('/duas/quranic')}
                style={[styles.shortcutBtn, { backgroundColor: theme.surfaceSubtle }]}
              >
                <BookMarked size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.shortcutText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  কুরআনিক দোয়া
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/favorites')}
                style={[styles.shortcutBtn, { backgroundColor: theme.surfaceSubtle }]}
              >
                <Heart size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.shortcutText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  প্রিয় দোয়া ({toBengaliDigits(snapshot.favorites.length)})
                </Text>
              </Pressable>
            </View>

            <View style={styles.shortcutRow}>
              <Pressable
                onPress={() => router.push('/tools/asmaul-husna' as never)}
                style={[styles.shortcutBtn, { backgroundColor: theme.surfaceSubtle }]}
              >
                <Sparkles size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.shortcutText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  আসমাউল হুসনা (৯৯ নাম)
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/guides/salah-guide' as never)}
                style={[styles.shortcutBtn, { backgroundColor: theme.surfaceSubtle }]}
              >
                <Compass size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.shortcutText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  নামাজের আমল গাইড
                </Text>
              </Pressable>
            </View>

            {/* Open Hairline-Divided 10 Primary Categories */}
            <View style={[styles.openList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                  <ChevronRight size={17} color={theme.textMuted} />
                </Pressable>
              ))}
            </View>

            <View style={styles.bannerWrap}>
              <EditorialBanner
                image={require('../../assets/images/banner-quran-lantern.jpg')}
                eyebrow="পড়ার আগে জানুন"
                title="দোয়া করার আদব ও কবুলের সময়"
                subtitle="সহীহ হাদীসের আলোকে দোয়া কবুলের বিশেষ মুহূর্ত ও নিয়ম"
                actionLabel="গাইড পড়ুন"
                onPress={() => router.push('/guides/dua-etiquette')}
              />
            </View>
          </>
        ) : (
          <View style={styles.section}>
            <View style={styles.bannerWrap}>
              <EditorialBanner
                image={require('../../assets/images/banner-virtuous-arch.jpg')}
                eyebrow="বিশেষ সংগ্রহ"
                title="ফজিলতপূর্ণ আমল সংগ্রহ"
                subtitle="জুমা, মসজিদ, জিকির ও সদকার যাচাইকৃত সওয়াবের আমলসমূহ"
                actionLabel="সব আমল দেখুন"
                onPress={() => router.push('/amal/virtuous')}
              />
            </View>
            <Text style={[styles.collectionHeading, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              বিশেষ দোয়ার সংগ্রহ ({toBengaliDigits(CURATED_COLLECTIONS.length)})
            </Text>
            <View style={[styles.openList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {CURATED_COLLECTIONS.map((prof, idx) => (
                <Pressable
                  key={prof.id}
                  onPress={() => router.push(`/duas/collection/${prof.id}` as never)}
                  style={({ pressed }) => [
                    styles.catRow,
                    {
                      backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < CURATED_COLLECTIONS.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View style={[styles.iconBox, { backgroundColor: theme.surfaceSubtle }]}>
                    {renderProfileIcon(prof.id, theme.primary)}
                  </View>
                  <View style={styles.catTextCol}>
                    <Text
                      numberOfLines={1}
                      style={[styles.catName, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                    >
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

            <Text style={[styles.collectionHeading, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              ব্যক্তিগত প্রয়োজন অনুযায়ী ({toBengaliDigits(LIFESTYLE_PROFILES.length)})
            </Text>
            <View style={[styles.openList, { backgroundColor: theme.surface, borderColor: theme.border }]}>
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
                  <View style={[styles.iconBox, { backgroundColor: theme.surfaceSubtle }]}>
                    {renderProfileIcon(prof.id, theme.primary)}
                  </View>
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
  pageTitle: { fontSize: 20, lineHeight: 28 },
  headerSearchBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingTop: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  searchBar: {
    marginHorizontal: SPACING.lg,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchPlaceholder: { fontSize: 14, lineHeight: 20, flex: 1 },
  segmentBar: {
    marginHorizontal: SPACING.lg,
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontSize: 14, lineHeight: 20 },
  shortcutRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg },
  shortcutBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  shortcutText: { fontSize: 13, lineHeight: 19 },
  section: { gap: SPACING.md },
  collectionHeading: { fontSize: 13, lineHeight: 19, paddingHorizontal: SPACING.lg, marginTop: SPACING.xs },
  bannerWrap: { paddingHorizontal: SPACING.lg, marginTop: SPACING.xs },
  openList: {
    marginHorizontal: SPACING.lg,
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
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTextCol: { flex: 1, gap: 2 },
  catName: { fontSize: 15, lineHeight: 22 },
  catCount: { fontSize: 13, lineHeight: 18 },
});

import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Search } from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { DEED_COLLECTION_FILTERS } from '../../src/content';
import { searchDuasRanked } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import type { DeedCollectionTag, IslamicContentType } from '../../src/types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

const CONTENT_TYPE_LABELS: Record<IslamicContentType, string> = {
  dua: 'দোয়া',
  dhikr: 'জিকির',
  action: 'আমল',
  quran_amal: 'কুরআনের আমল',
  social_deed: 'মানবিক আমল',
};

export default function VirtuousDeedsScreen() {
  const params = useLocalSearchParams<{ tag?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  const initialTag: DeedCollectionTag | 'all' =
    params.tag && DEED_COLLECTION_FILTERS.some((f) => f.key === params.tag)
      ? (params.tag as DeedCollectionTag)
      : 'all';

  const [selectedTag, setSelectedTag] = useState<DeedCollectionTag | 'all'>(initialTag);

  const items = useMemo(() => {
    if (!snapshot) return [];
    return searchDuasRanked(
      snapshot,
      {
        onlyVirtuousDeeds: selectedTag === 'all',
        deedTag: selectedTag === 'all' ? undefined : selectedTag,
      },
      contentMode
    ).map((r) => r.dua);
  }, [snapshot, selectedTag, contentMode]);

  if (!snapshot) return null;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="ফজিলতপূর্ণ আমল"
        subtitle="কুরআন ও সহীহ হাদীস ভিত্তিক আমলসমূহ"
        rightAction={
          <Pressable
            onPress={() => router.push('/duas/search')}
            style={styles.headerBtn}
            accessibilityLabel="আমল খুঁজুন"
          >
            <Search size={20} color={theme.primary} />
          </Pressable>
        }
      />

      <View style={[styles.filterBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <Pressable
            onPress={() => setSelectedTag('all')}
            style={[
              styles.chip,
              {
                backgroundColor: selectedTag === 'all' ? theme.primary : theme.background,
                borderColor: selectedTag === 'all' ? theme.primary : theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color: selectedTag === 'all' ? theme.primaryForeground : theme.textPrimary,
                  fontFamily: selectedTag === 'all' ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              সব ({toBengaliDigits(items.length)})
            </Text>
          </Pressable>

          {DEED_COLLECTION_FILTERS.map((f) => {
            const active = selectedTag === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setSelectedTag(f.key)}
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
                      fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {f.labelBn}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.bannerWrap}>
          <EditorialBanner
            image={require('../../assets/images/banner-virtuous-arch.jpg')}
            eyebrow="কুরআন ও সহীহ সুন্নাহ"
            title="প্রতিদিনের ফজিলতপূর্ণ আমল"
            subtitle="সহজ আমল, অশেষ সওয়াব—সহীহ দলীল, সংখ্যা ও শর্তসহ জানুন"
          />
        </View>

        <Text style={[styles.countText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          {toBengaliDigits(items.length)}টি যাচাইকৃত আমল • দলীল ও শর্তসহ
        </Text>

        {items.length === 0 ? (
          <EmptyState
            title="এই বিভাগে কোনো আমল পাওয়া যায়নি"
            description="অন্য বিষয় নির্বাচন করে দেখুন অথবা মূল দোয়া লাইব্রেরি দেখুন।"
            actionLabel="সব আমল দেখুন"
            onAction={() => setSelectedTag('all')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {items.map((item, idx) => (
              <DuaListItem
                key={item.id}
                dua={item}
                onPress={() => router.push(`/duas/${item.id}`)}
                badgeLabel={CONTENT_TYPE_LABELS[item.contentType ?? 'dua']}
                showDivider={idx < items.length - 1}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBar: {
    borderBottomWidth: 1,
    paddingVertical: SPACING.sm,
  },
  filterRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  chip: {
    minHeight: MIN_TOUCH_TARGET - 10,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.sm,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, lineHeight: 18 },
  scroll: {
    paddingTop: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxxl,
  },
  bannerWrap: {
    paddingHorizontal: SPACING.lg,
  },
  countText: { fontSize: 13, lineHeight: 19, paddingHorizontal: SPACING.lg },
  listPanel: {
    marginHorizontal: SPACING.lg,
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
});

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CURATED_COLLECTIONS, LIFESTYLE_PROFILES } from '../../../src/content';
import { DuaListItem } from '../../../src/components/DuaListItem';
import { EmptyState } from '../../../src/components/EmptyState';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { getVisibleDuas } from '../../../src/repositories/AmalRepository';
import { useAppStore } from '../../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';

export default function LifestyleCollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;

  const profile = [...CURATED_COLLECTIONS, ...LIFESTYLE_PROFILES].find(
    (p) => p.id === id || p.slug === id
  );
  const visible = getVisibleDuas(snapshot, contentMode);
  const duaMap = new Map(visible.map((d) => [d.id, d]));

  const curatedDuas = profile
    ? profile.duaIds.map((dId) => duaMap.get(dId)).filter((d): d is NonNullable<typeof d> => Boolean(d))
    : [];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title={profile?.nameBn ?? 'ব্যক্তিগত সংগ্রহ'}
        subtitle="নির্বাচিত প্রয়োজনীয় দোয়া"
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {profile ? (
          <Text style={[styles.lead, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {profile.subtitleBn}
          </Text>
        ) : null}

        {curatedDuas.length === 0 ? (
          <EmptyState
            title="সংগ্রহটি পাওয়া যায়নি"
            description="মূল দোয়া লাইব্রেরি থেকে বিষয়ভিত্তিক দোয়া দেখুন।"
            actionLabel="দোয়া লাইব্রেরিতে যান"
            onAction={() => router.replace('/(tabs)/duas')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {curatedDuas.map((dua, idx) => (
              <DuaListItem
                key={dua.id}
                dua={dua}
                onPress={() => router.push(`/duas/${dua.id}`)}
                showDivider={idx < curatedDuas.length - 1}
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
  scroll: { paddingTop: SPACING.md, gap: SPACING.md, paddingBottom: 32 },
  lead: { fontSize: 13, lineHeight: 20, paddingHorizontal: SPACING.lg },
  listPanel: { marginHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
});

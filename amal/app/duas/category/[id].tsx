import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DuaListItem } from '../../../src/components/DuaListItem';
import { EmptyState } from '../../../src/components/EmptyState';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { searchDuas } from '../../../src/repositories/AmalRepository';
import { useAppStore } from '../../../src/stores/useAppStore';
import { RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';
import { toBengaliDigits } from '../../../src/utils/bengali';

export default function CategoryDuasScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;
  const category = snapshot.categories.find((c) => c.id === id);
  const duas = searchDuas(snapshot, { categoryId: id }, contentMode);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title={category?.nameBn ?? 'দোয়া তালিকা'}
        subtitle={`${toBengaliDigits(duas.length)}টি যাচাইকৃত দোয়া`}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {duas.length === 0 ? (
          <EmptyState
            title="এই বিভাগে এখনো অনুমোদিত এন্ট্রি নেই"
            description="ভুয়া বা অযাচাইকৃত কোনো দোয়া যুক্ত না করে কেবল যাচাইকৃত কুরআন-হাদীস ভিত্তিক দোয়া এখানে যুক্ত করা হয়।"
            actionLabel="সব দোয়া খুঁজুন"
            onAction={() => router.push('/duas/search')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {duas.map((dua, idx) => (
              <DuaListItem
                key={dua.id}
                dua={dua}
                onPress={() => router.push(`/duas/${dua.id}`)}
                showDivider={idx < duas.length - 1}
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
  scroll: { paddingTop: SPACING.md, paddingBottom: 32 },
  listPanel: { marginHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
});

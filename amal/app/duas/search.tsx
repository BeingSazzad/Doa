import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, X } from 'lucide-react-native';
import { DuaListItem } from '../../src/components/DuaListItem';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { searchDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

type FilterChipKey = 'all' | 'quranic' | 'hadith' | 'favorites' | 'audio' | 'daily_amal';

const FILTERS: Array<{ key: FilterChipKey; label: string }> = [
  { key: 'all', label: 'সব' },
  { key: 'quranic', label: 'কুরআনিক' },
  { key: 'hadith', label: 'হাদীস' },
  { key: 'favorites', label: 'প্রিয়' },
  { key: 'audio', label: 'অডিওসহ' },
  { key: 'daily_amal', label: 'দৈনিক আমল' },
];

export default function DuaSearchScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterChipKey>('all');

  const results = useMemo(() => {
    if (!snapshot) return [];
    return searchDuas(
      snapshot,
      {
        query,
        onlyQuranic: filter === 'quranic',
        onlyHadith: filter === 'hadith',
        onlyFavorites: filter === 'favorites',
        onlyWithAudio: filter === 'audio',
        onlyDailyAmal: filter === 'daily_amal',
      },
      contentMode
    );
  }, [snapshot, query, filter, contentMode]);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="দোয়া অনুসন্ধান" />

      <View style={[styles.searchArea, { borderBottomColor: theme.border }]}>
        <View style={[styles.inputBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Search size={18} color={theme.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="বাংলা, আরবি বা ইংরেজি (যেমন: rizq, রিজিক, ইস্তিগফার)"
            placeholderTextColor={theme.textMuted}
            autoFocus
            style={[
              styles.input,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityLabel="সার্চ মুছুন"
              style={styles.clearBtn}
            >
              <X size={16} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active ? theme.primaryForeground : theme.textPrimary,
                      fontFamily: FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.countText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          {toBengaliDigits(results.length)}টি ফলাফল পাওয়া গেছে
        </Text>

        {results.length === 0 ? (
          <EmptyState
            title="কোনো মিল পাওয়া যায়নি"
            description="অনুসন্ধান শব্দ পরিবর্তন করে দেখুন অথবা ফিল্টার রিসেট করুন। অমল কখনো অনুমান বা বানোয়াট দোয়া দেখায় না।"
            actionLabel="ফিল্টার রিসেট করুন"
            onAction={() => {
              setQuery('');
              setFilter('all');
            }}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {results.map((dua, idx) => (
              <DuaListItem
                key={dua.id}
                dua={dua}
                onPress={() => router.push(`/duas/${dua.id}`)}
                showDivider={idx < results.length - 1}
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
  searchArea: { padding: SPACING.lg, gap: SPACING.sm, borderBottomWidth: 1 },
  inputBox: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: { flex: 1, fontSize: 14, paddingVertical: 8 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  filterRow: { gap: SPACING.sm, paddingVertical: 2 },
  chip: {
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, lineHeight: 20 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 28 },
  countText: { fontSize: 12, lineHeight: 19 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
});

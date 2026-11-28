import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowDown,
  ArrowUp,
  FolderPlus,
  Heart,
  Pause,
  Pin,
  Play,
  Plus,
  Search,
} from 'lucide-react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getAudioAssetForDua, getVisibleDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { useAudioStore } from '../../src/stores/useAudioStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING, WEB_NO_OUTLINE } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function FavoritesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const togglePinToHome = useAppStore((s) => s.togglePinToHome);
  const reorderFavorite = useAppStore((s) => s.reorderFavorite);
  const moveFavoriteToCollection = useAppStore((s) => s.moveFavoriteToCollection);
  const createCollection = useAppStore((s) => s.createCollection);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const [query, setQuery] = useState('');
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState<string>('all');
  const [showCreateBox, setShowCreateBox] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const items = useMemo(() => {
    if (!snapshot) return [];
    const duaMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));
    const q = query.trim().toLowerCase();

    return [...snapshot.favorites]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((fav) => ({ fav, dua: duaMap.get(fav.duaId) }))
      .filter((x): x is { fav: (typeof snapshot.favorites)[number]; dua: NonNullable<typeof x.dua> } =>
        Boolean(x.dua)
      )
      .filter(({ fav, dua }) => {
        if (selectedCollectionFilter !== 'all' && fav.collectionId !== selectedCollectionFilter) {
          return false;
        }
        if (q.length > 0) {
          return (
            dua.titleBn.toLowerCase().includes(q) ||
            dua.meaningBn.toLowerCase().includes(q) ||
            dua.titleEn.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [snapshot, contentMode, query, selectedCollectionFilter]);

  if (!snapshot) return null;

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) return;
    await createCollection(newCollectionName);
    setNewCollectionName('');
    setShowCreateBox(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="আমার প্রিয় দোয়া ও সংগ্রহ"
        subtitle={`${toBengaliDigits(snapshot.favorites.length)}টি প্রিয় দোয়া`}
        rightAction={
          <Pressable
            onPress={() => setShowCreateBox((v) => !v)}
            style={styles.headerBtn}
            accessibilityLabel="নতুন সংগ্রহ তৈরি করুন"
          >
            <FolderPlus size={20} color={theme.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Create Collection Inline Box */}
        {showCreateBox ? (
          <View style={[styles.createBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.createTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              নতুন ব্যক্তিগত সংগ্রহ তৈরি করুন
            </Text>
            <TextInput
              value={newCollectionName}
              onChangeText={setNewCollectionName}
              placeholder="যেমন: আমার রিজিকের দোয়া"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.createInput,
                WEB_NO_OUTLINE as never,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                  fontFamily: FONT_FAMILIES.bengaliRegular,
                },
              ]}
            />
            <View style={styles.createBtns}>
              <Pressable
                onPress={() => setShowCreateBox(false)}
                style={[styles.cancelBtn, { borderColor: theme.border }]}
              >
                <Text style={[styles.cancelText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  বাতিল
                </Text>
              </Pressable>
              <Pressable
                onPress={() => void handleCreateCollection()}
                style={[styles.saveBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.saveText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  তৈরি করুন
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Collections Horizontal List */}
        <View style={styles.collectionsHeader}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            সংগ্রহসমূহ
          </Text>
          <Pressable onPress={() => setShowCreateBox(true)} style={styles.addColInline}>
            <Plus size={14} color={theme.primary} />
            <Text style={[styles.addColText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              নতুন সংগ্রহ
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <Pressable
            onPress={() => setSelectedCollectionFilter('all')}
            style={[
              styles.chip,
              {
                backgroundColor: selectedCollectionFilter === 'all' ? theme.primary : theme.surface,
                borderColor: selectedCollectionFilter === 'all' ? theme.primary : theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color: selectedCollectionFilter === 'all' ? theme.primaryForeground : theme.textPrimary,
                  fontFamily: FONT_FAMILIES.bengaliMedium,
                },
              ]}
            >
              সব প্রিয়
            </Text>
          </Pressable>

          {snapshot.favoriteCollections.map((col) => {
            const active = selectedCollectionFilter === col.id;
            return (
              <Pressable
                key={col.id}
                onPress={() => setSelectedCollectionFilter(col.id)}
                onLongPress={() => router.push(`/favorites/collection/${col.id}`)}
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
                  {col.nameBn}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {selectedCollectionFilter !== 'all' ? (
          <Pressable
            onPress={() => router.push(`/favorites/collection/${selectedCollectionFilter}`)}
            style={styles.manageColLink}
          >
            <Text style={[styles.manageColText, { color: theme.secondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              এই সংগ্রহের নাম পরিবর্তন বা পরিচালনা করুন →
            </Text>
          </Pressable>
        ) : null}

        {/* Search Favorites */}
        <View style={[styles.searchBox, { backgroundColor: theme.surfaceSubtle }]}>
          <Search size={16} color={theme.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="প্রিয় দোয়ার মধ্যে খুঁজুন..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.searchInput,
              WEB_NO_OUTLINE as never,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          />
        </View>

        {items.length === 0 ? (
          <EmptyState
            title="প্রিয় তালিকা খালি"
            description="যেকোনো দোয়ার বিস্তারিত পাতায় বা তালিকায় হার্ট আইকনে চাপ দিয়ে এখানে সংরক্ষণ করতে পারবেন।"
            actionLabel="দোয়া লাইব্রেরি দেখুন"
            onAction={() => router.push('/(tabs)/duas')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderTopColor: theme.border, borderBottomColor: theme.border }]}>
            {items.map(({ fav, dua }, idx) => {
              const asset = getAudioAssetForDua(snapshot, dua);
              const dl = snapshot.audioDownloads.find((d) => d.audioId === asset?.id);
              const playing = currentDuaId === dua.id && isPlaying;
              return (
                <View
                  key={fav.id}
                  style={[
                    styles.itemRow,
                    {
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < items.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <Pressable onPress={() => router.push(`/duas/${dua.id}`)} style={styles.itemBody}>
                    <Text style={[styles.itemTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      {dua.titleBn}
                    </Text>
                    <Text style={[styles.itemMeta, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {fav.isPinnedToHome ? 'হোমে পিন করা • ' : ''}
                      {fav.collectionId
                        ? snapshot.favoriteCollections.find((c) => c.id === fav.collectionId)?.nameBn ?? ''
                        : 'সংগ্রহ নির্বাচিত নয়'}
                    </Text>
                  </Pressable>

                  <View style={styles.itemActions}>
                    {asset ? (
                      <Pressable
                        onPress={() => void playDua(dua, asset, dl)}
                        style={styles.smallBtn}
                        accessibilityLabel="অডিও শুনুন"
                      >
                        {playing ? (
                          <Pause size={16} color={theme.primary} />
                        ) : (
                          <Play size={16} color={theme.primary} />
                        )}
                      </Pressable>
                    ) : null}
                    <Pressable
                      onPress={() => void togglePinToHome(dua.id)}
                      style={styles.smallBtn}
                      accessibilityLabel="হোমে পিন টগল"
                    >
                      <Pin
                        size={16}
                        color={fav.isPinnedToHome ? theme.primary : theme.textSecondary}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => void reorderFavorite(dua.id, 'up')}
                      style={styles.smallBtn}
                      accessibilityLabel="উপরে নিন"
                    >
                      <ArrowUp size={16} color={theme.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => void reorderFavorite(dua.id, 'down')}
                      style={styles.smallBtn}
                      accessibilityLabel="নিচে নিন"
                    >
                      <ArrowDown size={16} color={theme.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => void toggleFavorite(dua.id)}
                      style={styles.smallBtn}
                      accessibilityLabel="প্রিয় থেকে সরান"
                    >
                      <Heart size={16} color={theme.error} fill={theme.error} />
                    </Pressable>
                  </View>

                  {snapshot.favoriteCollections.length > 0 ? (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.assignRow}
                    >
                      {snapshot.favoriteCollections.map((col) => {
                        const assigned = fav.collectionId === col.id;
                        return (
                          <Pressable
                            key={col.id}
                            onPress={() =>
                              void moveFavoriteToCollection(dua.id, assigned ? null : col.id)
                            }
                            style={[
                              styles.assignChip,
                              {
                                backgroundColor: assigned ? theme.surfaceSubtle : 'transparent',
                                borderColor: assigned ? theme.primary : theme.border,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.assignText,
                                {
                                  color: assigned ? theme.primary : theme.textSecondary,
                                  fontFamily: FONT_FAMILIES.bengaliRegular,
                                },
                              ]}
                            >
                              {assigned ? `✓ ${col.nameBn}` : `+ ${col.nameBn}`}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  createBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.md, gap: SPACING.sm },
  createTitle: { fontSize: 14, lineHeight: 22 },
  createInput: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  createBtns: { flexDirection: 'row', gap: 8 },
  cancelBtn: { flex: 1, minHeight: 42, borderWidth: 1, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 13 },
  saveBtn: { flex: 1, minHeight: 42, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 13 },
  collectionsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontSize: 13, lineHeight: 20 },
  addColInline: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  addColText: { fontSize: 13, lineHeight: 20 },
  chipRow: { gap: SPACING.sm },
  chip: { minHeight: 38, paddingHorizontal: SPACING.md, borderRadius: RADII.sm, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 13, lineHeight: 20 },
  manageColLink: { alignSelf: 'flex-start' },
  manageColText: { fontSize: 12, lineHeight: 19 },
  searchBox: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  listPanel: { marginHorizontal: -SPACING.lg, borderTopWidth: 1, borderBottomWidth: 1 },
  itemRow: { padding: SPACING.md, gap: 8 },
  itemBody: { gap: 2 },
  itemTitle: { fontSize: 15, lineHeight: 24 },
  itemMeta: { fontSize: 12, lineHeight: 19 },
  itemActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  smallBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  assignRow: { gap: 6 },
  assignChip: { borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 10, paddingVertical: 4 },
  assignText: { fontSize: 11, lineHeight: 18 },
});

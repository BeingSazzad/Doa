import React, { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Bookmark,
  GripVertical,
  HandHeart,
  Pause,
  Pin,
  Play,
  Search,
  X,
} from 'lucide-react-native';
import { EmptyState } from '../../src/components/EmptyState';
import {
  DuaHandsIcon,
  LanternFanoosIcon,
  QuranRehalIcon,
  TasbihBeadsIcon,
} from '../../src/components/IslamicIcons';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getAudioAssetForDua, getVisibleDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { useAudioStore } from '../../src/stores/useAudioStore';
import type { Dua, IslamicContentType } from '../../src/types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING, WEB_NO_OUTLINE } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

function renderTypeBadgeIcon(type: IslamicContentType | undefined, color: string) {
  switch (type) {
    case 'quran_amal':
      return <QuranRehalIcon size={17} color={color} />;
    case 'dhikr':
      return <TasbihBeadsIcon size={17} color={color} />;
    case 'social_deed':
      return <HandHeart size={17} color={color} />;
    case 'action':
      return <LanternFanoosIcon size={17} color={color} />;
    default:
      return <DuaHandsIcon size={17} color={color} />;
  }
}

interface DragState {
  duaId: string;
  fromIndex: number;
  toIndex: number;
  dy: number;
  rowHeight: number;
}

export default function FavoritesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const togglePinToHome = useAppStore((s) => s.togglePinToHome);
  const moveFavoriteToIndex = useAppStore((s) => s.moveFavoriteToIndex);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const [query, setQuery] = useState('');
  const [dragState, setDragState] = useState<DragState | null>(null);
  const rowHeightsRef = useRef<number[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const startPageYRef = useRef(0);

  const items = useMemo(() => {
    if (!snapshot) return [];
    const duaMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));
    const q = query.trim().toLowerCase();

    return [...snapshot.favorites]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((fav) => ({ fav, dua: duaMap.get(fav.duaId) }))
      .filter((x): x is { fav: (typeof snapshot.favorites)[number]; dua: Dua } => Boolean(x.dua))
      .filter(({ dua }) => {
        if (q.length === 0) return true;
        return (
          dua.titleBn.toLowerCase().includes(q) ||
          dua.meaningBn.toLowerCase().includes(q) ||
          dua.titleEn.toLowerCase().includes(q)
        );
      });
  }, [snapshot, contentMode, query]);

  if (!snapshot) return null;

  const canDrag = query.trim().length === 0 && items.length > 1;

  const computeTargetIndex = (fromIndex: number, dy: number): number => {
    const heights = items.map((_, i) => rowHeightsRef.current[i] ?? 62);
    const centers: number[] = [];
    let acc = 0;
    for (let i = 0; i < heights.length; i++) {
      centers.push(acc + heights[i] / 2);
      acc += heights[i];
    }
    const draggedCenter = (centers[fromIndex] ?? 31) + dy;
    let bestIdx = fromIndex;
    let bestDist = Infinity;
    for (let i = 0; i < centers.length; i++) {
      const dist = Math.abs(draggedCenter - centers[i]);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const getVisualOffset = (idx: number): number => {
    if (!dragState) return 0;
    if (idx === dragState.fromIndex) return dragState.dy;
    const draggedHeight = dragState.rowHeight;
    if (dragState.fromIndex < dragState.toIndex && idx > dragState.fromIndex && idx <= dragState.toIndex) {
      return -draggedHeight;
    }
    if (dragState.fromIndex > dragState.toIndex && idx >= dragState.toIndex && idx < dragState.fromIndex) {
      return draggedHeight;
    }
    return 0;
  };

  const beginDrag = (idx: number, duaId: string, pageY: number) => {
    startPageYRef.current = pageY;
    const initial: DragState = {
      duaId,
      fromIndex: idx,
      toIndex: idx,
      dy: 0,
      rowHeight: rowHeightsRef.current[idx] ?? 62,
    };
    dragRef.current = initial;
    setDragState(initial);
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const updateDrag = (duaId: string, pageY: number) => {
    const active = dragRef.current;
    if (!active || active.duaId !== duaId) return;
    const dy = pageY - startPageYRef.current;
    const nextTo = computeTargetIndex(active.fromIndex, dy);
    if (nextTo !== active.toIndex && Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    const nextState: DragState = { ...active, toIndex: nextTo, dy };
    dragRef.current = nextState;
    setDragState(nextState);
  };

  const finishDrag = () => {
    const active = dragRef.current;
    dragRef.current = null;
    setDragState(null);
    if (active && active.fromIndex !== active.toIndex) {
      void moveFavoriteToIndex(active.duaId, active.toIndex);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="প্রিয় দোয়া"
        subtitle={`${toBengaliDigits(snapshot.favorites.length)}টি সংরক্ষিত`}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        scrollEnabled={dragState === null}
      >
        {snapshot.favorites.length > 0 ? (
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
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} accessibilityLabel="সার্চ মুছুন" style={styles.clearBtn}>
                <X size={15} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {canDrag ? (
          <Text style={[styles.dragHint, { color: theme.textMuted, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            অবস্থান পরিবর্তন করতে বাম পাশের আইকন ধরে উপরে বা নিচে টানুন।
          </Text>
        ) : null}

        {items.length === 0 ? (
          <EmptyState
            title="প্রিয় তালিকা খালি"
            description="যেকোনো দোয়ার পাতায় সংরক্ষণ আইকনে চাপ দিয়ে এখানে রাখতে পারবেন।"
            actionLabel="দোয়া লাইব্রেরি দেখুন"
            onAction={() => router.push('/(tabs)/duas')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {items.map(({ fav, dua }, idx) => {
              const asset = getAudioAssetForDua(snapshot, dua);
              const dl = snapshot.audioDownloads.find((d) => d.audioId === asset?.id);
              const playing = currentDuaId === dua.id && isPlaying;
              const isDraggingThis = dragState?.duaId === dua.id;
              const offsetY = getVisualOffset(idx);

              return (
                <View
                  key={fav.id}
                  onLayout={(e) => {
                    rowHeightsRef.current[idx] = e.nativeEvent.layout.height;
                  }}
                  style={[
                    styles.itemRow,
                    {
                      backgroundColor: isDraggingThis ? theme.surfaceSubtle : theme.surface,
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < items.length - 1 && !isDraggingThis ? 1 : 0,
                      zIndex: isDraggingThis ? 20 : 1,
                      elevation: isDraggingThis ? 6 : 0,
                      transform: [{ translateY: offsetY }],
                    },
                    isDraggingThis ? { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8 } : null,
                  ]}
                >
                  {canDrag ? (
                    <View
                      onStartShouldSetResponder={() => canDrag}
                      onMoveShouldSetResponder={() => canDrag}
                      onResponderTerminationRequest={() => false}
                      onResponderGrant={(e) => beginDrag(idx, dua.id, e.nativeEvent.pageY)}
                      onResponderMove={(e) => updateDrag(dua.id, e.nativeEvent.pageY)}
                      onResponderRelease={finishDrag}
                      onResponderTerminate={finishDrag}
                      accessibilityLabel={`${dua.titleBn} অবস্থান পরিবর্তন করতে টানুন`}
                      style={[
                        styles.dragHandle,
                        Platform.OS === 'web'
                          ? ({ cursor: 'grab', touchAction: 'none', userSelect: 'none' } as never)
                          : null,
                      ]}
                    >
                      <GripVertical size={17} color={isDraggingThis ? theme.primary : theme.textMuted} />
                    </View>
                  ) : null}

                  <Pressable onPress={() => router.push(`/duas/${dua.id}`)} style={styles.itemBody}>
                    <View style={[styles.typeBadge, { backgroundColor: theme.surfaceSubtle }]}>
                      {renderTypeBadgeIcon(dua.contentType, theme.primary)}
                    </View>
                    <View style={styles.textCol}>
                      <Text
                        numberOfLines={1}
                        style={[styles.itemTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                      >
                        {dua.titleBn}
                      </Text>
                      {fav.isPinnedToHome ? (
                        <Text
                          numberOfLines={1}
                          style={[styles.pinNote, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliMedium }]}
                        >
                          হোম স্ক্রিনে পিন করা
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>

                  <View style={styles.itemActions}>
                    {asset ? (
                      <Pressable
                        onPress={() => void playDua(dua, asset, dl)}
                        style={styles.smallBtn}
                        accessibilityLabel={playing ? 'অডিও থামান' : 'অডিও শুনুন'}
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
                      accessibilityLabel={fav.isPinnedToHome ? 'হোম থেকে আনপিন করুন' : 'হোমে পিন করুন'}
                    >
                      <Pin
                        size={16}
                        color={fav.isPinnedToHome ? theme.primary : theme.textMuted}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => void toggleFavorite(dua.id)}
                      style={styles.smallBtn}
                      accessibilityLabel="প্রিয় থেকে সরান"
                    >
                      <Bookmark size={16} color={theme.primary} fill={theme.primary} />
                    </Pressable>
                  </View>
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
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  searchBox: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  clearBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  dragHint: { fontSize: 12, lineHeight: 17, marginTop: -4 },
  listPanel: { borderWidth: 1, borderRadius: RADII.lg, overflow: 'hidden' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingLeft: SPACING.xs + 2,
    paddingRight: SPACING.xs,
    gap: SPACING.xs,
    minHeight: 62,
  },
  dragHandle: {
    width: 32,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingVertical: 4,
    paddingLeft: 4,
  },
  typeBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 15, lineHeight: 22 },
  pinNote: { fontSize: 11, lineHeight: 16 },
  itemActions: { flexDirection: 'row', alignItems: 'center' },
  smallBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
});

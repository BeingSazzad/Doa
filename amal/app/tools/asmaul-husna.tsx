import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronDown, ChevronUp, Heart, Pause, Play, Search } from 'lucide-react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { ASMAUL_HUSNA_99, ASMAUL_HUSNA_SCHOLARLY_NOTE_BN, type AsmaulHusnaItem } from '../../src/content';
import { audioController } from '../../src/services/AudioService';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING, WEB_NO_OUTLINE } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

const STORAGE_KEY = 'amal_asmaul_husna_favs_v1';
const ASMA_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/soachishti/Asma-ul-Husna@master/audio';

export default function AsmaulHusnaScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'saved'>('all');
  const [expandedNum, setExpandedNum] = useState<number | null>(1);
  const [savedNumbers, setSavedNumbers] = useState<number[]>([]);
  const [playingNum, setPlayingNum] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioController.getActiveAssetId()?.startsWith('asma-')) {
        void audioController.stopAndRelease();
      }
    };
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        let raw: string | null = null;
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined' && window.localStorage) {
            raw = window.localStorage.getItem(STORAGE_KEY);
          }
        } else {
          const { File, Paths } = await import('expo-file-system');
          const file = new File(Paths.document, `${STORAGE_KEY}.json`);
          if (file.exists) {
            raw = await file.text();
          }
        }
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSavedNumbers(parsed.filter((n): n is number => typeof n === 'number'));
          }
        }
      } catch {
        // Ignore persistence read errors
      }
    })();
  }, []);

  const persistSaved = async (next: number[]) => {
    const serialized = JSON.stringify(next);
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        }
      } else {
        const { File, Paths } = await import('expo-file-system');
        const file = new File(Paths.document, `${STORAGE_KEY}.json`);
        if (!file.exists) {
          file.create({ intermediates: true });
        }
        file.write(serialized);
      }
    } catch {
      // Ignore persistence write errors
    }
  };

  const toggleSaved = (num: number) => {
    setSavedNumbers((prev) => {
      const next = prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num];
      void persistSaved(next);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASMAUL_HUSNA_99.filter((item) => {
      if (filterMode === 'saved' && !savedNumbers.includes(item.number)) {
        return false;
      }
      if (!q) return true;
      return (
        item.arabic.includes(query.trim()) ||
        item.pronunciationBn.toLowerCase().includes(q) ||
        item.meaningBn.toLowerCase().includes(q) ||
        toBengaliDigits(item.number).includes(q) ||
        String(item.number) === q
      );
    });
  }, [filterMode, query, savedNumbers]);

  const handlePlayName = useCallback(
    async (entry: AsmaulHusnaItem) => {
      setAudioError(null);
      if (playingNum === entry.number) {
        await audioController.stopAndRelease();
        setPlayingNum(null);
        return;
      }
      setPlayingNum(entry.number);
      await audioController.playStandaloneUri(
        `asma-${entry.number}`,
        `${ASMA_AUDIO_BASE}/${entry.number}.mp3`,
        entry.pronunciationBn,
        'আসমাউল হুসনা অডিও',
        {
          onStatusUpdate: (status) => {
            if (status.didJustFinish) {
              setPlayingNum(null);
            }
          },
          onError: (msg) => {
            setPlayingNum(null);
            setAudioError(msg);
          },
        }
      );
    },
    [playingNum]
  );

  const listHeader = (
    <View style={styles.headerGroup}>
      <View style={styles.padded}>
        <EditorialBanner
          image={require('../../assets/images/banner-quran-lantern.jpg')}
          eyebrow="আল্লাহর সুন্দর নামসমূহ"
          title="আসমাউল হুসনা (৯৯ নাম)"
          subtitle="মূল আরবি, উচ্চারণ, অডিও ও নামের অর্থ অনুযায়ী দোয়া"
        />
      </View>

      <View style={styles.padded}>
        <View style={[styles.searchBox, { backgroundColor: theme.surfaceSubtle }]}>
          <Search size={18} color={theme.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="নাম, অর্থ বা সংখ্যা (যেমন: রহমান, দয়ালু)..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.searchInput,
              WEB_NO_OUTLINE,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          />
        </View>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'all' as const, label: `সব নাম (${toBengaliDigits(ASMAUL_HUSNA_99.length)})` },
          { key: 'saved' as const, label: `মুখস্থ / প্রিয় (${toBengaliDigits(savedNumbers.length)})` },
        ].map((tab) => {
          const active = filterMode === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilterMode(tab.key)}
              accessibilityRole="button"
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.filterText,
                  {
                    color: active ? theme.primaryForeground : theme.textPrimary,
                    fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {audioError ? (
        <View style={styles.padded}>
          <NoticeBanner variant="warning" message={audioError} />
        </View>
      ) : null}

      <View style={styles.padded}>
        <NoticeBanner variant="info" message={ASMAUL_HUSNA_SCHOLARLY_NOTE_BN} />
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="আসমাউল হুসনা" subtitle="আল্লাহর সুন্দর নাম ও অর্থ অনুযায়ী দোয়া" />
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.number)}
        ListHeaderComponent={listHeader}
        initialNumToRender={16}
        maxToRenderPerBatch={14}
        windowSize={7}
        removeClippedSubviews={Platform.OS !== 'web'}
        contentContainerStyle={styles.scroll}
        ListEmptyComponent={
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.emptyBox}>
              <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                কোনো নাম পাওয়া যায়নি।
              </Text>
            </View>
          </View>
        }
        renderItem={({ item: entry, index: idx }) => {
          const isExpanded = expandedNum === entry.number;
          const isSaved = savedNumbers.includes(entry.number);
          const isPlayingThis = playingNum === entry.number;
          const isFirst = idx === 0;
          const isLast = idx === filtered.length - 1;

          return (
            <View
              style={[
                styles.cardRowWrapper,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderTopWidth: isFirst ? 1 : 0,
                  borderBottomWidth: 1,
                  borderTopLeftRadius: isFirst ? RADII.md : 0,
                  borderTopRightRadius: isFirst ? RADII.md : 0,
                  borderBottomLeftRadius: isLast ? RADII.md : 0,
                  borderBottomRightRadius: isLast ? RADII.md : 0,
                },
              ]}
            >
              <View style={styles.itemHeaderRow}>
                <Pressable
                  onPress={() => setExpandedNum(isExpanded ? null : entry.number)}
                  accessibilityRole="button"
                  style={styles.itemMainPress}
                >
                  <View style={[styles.numBadge, { backgroundColor: theme.surfaceSubtle }]}>
                    <Text style={[styles.numText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {toBengaliDigits(entry.number)}
                    </Text>
                  </View>
                  <View style={styles.nameCol}>
                    <Text style={[styles.pronText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {entry.pronunciationBn}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.meaningText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
                    >
                      {entry.meaningBn}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.arabicName,
                      { color: theme.primary, fontFamily: FONT_FAMILIES.arabicBold },
                    ]}
                  >
                    {entry.arabic}
                  </Text>
                  {isExpanded ? (
                    <ChevronUp size={17} color={theme.textMuted} />
                  ) : (
                    <ChevronDown size={17} color={theme.textMuted} />
                  )}
                </Pressable>

                <Pressable
                  onPress={() => void handlePlayName(entry)}
                  accessibilityRole="button"
                  accessibilityLabel={isPlayingThis ? `${entry.pronunciationBn} অডিও থামান` : `${entry.pronunciationBn} অডিও শুনুন`}
                  style={styles.audioHit}
                >
                  {isPlayingThis ? (
                    <Pause size={16} color={theme.primary} />
                  ) : (
                    <Play size={16} color={theme.primary} />
                  )}
                </Pressable>

                <Pressable
                  onPress={() => toggleSaved(entry.number)}
                  accessibilityRole="button"
                  accessibilityLabel={isSaved ? 'মুখস্থ তালিকা থেকে সরান' : 'মুখস্থ তালিকায় রাখুন'}
                  style={styles.heartHit}
                >
                  <Heart
                    size={17}
                    color={isSaved ? theme.primary : theme.textMuted}
                    fill={isSaved ? theme.primary : 'none'}
                  />
                </Pressable>
              </View>

              {isExpanded ? (
                <View style={[styles.expandedBody, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
                  <Text style={[styles.detailLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    সহজ ব্যাখ্যা
                  </Text>
                  <Text style={[styles.detailText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {entry.explanationBn}
                  </Text>
                  <Text style={[styles.detailLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    নামের অর্থ অনুযায়ী দোয়ার উদাহরণ
                  </Text>
                  <Text style={[styles.detailText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                    {entry.reflectionDuaBn}
                  </Text>
                  <Text style={[styles.sourceRef, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    সূত্র: {entry.sourceRef}
                  </Text>
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: SPACING.md, paddingBottom: SPACING.xxxl },
  headerGroup: { gap: SPACING.md, marginBottom: SPACING.md },
  padded: { paddingHorizontal: SPACING.lg },
  searchBox: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  filterRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  filterChip: {
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterText: { fontSize: 13, lineHeight: 18 },
  listPanel: {
    marginHorizontal: SPACING.lg,
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  cardRowWrapper: {
    marginHorizontal: SPACING.lg,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  emptyBox: { padding: SPACING.xl, alignItems: 'center' },
  emptyText: { fontSize: 14, lineHeight: 20 },
  itemBlock: {},
  itemHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
    minHeight: 62,
  },
  itemMainPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingVertical: SPACING.sm + 2,
  },
  numBadge: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontSize: 12, lineHeight: 16 },
  nameCol: { flex: 1, gap: 1 },
  pronText: { fontSize: 15, lineHeight: 22 },
  meaningText: { fontSize: 12, lineHeight: 18 },
  arabicName: {
    fontSize: 18,
    lineHeight: 30,
    writingDirection: 'rtl',
    textAlign: 'right',
    paddingLeft: 4,
  },
  audioHit: {
    width: 38,
    height: MIN_TOUCH_TARGET - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartHit: {
    width: 38,
    height: MIN_TOUCH_TARGET - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedBody: {
    borderTopWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 6,
  },
  detailLabel: { fontSize: 12, lineHeight: 18, marginTop: 2 },
  detailText: { fontSize: 14, lineHeight: 22 },
  sourceRef: { fontSize: 12, lineHeight: 18, marginTop: 2 },
});

import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import {
  BellPlus,
  Bookmark,
  Check,
  Copy,
  Flag,
  MoreVertical,
  Pause,
  Play,
  PlusCircle,
  Share2,
} from 'lucide-react-native';
import { ArabicVerseBlock } from '../../src/components/ArabicVerseBlock';
import { DuaListItem } from '../../src/components/DuaListItem';
import { EmptyState } from '../../src/components/EmptyState';
import { EvidencePanel } from '../../src/components/EvidencePanel';
import { FadeSlideIn, PressableScale } from '../../src/components/motion';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { DURATION } from '../../src/theme/motion';
import {
  getAudioAssetForDua,
  getDuaById,
  getEvidencesForIds,
  getRelatedDuas,
} from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { useAudioStore } from '../../src/stores/useAudioStore';
import type { IslamicContentType } from '../../src/types/domain';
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

type DetailTab = 'main' | 'virtues' | 'sources';

export default function DuaDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const [copiedNotice, setCopiedNotice] = useState(false);
  const [tabState, setTabState] = useState<{ duaId?: string; tab: DetailTab }>({
    duaId: id,
    tab: 'main',
  });
  const activeTab: DetailTab = tabState.duaId === id ? tabState.tab : 'main';
  const setActiveTab = (tab: DetailTab) => setTabState({ duaId: id, tab });
  const [menuOpen, setMenuOpen] = useState(false);

  if (!snapshot) return null;
  const dua = getDuaById(snapshot, id, contentMode);

  if (!dua) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="দোয়া পাওয়া যায়নি" />
        <View style={styles.padded}>
          <EmptyState
            title="দোয়াটি পাওয়া যায়নি বা অনুমোদিত নয়"
            description="বর্তমান যাচাইকরণ নীতিমালায় এই এন্ট্রিটি প্রদর্শনযোগ্য নয়।"
            actionLabel="হোমে ফিরে যান"
            onAction={() => router.replace('/(tabs)')}
          />
        </View>
      </View>
    );
  }

  const evidences = getEvidencesForIds(snapshot, dua.evidenceIds);
  const primaryCategory = snapshot.categories.find((c) => dua.categoryIds.includes(c.id)) ?? null;
  const primaryEv = evidences[0];
  const audioAsset = getAudioAssetForDua(snapshot, dua);
  const downloaded = snapshot.audioDownloads.find((d) => d.audioId === audioAsset?.id);
  const favoriteRecord = snapshot.favorites.find((f) => f.duaId === dua.id);
  const isFav = Boolean(favoriteRecord);
  const isThisPlaying = currentDuaId === dua.id && isPlaying;
  const contentType: IslamicContentType = dua.contentType ?? 'dua';
  const isRecitation = Boolean(dua.arabicText && dua.arabicText.trim().length > 0);

  const shortSourceStr = primaryEv
    ? primaryEv.sourceType === 'quran'
      ? `${primaryEv.sourceName} — ${primaryEv.surahName ?? ''} (${toBengaliDigits(primaryEv.surahNumber ?? '')}:${toBengaliDigits(primaryEv.ayahNumber ?? '')})`
      : `${primaryEv.sourceName}${primaryEv.hadithNumber ? `, হাদীস: ${toBengaliDigits(primaryEv.hadithNumber)}` : ''}`
    : '';

  const relatedDuas = getRelatedDuas(snapshot, dua, contentMode, 4);

  const hasEstablishedSchedule = Boolean(dua.prescribedTimingBn || dua.prescribedCount);
  const hasVirtuesOrGuide = Boolean(
    hasEstablishedSchedule || dua.virtuesBn || dua.howToBn || dua.conditionsBn || dua.contextBn
  );

  const handleCopy = async () => {
    const parts = [
      dua.titleBn,
      isRecitation ? dua.arabicText : '',
      isRecitation && dua.pronunciationBn ? `উচ্চারণ: ${dua.pronunciationBn}` : '',
      `ব্যাখ্যা/অর্থ: ${dua.meaningBn}`,
      dua.howToBn ? `কীভাবে করবেন:\n${dua.howToBn}` : '',
    ].filter(Boolean);
    await Clipboard.setStringAsync(parts.join('\n\n'));
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handleShare = async () => {
    const refUrl = evidences[0]?.sourceUrl ?? '';
    const parts = [
      dua.titleBn,
      isRecitation ? dua.arabicText : '',
      dua.meaningBn,
      dua.virtuesBn ? `ফজিলত: ${dua.virtuesBn}` : '',
      refUrl ? `উৎস: ${refUrl}` : '',
    ].filter(Boolean);
    await Share.share({ message: parts.join('\n\n') });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title={isRecitation ? 'দোয়ার বিস্তারিত' : 'আমলের বিস্তারিত'}
        rightAction={
          <View style={styles.headerActionsRow}>
            <Pressable
              onPress={() => void toggleFavorite(dua.id)}
              style={styles.headerIconBtn}
              accessibilityLabel={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয়তে রাখুন'}
            >
              <Bookmark
                size={20}
                color={theme.primary}
                fill={isFav ? theme.primary : 'none'}
              />
            </Pressable>
            <Pressable
              onPress={() => setMenuOpen(true)}
              style={styles.headerIconBtn}
              accessibilityLabel="আরও অপশন"
            >
              <MoreVertical size={20} color={theme.textPrimary} />
            </Pressable>
          </View>
        }
      />

      {/* Top Underline Tab Strip: Main / Virtues & Rules / Sources & Resources */}
      <View style={[styles.tabBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        {(
          [
            { key: 'main', label: isRecitation ? 'মূল দোয়া' : 'মূল আমল' },
            { key: 'virtues', label: 'ফজিলত ও নিয়ম' },
            { key: 'sources', label: 'দলীল ও সূত্র' },
          ] as { key: DetailTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tabBtn,
                { borderBottomColor: active ? theme.primary : 'transparent' },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.tabText,
                  {
                    color: active ? theme.primary : theme.textSecondary,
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

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Category Tag + Short Title (always anchors context at top) */}
        <View style={styles.titleBlock}>
          <View style={[styles.categoryChip, { backgroundColor: theme.surfaceSubtle }]}>
            <Text style={[styles.categoryChipText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              {primaryCategory ? `${primaryCategory.nameBn} • ` : ''}
              {CONTENT_TYPE_LABELS[contentType]}
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            {dua.titleBn}
          </Text>
        </View>

        {activeTab === 'main' ? (
          <FadeSlideIn duration={DURATION.quick} style={styles.tabContent}>
            {isRecitation ? (
              <>
                <ArabicVerseBlock arabicText={dua.arabicText} />

                {audioAsset ? (
                  <PressableScale
                    onPress={() => void playDua(dua, audioAsset, downloaded)}
                    style={[styles.audioBtn, { backgroundColor: theme.primary }]}
                    accessibilityRole="button"
                  >
                    {isThisPlaying ? (
                      <Pause size={17} color={theme.primaryForeground} />
                    ) : (
                      <Play size={17} color={theme.primaryForeground} />
                    )}
                    <Text numberOfLines={1} style={[styles.audioBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                      {isThisPlaying ? 'তেলাওয়াত থামান' : 'তেলাওয়াত শুনুন'}
                    </Text>
                  </PressableScale>
                ) : null}

                {dua.pronunciationBn ? (
                  <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      বাংলা উচ্চারণ
                    </Text>
                    <Text style={[styles.pronunciationText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                      {dua.pronunciationBn}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                  <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    বাংলা অর্থ
                  </Text>
                  <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {dua.meaningBn}
                  </Text>
                </View>

                {dua.howToBn ? (
                  <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      কীভাবে করবেন?
                    </Text>
                    <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {dua.howToBn}
                    </Text>
                  </View>
                ) : null}
              </>
            ) : (
              <>
                <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                  <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    সংক্ষিপ্ত বিবরণ
                  </Text>
                  <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {dua.meaningBn}
                  </Text>
                </View>

                {dua.howToBn ? (
                  <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      কীভাবে করবেন?
                    </Text>
                    <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {dua.howToBn}
                    </Text>
                  </View>
                ) : null}
              </>
            )}

            {/* Quick Action Strip (clean borderless icon+label row matching design system) */}
            <View style={[styles.actionsRow, { borderColor: theme.border }]}>
              <Pressable
                onPress={() => void toggleFavorite(dua.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
              >
                <Bookmark size={18} color={theme.primary} fill={isFav ? theme.primary : 'none'} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.actionBtnText,
                    {
                      color: isFav ? theme.primary : theme.textPrimary,
                      fontFamily: isFav ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {isFav ? 'সংরক্ষিত' : 'সংরক্ষণ'}
                </Text>
              </Pressable>

              {isRecitation ? (
                <Pressable
                  onPress={() => void handleCopy()}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
                >
                  {copiedNotice ? (
                    <Check size={18} color={theme.success} />
                  ) : (
                    <Copy size={18} color={theme.primary} />
                  )}
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.actionBtnText,
                      {
                        color: copiedNotice ? theme.success : theme.textPrimary,
                        fontFamily: FONT_FAMILIES.bengaliMedium,
                      },
                    ]}
                  >
                    {copiedNotice ? 'কপি হয়েছে' : 'কপি'}
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => router.push({ pathname: '/amal/edit', params: { duaId: dua.id } })}
                accessibilityRole="button"
                style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
              >
                <PlusCircle size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.actionBtnText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}
                >
                  আমলে যোগ
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void handleShare()}
                accessibilityRole="button"
                style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
              >
                <Share2 size={18} color={theme.primary} />
                <Text
                  numberOfLines={1}
                  style={[styles.actionBtnText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}
                >
                  শেয়ার
                </Text>
              </Pressable>
            </View>

            {relatedDuas.length > 0 ? (
              <View style={styles.relatedWrap}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  সংশ্লিষ্ট দোয়া ও আমল
                </Text>
                <View style={[styles.relatedPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  {relatedDuas.map((rDua, idx) => (
                    <DuaListItem
                      key={rDua.id}
                      dua={rDua}
                      onPress={() => router.push(`/duas/${rDua.id}`)}
                      showDivider={idx < relatedDuas.length - 1}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </FadeSlideIn>
        ) : null}

        {activeTab === 'virtues' ? (
          <FadeSlideIn duration={DURATION.quick} style={styles.tabContent}>
            {hasEstablishedSchedule ? (
              <View style={[styles.scheduleRow, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {isRecitation ? 'কখন ও কতবার পড়বেন?' : 'কখন করবেন?'}
                </Text>
                {dua.prescribedTimingBn ? (
                  <Text style={[styles.metaText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                    সময়: {dua.prescribedTimingBn}
                  </Text>
                ) : null}
                {dua.prescribedCount ? (
                  <Text style={[styles.metaText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                    সংখ্যা: {toBengaliDigits(dua.prescribedCount)} বার
                    {dua.prescribedCountNoteBn ? ` — ${dua.prescribedCountNoteBn}` : ''}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {dua.virtuesBn ? (
              <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  প্রমাণিত ফজিলত
                </Text>
                <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.virtuesBn}
                </Text>
              </View>
            ) : null}

            {dua.howToBn ? (
              <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  কীভাবে করবেন?
                </Text>
                <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.howToBn}
                </Text>
              </View>
            ) : null}

            {dua.conditionsBn ? (
              <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  শর্ত ও আদব
                </Text>
                <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.conditionsBn}
                </Text>
              </View>
            ) : null}

            {dua.contextBn ? (
              <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  প্রেক্ষাপট ও শানে নুযূল
                </Text>
                <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.contextBn}
                </Text>
              </View>
            ) : null}

            {!hasVirtuesOrGuide ? (
              <EmptyState
                title="নির্ধারিত বাড়তি শর্ত নেই"
                description="এই দোয়াটি সাধারণভাবে ইখলাস ও মনোযোগের সাথে যেকোনো প্রয়োজনীয় সময়ে পড়া যায়।"
              />
            ) : null}
          </FadeSlideIn>
        ) : null}

        {activeTab === 'sources' ? (
          <FadeSlideIn duration={DURATION.quick} style={styles.tabContent}>
            {shortSourceStr ? (
              <View style={[styles.scheduleRow, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  মূল সূত্র ও রেফারেন্স
                </Text>
                <Text style={[styles.metaText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                  {shortSourceStr}
                </Text>
              </View>
            ) : null}

            <EvidencePanel evidences={evidences} />

            {dua.scholarlyNoteBn ? (
              <View style={[styles.sectionBlock, { borderBottomColor: theme.border }]}>
                <Text style={[styles.sectionLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  ফিকহি নোট ও সতর্কতা
                </Text>
                <Text style={[styles.bodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.scholarlyNoteBn}
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/report',
                  params: { entityType: 'dua', entityId: dua.id, title: dua.titleBn },
                })
              }
              style={[styles.reportBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
            >
              <Flag size={15} color={theme.error} />
              <Text numberOfLines={1} style={[styles.reportBtnText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                ভুল তথ্য রিপোর্ট
              </Text>
            </Pressable>
          </FadeSlideIn>
        ) : null}
      </ScrollView>

      {/* Overflow Menu Modal for secondary actions */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                router.push({ pathname: '/amal/edit', params: { duaId: dua.id } });
              }}
              style={[styles.sheetItem, { borderBottomColor: theme.border }]}
            >
              <PlusCircle size={18} color={theme.primary} />
              <Text style={[styles.sheetItemText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                দৈনিক আমলে যোগ করুন
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                router.push({ pathname: '/reminders/configure', params: { kind: 'amal', duaId: dua.id } });
              }}
              style={[styles.sheetItem, { borderBottomColor: theme.border }]}
            >
              <BellPlus size={18} color={theme.primary} />
              <Text style={[styles.sheetItemText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                রিমাইন্ডার সেট করুন
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                router.push({
                  pathname: '/report',
                  params: { entityType: 'dua', entityId: dua.id, title: dua.titleBn },
                });
              }}
              style={styles.sheetItemLast}
            >
              <Flag size={18} color={theme.error} />
              <Text style={[styles.sheetItemText, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                ভুল তথ্য রিপোর্ট করুন
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  headerActionsRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  headerIconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabText: { fontSize: 13, lineHeight: 19 },
  tabContent: { gap: SPACING.lg },
  scroll: { padding: SPACING.lg, gap: SPACING.md + 2, paddingBottom: 40 },
  titleBlock: { gap: SPACING.xs, alignItems: 'flex-start' },
  categoryChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
  },
  categoryChipText: { fontSize: 12, lineHeight: 18 },
  title: { fontSize: 21, lineHeight: 30 },
  audioBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.lg,
  },
  audioBtnText: { fontSize: 15, lineHeight: 22 },
  sectionBlock: {
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    gap: 6,
  },
  sectionLabel: { fontSize: 13, lineHeight: 19 },
  pronunciationText: { fontSize: 16.5, lineHeight: 27 },
  bodyText: { fontSize: 15, lineHeight: 25 },
  metaText: { fontSize: 14, lineHeight: 22 },
  scheduleRow: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: SPACING.sm + 2,
    marginTop: SPACING.xs,
  },
  actionBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  actionBtnText: { fontSize: 12, lineHeight: 18 },
  reportBtn: {
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
  },
  reportBtnText: { fontSize: 13, lineHeight: 19 },
  relatedWrap: { gap: 8, marginTop: 4 },
  relatedPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 37, 31, 0.36)',
    justifyContent: 'flex-end',
    padding: SPACING.lg,
  },
  sheet: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  sheetItem: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  sheetItemLast: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetItemText: { fontSize: 15, lineHeight: 23 },
});

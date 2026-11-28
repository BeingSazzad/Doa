import React, { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  BellPlus,
  Bookmark,
  BookOpen,
  Clock,
  Flag,
  Layers,
  Pause,
  Play,
  PlusCircle,
  Share2,
  Sparkles,
} from 'lucide-react-native';
import { ArabicVerseBlock } from '../../src/components/ArabicVerseBlock';
import { EmptyState } from '../../src/components/EmptyState';
import { EvidencePanel } from '../../src/components/EvidencePanel';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import {
  getAudioAssetForDua,
  getDuaById,
  getEvidencesForIds,
} from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { useAudioStore } from '../../src/stores/useAudioStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

type DetailTab = 'dua' | 'meaning' | 'pronunciation' | 'evidence';

const DETAIL_TABS: Array<{ key: DetailTab; label: string }> = [
  { key: 'dua', label: 'দোয়া' },
  { key: 'meaning', label: 'অর্থ' },
  { key: 'pronunciation', label: 'উচ্চারণ' },
  { key: 'evidence', label: 'তথ্য ও সূত্র' },
];

export default function DuaDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const [copiedNotice, setCopiedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('dua');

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
  const primaryEv = evidences[0];
  const audioAsset = getAudioAssetForDua(snapshot, dua);
  const downloaded = snapshot.audioDownloads.find((d) => d.audioId === audioAsset?.id);
  const favoriteRecord = snapshot.favorites.find((f) => f.duaId === dua.id);
  const isFav = Boolean(favoriteRecord);
  const isThisPlaying = currentDuaId === dua.id && isPlaying;

  const shortSourceStr = primaryEv
    ? primaryEv.sourceType === 'quran'
      ? `${primaryEv.sourceName} — ${primaryEv.surahName ?? ''} (${toBengaliDigits(primaryEv.surahNumber ?? '')}:${toBengaliDigits(primaryEv.ayahNumber ?? '')})`
      : `${primaryEv.sourceName}${primaryEv.hadithNumber ? `, হাদীস: ${toBengaliDigits(primaryEv.hadithNumber)}` : ''}`
    : 'উৎস তথ্য দেখুন';

  const handleCopy = async () => {
    const text = `${dua.titleBn}\n\n${dua.arabicText}\n\nউচ্চারণ: ${dua.pronunciationBn}\nঅর্থ: ${dua.meaningBn}`;
    await Clipboard.setStringAsync(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handleShare = async () => {
    const refUrl = evidences[0]?.sourceUrl ?? '';
    await Share.share({
      message: `${dua.titleBn}\n\n${dua.arabicText}\n\nঅর্থ: ${dua.meaningBn}\n\nউৎস: ${refUrl}`,
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="দোয়ার বিস্তারিত"
        variant="emerald"
        rightAction={
          <View style={styles.headerActionsRow}>
            <Pressable
              onPress={() => void toggleFavorite(dua.id)}
              style={styles.headerIconBtn}
              accessibilityLabel={isFav ? 'সংরক্ষণ থেকে সরান' : 'সংরক্ষণ করুন'}
            >
              <Bookmark
                size={21}
                color="#FFFFFF"
                fill={isFav ? '#FFFFFF' : 'none'}
              />
            </Pressable>
            <Pressable
              onPress={() => void handleShare()}
              style={styles.headerIconBtn}
              accessibilityLabel="শেয়ার করুন"
            >
              <Share2 size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        }
      />

      {/* Centered Dua Title + 4-Segment Tab Bar */}
      <View style={[styles.topTitleArea, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          {dua.titleBn}
        </Text>

        <View style={styles.tabStrip}>
          {DETAIL_TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                style={[
                  styles.tabItem,
                  active && { borderBottomWidth: 2.5, borderBottomColor: theme.primary },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? theme.primary : theme.textSecondary,
                      fontFamily: active ? FONT_FAMILIES.bengaliBold : FONT_FAMILIES.bengaliMedium,
                    },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Arabic Verse Block (shown in 'dua' and 'pronunciation') */}
        {(activeTab === 'dua' || activeTab === 'pronunciation') && (
          <ArabicVerseBlock
            arabicText={dua.arabicText}
            onCopy={() => void handleCopy()}
            copied={copiedNotice}
          />
        )}

        {/* Pronunciation Card */}
        {(activeTab === 'dua' || activeTab === 'pronunciation') && (
          <View style={[styles.cardBlock, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.smallPlayIcon, { backgroundColor: theme.primary }]}>
                <Play size={11} color="#FFFFFF" fill="#FFFFFF" />
              </View>
              <Text style={[styles.cardHeaderTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                উচ্চারণ
              </Text>
            </View>
            <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {dua.pronunciationBn}
            </Text>
            {activeTab === 'pronunciation' ? (
              <Text style={[styles.disclaimer, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                দ্রষ্টব্য: বাংলা উচ্চারণ কেবল শেখার সহায়ক; সঠিক তেলাওয়াতের জন্য আরবি বর্ণ ও মাখরাজ অনুসরণ করুন।
              </Text>
            ) : null}
          </View>
        )}

        {/* Meaning Card */}
        {(activeTab === 'dua' || activeTab === 'meaning') && (
          <View style={[styles.cardBlock, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.cardHeaderRow}>
              <BookOpen size={17} color={theme.primary} />
              <Text style={[styles.cardHeaderTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                অর্থ
              </Text>
            </View>
            <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {dua.meaningBn}
            </Text>
            {activeTab === 'meaning' ? (
              <View style={styles.extraMeaningBox}>
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
                <Text style={[styles.subFieldTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  প্রেক্ষাপট ও উদ্দেশ্য
                </Text>
                <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {dua.contextBn}
                </Text>
                {dua.virtuesBn ? (
                  <>
                    <Text style={[styles.subFieldTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold, marginTop: 8 }]}>
                      প্রমাণিত ফজিলত
                    </Text>
                    <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {dua.virtuesBn}
                    </Text>
                  </>
                ) : null}
              </View>
            ) : null}
          </View>
        )}

        {/* Source Mint Card (in 'dua' overview) */}
        {activeTab === 'dua' && (
          <Pressable
            onPress={() => setActiveTab('evidence')}
            style={[
              styles.mintCard,
              {
                backgroundColor: theme.mode === 'dark' ? '#162C23' : '#ECF6F0',
                borderColor: theme.mode === 'dark' ? '#244537' : '#D0E6D9',
              },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Layers size={17} color={theme.primary} />
              <Text style={[styles.cardHeaderTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                সূত্র
              </Text>
            </View>
            <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              {shortSourceStr}
            </Text>
            <Text style={[styles.sourceStatusNote, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              মূল আরবি লিংক ও হাদীসের মান দেখতে “তথ্য ও সূত্র” ট্যাবে চাপুন • ডেমো ডেটাসেট (আলেম পর্যালোচনা মুলতবি)
            </Text>
          </Pressable>
        )}

        {/* When to recite Warm Cream Callout Card */}
        {(activeTab === 'dua' || activeTab === 'evidence') && (
          <View
            style={[
              styles.creamCard,
              {
                backgroundColor: theme.mode === 'dark' ? '#2A2416' : '#FDF7E9',
                borderColor: theme.mode === 'dark' ? '#473D24' : '#F0E1BF',
              },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Clock size={17} color="#8E6216" />
              <Text style={[styles.cardHeaderTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                কখন ও কতবার পড়বেন?
              </Text>
            </View>
            <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
              {dua.prescribedTimingBn ? `${dua.prescribedTimingBn} — ` : ''}
              {dua.contextBn}
            </Text>
            {dua.prescribedCount ? (
              <Text style={[styles.countChip, { color: '#8E6216', fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                প্রমাণিত সংখ্যা: {toBengaliDigits(dua.prescribedCount)} বার
                {dua.prescribedCountNoteBn ? ` (${dua.prescribedCountNoteBn})` : ''}
              </Text>
            ) : null}
          </View>
        )}

        {/* Full Evidence Panel + Details in 'evidence' tab */}
        {activeTab === 'evidence' && (
          <>
            {dua.conditionsBn || dua.scholarlyNoteBn ? (
              <View style={[styles.cardBlock, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                {dua.conditionsBn ? (
                  <>
                    <Text style={[styles.subFieldTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                      প্রাসঙ্গিক শর্ত ও আদব
                    </Text>
                    <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {dua.conditionsBn}
                    </Text>
                  </>
                ) : null}
                {dua.scholarlyNoteBn ? (
                  <>
                    <Text style={[styles.subFieldTitle, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold, marginTop: 8 }]}>
                      ফিকহি ও বিশেষজ্ঞ নোট
                    </Text>
                    <Text style={[styles.cardBodyText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                      {dua.scholarlyNoteBn}
                    </Text>
                  </>
                ) : null}
              </View>
            ) : null}

            <EvidencePanel evidences={evidences} />

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/report',
                  params: { entityType: 'dua', entityId: dua.id, title: dua.titleBn },
                })
              }
              style={[styles.reportBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
            >
              <Flag size={16} color={theme.error} />
              <Text style={[styles.reportText, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                ভুল তথ্য বা অনুবাদ রিপোর্ট করুন
              </Text>
            </Pressable>
          </>
        )}

        {/* Primary Emerald Audio Button ("দোয়া শুনুন") */}
        {audioAsset ? (
          <Pressable
            onPress={() => void playDua(dua, audioAsset, downloaded)}
            style={({ pressed }) => [
              styles.audioBtn,
              { backgroundColor: '#0E533A', opacity: pressed ? 0.9 : 1 },
            ]}
            accessibilityRole="button"
          >
            <View style={styles.audioCircle}>
              {isThisPlaying ? (
                <Pause size={15} color="#0E533A" fill="#0E533A" />
              ) : (
                <Play size={15} color="#0E533A" fill="#0E533A" />
              )}
            </View>
            <Text style={[styles.audioBtnText, { fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {isThisPlaying ? 'তেলাওয়াত বিরতি দিন' : 'দোয়া শুনুন'}
            </Text>
          </Pressable>
        ) : (
          <NoticeBanner
            variant="info"
            message="এই দোয়ার যাচাইকৃত অডিও রেকর্ডিং এখনো যুক্ত হয়নি। সঠিক উচ্চারণের জন্য মূল আরবি অনুসরণ করুন।"
          />
        )}

        {/* Bottom 3 Action Pills matching Reference Screen 3 */}
        <View style={styles.bottomActionsRow}>
          <Pressable
            onPress={() => void toggleFavorite(dua.id)}
            style={[
              styles.bottomActionBtn,
              {
                backgroundColor: isFav ? theme.surfaceSubtle : theme.surface,
                borderColor: isFav ? theme.primary : theme.border,
              },
            ]}
          >
            <Bookmark size={16} color={theme.primary} fill={isFav ? theme.primary : 'none'} />
            <Text style={[styles.bottomActionText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              {isFav ? 'সংরক্ষিত' : 'সংরক্ষণ'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => void handleShare()}
            style={[styles.bottomActionBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Share2 size={16} color={theme.primary} />
            <Text style={[styles.bottomActionText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              শেয়ার
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/amal/edit',
                params: { duaId: dua.id },
              })
            }
            style={[styles.bottomActionBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <PlusCircle size={16} color={theme.primary} />
            <Text style={[styles.bottomActionText, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              আমলে যোগ
            </Text>
          </Pressable>
        </View>

        {/* Secondary Helpful Shortcuts */}
        <View style={styles.secondaryRow}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/reminders/configure',
                params: { kind: 'amal', duaId: dua.id },
              })
            }
            style={[styles.smallPillBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <BellPlus size={14} color={theme.primary} />
            <Text style={[styles.smallPillText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
              রিমাইন্ডার সেট করুন
            </Text>
          </Pressable>
          {(dua.prescribedCount || dua.isDailyAmal) ? (
            <Pressable
              onPress={() => router.push('/tasbih')}
              style={[styles.smallPillBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Sparkles size={14} color={theme.primary} />
              <Text style={[styles.smallPillText, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                তাসবিহ কাউন্টার
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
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
  topTitleArea: {
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    gap: SPACING.sm,
  },
  title: {
    fontSize: 19,
    lineHeight: 29,
    textAlign: 'center',
  },
  tabStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 13,
    lineHeight: 20,
  },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 38 },
  cardBlock: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: 8,
    shadowColor: '#0E241C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  mintCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: 6,
  },
  creamCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smallPlayIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderTitle: {
    fontSize: 14,
    lineHeight: 22,
  },
  cardBodyText: {
    fontSize: 14,
    lineHeight: 24,
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },
  sourceStatusNote: {
    fontSize: 11,
    lineHeight: 18,
  },
  countChip: {
    fontSize: 12,
    lineHeight: 19,
    marginTop: 2,
  },
  extraMeaningBox: {
    gap: 6,
  },
  divider: { height: 1, marginVertical: 6 },
  subFieldTitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  audioBtn: {
    minHeight: 52,
    borderRadius: RADII.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: SPACING.lg,
    shadowColor: '#073122',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 2,
  },
  audioCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBtnText: { color: '#FFFFFF', fontSize: 15, lineHeight: 23 },
  bottomActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  bottomActionBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  bottomActionText: {
    fontSize: 13,
    lineHeight: 20,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  smallPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  smallPillText: {
    fontSize: 12,
    lineHeight: 18,
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: 12,
  },
  reportText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

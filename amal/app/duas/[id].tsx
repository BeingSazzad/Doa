import React, { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  BellPlus,
  BookmarkCheck,
  Check,
  Copy,
  Flag,
  Heart,
  Pause,
  Pin,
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

export default function DuaDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const togglePinToHome = useAppStore((s) => s.togglePinToHome);
  const { currentDuaId, isPlaying, playDua } = useAudioStore();

  const [copiedNotice, setCopiedNotice] = useState(false);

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
  const audioAsset = getAudioAssetForDua(snapshot, dua);
  const downloaded = snapshot.audioDownloads.find((d) => d.audioId === audioAsset?.id);
  const favoriteRecord = snapshot.favorites.find((f) => f.duaId === dua.id);
  const isFav = Boolean(favoriteRecord);
  const isPinned = Boolean(favoriteRecord?.isPinnedToHome);
  const isThisPlaying = currentDuaId === dua.id && isPlaying;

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
        rightAction={
          <Pressable
            onPress={() => void toggleFavorite(dua.id)}
            style={styles.headerIconBtn}
            accessibilityLabel={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয়তে রাখুন'}
          >
            <Heart
              size={22}
              color={isFav ? theme.primary : theme.textPrimary}
              fill={isFav ? theme.primary : 'none'}
            />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          {dua.titleBn}
        </Text>

        {/* Arabic Block */}
        <ArabicVerseBlock arabicText={dua.arabicText} />

        {/* Audio Bar */}
        {audioAsset ? (
          <Pressable
            onPress={() => void playDua(dua, audioAsset, downloaded)}
            style={[styles.audioBtn, { backgroundColor: theme.primary }]}
            accessibilityRole="button"
          >
            {isThisPlaying ? (
              <Pause size={18} color={theme.primaryForeground} />
            ) : (
              <Play size={18} color={theme.primaryForeground} />
            )}
            <Text style={[styles.audioBtnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              {isThisPlaying ? 'তেলাওয়াত বিরতি দিন' : `আরবি তেলাওয়াত শুনুন (${audioAsset.reciterNameBn})`}
            </Text>
          </Pressable>
        ) : (
          <NoticeBanner
            variant="info"
            message="এই দোয়ার যাচাইকৃত অডিও রেকর্ডিং এখনো যুক্ত হয়নি। সঠিক উচ্চারণের জন্য মূল আরবি অনুসরণ করুন।"
          />
        )}

        {/* Pronunciation + Learning-aid disclaimer */}
        <View style={[styles.block, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.blockLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            বাংলা উচ্চারণ (সহায়ক)
          </Text>
          <Text style={[styles.blockBody, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {dua.pronunciationBn}
          </Text>
          <Text style={[styles.disclaimer, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            দ্রষ্টব্য: বাংলা উচ্চারণ কেবল শেখার সহায়ক; সঠিক তেলাওয়াতের জন্য আরবি বর্ণ ও মাখরাজ অনুসরণ করুন।
          </Text>
        </View>

        {/* Meaning & Context */}
        <View style={[styles.block, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.blockLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            বাংলা অর্থ
          </Text>
          <Text style={[styles.blockBody, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {dua.meaningBn}
          </Text>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text style={[styles.blockLabel, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            প্রেক্ষাপট ও উদ্দেশ্য
          </Text>
          <Text style={[styles.blockBody, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {dua.contextBn}
          </Text>
        </View>

        {/* Timing, Repetition, Conditions, Virtues */}
        <View style={[styles.block, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <InfoLine
            label="কখন পড়বেন"
            value={dua.prescribedTimingBn ?? 'নির্দিষ্ট সময় প্রমাণিত নয়।'}
          />
          <InfoLine
            label="কতবার পড়বেন"
            value={
              dua.prescribedCount
                ? `${toBengaliDigits(dua.prescribedCount)} বার${dua.prescribedCountNoteBn ? ` — ${dua.prescribedCountNoteBn}` : ''}`
                : 'নির্দিষ্ট সংখ্যা প্রমাণিত নয়।'
            }
          />
          {dua.conditionsBn ? <InfoLine label="প্রাসঙ্গিক শর্ত ও আদব" value={dua.conditionsBn} /> : null}
          {dua.virtuesBn ? <InfoLine label="প্রমাণিত ফজিলত" value={dua.virtuesBn} /> : null}
          {dua.scholarlyNoteBn ? <InfoLine label="ফিকহি / বিশেষজ্ঞ নোট" value={dua.scholarlyNoteBn} /> : null}
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.actionsWrap}>
          <ActionChip
            icon={copiedNotice ? <Check size={16} color={theme.success} /> : <Copy size={16} color={theme.primary} />}
            label={copiedNotice ? 'কপি হয়েছে' : 'কপি'}
            onPress={() => void handleCopy()}
          />
          <ActionChip
            icon={<Share2 size={16} color={theme.primary} />}
            label="শেয়ার"
            onPress={() => void handleShare()}
          />
          <ActionChip
            icon={<Pin size={16} color={isPinned ? theme.primaryForeground : theme.primary} />}
            label={isPinned ? 'হোমে পিন করা' : 'হোমে পিন করুন'}
            active={isPinned}
            onPress={() => void togglePinToHome(dua.id)}
          />
          <ActionChip
            icon={<PlusCircle size={16} color={theme.primary} />}
            label="দৈনিক আমলে যোগ"
            onPress={() =>
              router.push({
                pathname: '/amal/edit',
                params: { duaId: dua.id },
              })
            }
          />
          <ActionChip
            icon={<BellPlus size={16} color={theme.primary} />}
            label="রিমাইন্ডার সেট"
            onPress={() =>
              router.push({
                pathname: '/reminders/configure',
                params: { kind: 'amal', duaId: dua.id },
              })
            }
          />
          <ActionChip
            icon={<BookmarkCheck size={16} color={theme.primary} />}
            label="তালিকায় রাখুন"
            onPress={() => router.push('/favorites')}
          />
          {dua.prescribedCount || dua.isDailyAmal ? (
            <ActionChip
              icon={<Sparkles size={16} color={theme.primary} />}
              label="তাসবিহ কাউন্টার"
              onPress={() => router.push('/tasbih')}
            />
          ) : null}
          <ActionChip
            icon={<Flag size={16} color={theme.error} />}
            label="ভুল তথ্য রিপোর্ট"
            onPress={() =>
              router.push({
                pathname: '/report',
                params: { entityType: 'dua', entityId: dua.id, title: dua.titleBn },
              })
            }
          />
        </View>

        {/* Evidence Panel */}
        <EvidencePanel evidences={evidences} />
      </ScrollView>
    </View>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.infoLine}>
      <Text style={[styles.infoLabel, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
        {value}
      </Text>
    </View>
  );
}

function ActionChip({
  icon,
  label,
  active = false,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.actionChip,
        {
          backgroundColor: active ? theme.primary : theme.surface,
          borderColor: active ? theme.primary : theme.border,
        },
      ]}
      accessibilityRole="button"
    >
      {icon}
      <Text
        style={[
          styles.actionChipText,
          {
            color: active ? theme.primaryForeground : theme.textPrimary,
            fontFamily: FONT_FAMILIES.bengaliMedium,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  headerIconBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 36 },
  title: { fontSize: 20, lineHeight: 32 },
  audioBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.lg,
  },
  audioBtnText: { fontSize: 14, lineHeight: 22 },
  block: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  blockLabel: { fontSize: 14, lineHeight: 22 },
  blockBody: { fontSize: 15, lineHeight: 25 },
  disclaimer: { fontSize: 12, lineHeight: 19, marginTop: 2 },
  divider: { height: 1, marginVertical: 4 },
  infoLine: { gap: 2, marginBottom: 6 },
  infoLabel: { fontSize: 13, lineHeight: 20 },
  infoValue: { fontSize: 14, lineHeight: 23 },
  actionsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  actionChip: {
    minHeight: MIN_TOUCH_TARGET - 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionChipText: { fontSize: 13, lineHeight: 20 },
});

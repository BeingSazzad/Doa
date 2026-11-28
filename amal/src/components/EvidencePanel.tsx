import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ExternalLink, ShieldCheck } from 'lucide-react-native';
import type { Evidence } from '../types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toBengaliDigits } from '../utils/bengali';

const GRADE_LABELS: Record<string, string> = {
  sahih: 'সহীহ',
  hasan: 'হাসান',
  sahih_li_ghayrihi: 'সহীহ লি-গাইরিহি',
  hasan_li_ghayrihi: 'হাসান লি-গাইরিহি',
  mutawatir: 'মুতাওয়াতির',
  agreed_upon: 'মুত্তাফাকুন আলাইহি (বুখারী ও মুসলিম)',
};

const STATUS_LABELS: Record<string, string> = {
  approved: 'আলেম কর্তৃক অনুমোদিত',
  pending_scholar_review: 'উৎস যাচাইকৃত • আলেম পর্যালোচনা মুলতবি (ডেমো ডেটা)',
  translation_reviewed: 'অনুবাদ পর্যালোচিত • আলেম পর্যালোচনা মুলতবি',
  source_verified: 'প্রাথমিক উৎস যাচাইকৃত',
  draft: 'খসড়া',
};

export function EvidencePanel({ evidences }: { evidences: Evidence[] }) {
  const theme = useTheme();

  if (evidences.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <ShieldCheck size={16} color={theme.primary} />
        <Text
          style={[
            styles.heading,
            { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold },
          ]}
        >
          দলীল ও উৎস যাচাই
        </Text>
      </View>

      {evidences.map((ev) => (
        <View
          key={ev.id}
          style={[
            styles.item,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text
            style={[
              styles.sourceTitle,
              { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold },
            ]}
          >
            {ev.sourceType === 'quran'
              ? `${ev.sourceName} — ${ev.surahName ?? ''} (${toBengaliDigits(ev.surahNumber ?? '')}:${toBengaliDigits(ev.ayahNumber ?? '')})`
              : `${ev.sourceName}${ev.hadithNumber ? ` • হাদীস নং ${toBengaliDigits(ev.hadithNumber)}` : ''}`}
          </Text>

          {ev.hadithGrade ? (
            <Text
              style={[
                styles.meta,
                { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium },
              ]}
            >
              মান (দরজা): {GRADE_LABELS[ev.hadithGrade] ?? ev.hadithGrade}
              {ev.gradingAuthority ? ` — ${ev.gradingAuthority}` : ''}
            </Text>
          ) : null}

          <Text
            style={[
              styles.claim,
              { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
            ]}
          >
            {ev.supportedClaim}
          </Text>

          <Text
            style={[
              styles.statusText,
              {
                color: ev.verificationStatus === 'approved' ? theme.success : theme.warning,
                fontFamily: FONT_FAMILIES.bengaliMedium,
              },
            ]}
          >
            অবস্থা: {STATUS_LABELS[ev.verificationStatus] ?? ev.verificationStatus}
          </Text>

          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(ev.sourceUrl)}
            style={({ pressed }) => [
              styles.linkBtn,
              {
                borderColor: theme.border,
                backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.linkText,
                { color: theme.secondary, fontFamily: FONT_FAMILIES.latinMedium },
              ]}
            >
              {ev.sourceUrl}
            </Text>
            <ExternalLink size={14} color={theme.secondary} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heading: {
    fontSize: 15,
    lineHeight: 24,
  },
  item: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 6,
  },
  sourceTitle: {
    fontSize: 14,
    lineHeight: 22,
  },
  meta: {
    fontSize: 13,
    lineHeight: 20,
  },
  claim: {
    fontSize: 13,
    lineHeight: 21,
  },
  statusText: {
    fontSize: 12,
    lineHeight: 19,
  },
  linkBtn: {
    minHeight: MIN_TOUCH_TARGET - 6,
    marginTop: 4,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  linkText: {
    fontSize: 12,
    flex: 1,
  },
});

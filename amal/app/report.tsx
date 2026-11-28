import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NoticeBanner } from '../src/components/NoticeBanner';
import { ScreenHeader } from '../src/components/ScreenHeader';
import { useAppStore } from '../src/stores/useAppStore';
import type { ContentReport } from '../src/types/domain';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

const ISSUE_TYPES = [
  'আরবি বানান বা হরকত ত্রুটি',
  'বাংলা অনুবাদ বা উচ্চারণ সংশোধন',
  'হাদীসের নম্বর বা মান (দরজা) যাচাই',
  'রোজার তারিখ / ক্যালেন্ডার তথ্য',
  'অন্যান্য',
];

export default function ReportIncorrectInfoScreen() {
  const params = useLocalSearchParams<{
    entityType?: string;
    entityId?: string;
    title?: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const submitReport = useAppStore((s) => s.submitReport);
  const reports = useAppStore((s) => s.snapshot?.contentReports ?? []);

  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!description.trim()) {
      setErrorMsg('অনুগ্রহ করে সংশোধনীর বিস্তারিত বিবরণ লিখুন।');
      return;
    }
    setErrorMsg(null);
    await submitReport({
      entityType: (params.entityType as ContentReport['entityType']) || 'other',
      entityId: params.entityId || 'general',
      issueType,
      descriptionBn: description.trim(),
    });
    setDescription('');
    setSubmitted(true);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.root, { backgroundColor: theme.background }]}
    >
      <ScreenHeader title="ভুল তথ্য রিপোর্ট করুন" subtitle={params.title} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {errorMsg ? <NoticeBanner variant="error" message={errorMsg} /> : null}
        {submitted ? (
          <NoticeBanner
            variant="success"
            message="আপনার সংশোধনী প্রস্তাবটি স্থানীয়ভাবে সংরক্ষিত হয়েছে। অফলাইন অ্যাপ হওয়ায় এটি এখন আপনার ডিভাইসেই রয়েছে; পরবর্তীতে অনলাইন সিঙ্ক যুক্ত হলে পাঠানো যাবে।"
            actionLabel="ফিরে যান"
            onAction={() => router.back()}
          />
        ) : null}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            ত্রুটির ধরন
          </Text>
          <View style={styles.chipWrap}>
            {ISSUE_TYPES.map((t) => {
              const active = issueType === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setIssueType(t)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : theme.background,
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
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold, marginTop: 6 }]}>
            বিস্তারিত বিবরণ ও প্রামাণ্য সূত্র (যদি থাকে)
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            placeholder="কোন অংশে কী ধরনের সংশোধন প্রয়োজন তা লিখুন..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.textarea,
              {
                borderColor: theme.border,
                color: theme.textPrimary,
                fontFamily: FONT_FAMILIES.bengaliRegular,
              },
            ]}
          />
        </View>

        <Pressable
          onPress={() => void handleSubmit()}
          style={[
            styles.submitBtn,
            {
              backgroundColor: description.trim() ? theme.primary : theme.disabled,
            },
          ]}
        >
          <Text style={[styles.submitText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            রিপোর্ট সংরক্ষণ করুন
          </Text>
        </Pressable>

        {reports.length > 0 ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              সংরক্ষিত রিপোর্টসমূহ
            </Text>
            {reports.map((r) => (
              <Text key={r.id} style={[styles.repItem, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                • [{r.issueType}] {r.descriptionBn}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  label: { fontSize: 14, lineHeight: 22 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.sm, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 12 },
  textarea: {
    borderWidth: 1,
    borderRadius: RADII.sm,
    padding: 12,
    minHeight: 110,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  submitBtn: { minHeight: MIN_TOUCH_TARGET, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontSize: 15 },
  repItem: { fontSize: 12, lineHeight: 20 },
});

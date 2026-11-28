import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArabicVerseBlock } from '../../../src/components/ArabicVerseBlock';
import { EmptyState } from '../../../src/components/EmptyState';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { useAppStore } from '../../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';

export default function DhikrDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);

  const session = snapshot?.tasbihSessions.find((t) => t.id === id);

  if (!session) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="জিকিরের বিবরণ" />
        <View style={styles.padded}>
          <EmptyState
            title="জিকিরটি পাওয়া যায়নি"
            description="তাসবিহ তালিকা থেকে জিকির নির্বাচন করুন।"
            actionLabel="তাসবিহ খুলুন"
            onAction={() => router.replace('/tasbih')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title={session.dhikrTitleBn} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <ArabicVerseBlock arabicText={session.arabicText} />
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            উচ্চারণ
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {session.pronunciationBn}
          </Text>
          <Text style={[styles.label, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            অর্থ
          </Text>
          <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {session.meaningBn}
          </Text>
          <Text style={[styles.label, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            উৎস ও দলীল
          </Text>
          <Text style={[styles.body, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {session.referenceBn}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/tasbih')}
          style={[styles.btn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.btnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            তাসবিহ কাউন্টারে যান
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: SPACING.lg },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 6 },
  label: { fontSize: 13, lineHeight: 20, marginTop: 4 },
  body: { fontSize: 14, lineHeight: 23 },
  btn: { minHeight: MIN_TOUCH_TARGET, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 15 },
});

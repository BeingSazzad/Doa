import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { DuaListItem } from '../../../src/components/DuaListItem';
import { EmptyState } from '../../../src/components/EmptyState';
import { NoticeBanner } from '../../../src/components/NoticeBanner';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { getVisibleDuas } from '../../../src/repositories/AmalRepository';
import { useAppStore } from '../../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../../src/theme/tokens';
import { useTheme } from '../../../src/theme/useTheme';

export default function CollectionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);
  const renameCollection = useAppStore((s) => s.renameCollection);
  const deleteCollection = useAppStore((s) => s.deleteCollection);

  const collection = snapshot?.favoriteCollections.find((c) => c.id === id);
  const [nameInput, setNameInput] = useState(collection?.nameBn ?? '');
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; msg: string } | null>(null);

  if (!snapshot || !collection) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScreenHeader title="সংগ্রহ পাওয়া যায়নি" />
        <View style={styles.padded}>
          <EmptyState
            title="সংগ্রহটি খুঁজে পাওয়া যায়নি"
            description="সম্ভবত এটি মুছে ফেলা হয়েছে।"
            actionLabel="প্রিয় তালিকায় ফিরুন"
            onAction={() => router.back()}
          />
        </View>
      </View>
    );
  }

  const duaMap = new Map(getVisibleDuas(snapshot, contentMode).map((d) => [d.id, d]));
  const collectionDuas = snapshot.favorites
    .filter((f) => f.collectionId === collection.id)
    .map((f) => duaMap.get(f.duaId))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const handleRename = async () => {
    if (!nameInput.trim()) {
      setNotice({ variant: 'error', msg: 'সংগ্রহের নাম খালি রাখা যাবে না।' });
      return;
    }
    await renameCollection(collection.id, nameInput.trim());
    setNotice({ variant: 'success', msg: 'সংগ্রহের নাম সংরক্ষণ করা হয়েছে।' });
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined'
          ? window.confirm('সংগ্রহ মুছবেন? প্রিয় দোয়াগুলো সংরক্ষিত থাকবে।')
          : true;
      if (ok) {
        void deleteCollection(collection.id).then(() => router.back());
      }
      return;
    }
    Alert.alert('সংগ্রহ মুছবেন?', 'সংগ্রহ মুছে ফেললেও প্রিয় দোয়াগুলো সংরক্ষিত থাকবে।', [
      { text: 'না', style: 'cancel' },
      {
        text: 'মুছুন',
        style: 'destructive',
        onPress: () => {
          void deleteCollection(collection.id).then(() => router.back());
        },
      },
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title={collection.nameBn}
        rightAction={
          <Pressable onPress={handleDelete} style={styles.headerBtn} accessibilityLabel="সংগ্রহ মুছুন">
            <Trash2 size={18} color={theme.error} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {notice ? <NoticeBanner variant={notice.variant} message={notice.msg} /> : null}
        <View style={[styles.renameBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
            সংগ্রহের নাম পরিবর্তন করুন
          </Text>
          <View style={styles.renameRow}>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={[
                styles.input,
                { borderColor: theme.border, color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular },
              ]}
            />
            <Pressable
              onPress={() => void handleRename()}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.saveText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                সংরক্ষণ
              </Text>
            </Pressable>
          </View>
        </View>

        {collectionDuas.length === 0 ? (
          <EmptyState
            title="এই সংগ্রহে এখনো দোয়া নেই"
            description="প্রিয় দোয়া পাতা থেকে যেকোনো প্রিয় দোয়ায় এই সংগ্রহটি যুক্ত করতে পারেন।"
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {collectionDuas.map((dua, idx) => (
              <DuaListItem
                key={dua.id}
                dua={dua}
                onPress={() => router.push(`/duas/${dua.id}`)}
                showDivider={idx < collectionDuas.length - 1}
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
  padded: { padding: SPACING.lg },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.lg },
  renameBox: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.md, gap: SPACING.sm },
  label: { fontSize: 13, lineHeight: 20 },
  renameRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 12, minHeight: 44, fontSize: 14 },
  saveBtn: { minHeight: 44, paddingHorizontal: 16, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 13 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
});

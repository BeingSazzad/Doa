import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DuaListItem } from '../../src/components/DuaListItem';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { searchDuas } from '../../src/repositories/AmalRepository';
import { useAppStore } from '../../src/stores/useAppStore';
import { RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function QuranicDuasScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const contentMode = useAppStore((s) => s.contentMode);

  if (!snapshot) return null;
  const quranicDuas = searchDuas(snapshot, { onlyQuranic: true }, contentMode);

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="কুরআনে বর্ণিত দোয়া"
        subtitle={`${toBengaliDigits(quranicDuas.length)}টি কুরআনিক দোয়া`}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {quranicDuas.map((dua, idx) => (
            <DuaListItem
              key={dua.id}
              dua={dua}
              onPress={() => router.push(`/duas/${dua.id}`)}
              showDivider={idx < quranicDuas.length - 1}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: SPACING.md, paddingBottom: 28 },
  listPanel: { marginHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
});

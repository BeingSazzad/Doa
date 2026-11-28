import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ArrowDown, ArrowUp } from 'lucide-react-native';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import type { HomeSectionKey } from '../../src/types/domain';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const SECTION_LABELS: Record<HomeSectionKey, string> = {
  next_fast: 'আমার পরবর্তী রোজা',
  quick_access: 'দ্রুত শর্টকাট',
  favorite_duas: 'আমার প্রিয় দোয়া',
  for_you: 'আপনার জন্য (প্রস্তাবিত)',
  upcoming_fasts: 'আসন্ন নফল রোজা',
  todays_amal: 'আজকের আমল',
};

export default function HomeCustomizationScreen() {
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  if (!prefs) return null;
  const ordered = [...prefs.homeSectionPreferences].sort((a, b) => a.order - b.order);

  const toggleVisible = async (key: HomeSectionKey) => {
    const next = ordered.map((s) => (s.key === key ? { ...s, visible: !s.visible } : s));
    await updatePreferences({ homeSectionPreferences: next });
  };

  const move = async (key: HomeSectionKey, dir: 'up' | 'down') => {
    const idx = ordered.findIndex((s) => s.key === key);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
    const copy = [...ordered];
    const tmp = copy[idx];
    copy[idx] = copy[swapIdx];
    copy[swapIdx] = tmp;
    const normalized = copy.map((item, i) => ({ ...item, order: i + 1 }));
    await updatePreferences({ homeSectionPreferences: normalized });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="হোম স্ক্রিন সাজানো" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.lead, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
          হোম স্ক্রিনের সেকশনগুলোর দৃশ্যমানতা ও ক্রম আপনার পছন্দমতো সাজিয়ে নিন।
        </Text>

        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {ordered.map((sec, idx) => (
            <View
              key={sec.key}
              style={[
                styles.row,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < ordered.length - 1 ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                {SECTION_LABELS[sec.key]}
              </Text>
              <View style={styles.controls}>
                <Pressable
                  disabled={idx === 0}
                  onPress={() => void move(sec.key, 'up')}
                  style={[styles.arrowBtn, { opacity: idx === 0 ? 0.32 : 1 }]}
                  accessibilityLabel="উপরে নিন"
                >
                  <ArrowUp size={18} color={theme.textSecondary} />
                </Pressable>
                <Pressable
                  disabled={idx === ordered.length - 1}
                  onPress={() => void move(sec.key, 'down')}
                  style={[styles.arrowBtn, { opacity: idx === ordered.length - 1 ? 0.32 : 1 }]}
                  accessibilityLabel="নিচে নিন"
                >
                  <ArrowDown size={18} color={theme.textSecondary} />
                </Pressable>
                <Switch
                  value={sec.visible}
                  onValueChange={() => void toggleVisible(sec.key)}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  lead: { fontSize: 13, lineHeight: 21 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    minHeight: 58,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: { flex: 1, fontSize: 14, lineHeight: 22 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  arrowBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

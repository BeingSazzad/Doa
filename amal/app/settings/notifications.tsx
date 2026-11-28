import React from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function NotificationSettingsScreen() {
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const permission = useAppStore((s) => s.notificationPermission);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const requestNotifications = useAppStore((s) => s.requestNotifications);

  if (!prefs) return null;
  const np = prefs.notificationPreferences;

  const updateNp = (patch: Partial<typeof np>) =>
    void updatePreferences({ notificationPreferences: { ...np, ...patch } });

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="নোটিফিকেশন সেটিংস" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {Platform.OS === 'web' ? (
          <NoticeBanner
            variant="info"
            message="ওয়েব ব্রাউজারে নেটিভ লোকাল নোটিফিকেশন শিডিউল হয় না। অ্যান্ড্রয়েড ডিভাইসে এগুলো সক্রিয়ভাবে কাজ করে।"
          />
        ) : permission !== 'granted' ? (
          <NoticeBanner
            variant="warning"
            message="সিস্টেম নোটিফিকেশন অনুমতি দেওয়া হয়নি।"
            actionLabel="অনুমতি দিন"
            onAction={() => void requestNotifications()}
          />
        ) : (
          <NoticeBanner variant="success" message="নোটিফিকেশন অনুমতি সক্রিয় রয়েছে।" />
        )}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <ToggleRow
            label="নফল রোজার রিমাইন্ডার"
            value={np.fastingEnabled}
            onChange={(v) => updateNp({ fastingEnabled: v })}
          />
          <ToggleRow
            label="ডিফল্ট: ২ দিন আগে স্মরণ"
            value={np.defaultTwoDaysBefore}
            onChange={(v) => updateNp({ defaultTwoDaysBefore: v })}
          />
          <ToggleRow
            label="ডিফল্ট: ১ দিন আগে স্মরণ"
            value={np.defaultOneDayBefore}
            onChange={(v) => updateNp({ defaultOneDayBefore: v })}
          />
          <ToggleRow
            label="দৈনিক আমল ও জিকিরের রিমাইন্ডার"
            value={np.amalEnabled}
            onChange={(v) => updateNp({ amalEnabled: v })}
          />
          <ToggleRow
            label="নামাজের ওয়াক্ত রিমাইন্ডার"
            value={np.prayerEndReminder20m ?? true}
            onChange={(v) => updateNp({ prayerEndReminder20m: v })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
        {label}
      </Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: theme.border, true: theme.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: SPACING.sm },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { flex: 1, fontSize: 14, lineHeight: 22 },
});

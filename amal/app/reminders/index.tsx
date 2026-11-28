import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Plus } from 'lucide-react-native';
import { EmptyState } from '../../src/components/EmptyState';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { formatHhmm12Bn, formatTimeBn } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { formatBengaliDate, toBengaliDigits } from '../../src/utils/bengali';

export default function RemindersHubScreen() {
  const router = useRouter();
  const theme = useTheme();
  const snapshot = useAppStore((s) => s.snapshot);
  const permission = useAppStore((s) => s.notificationPermission);
  const requestNotifications = useAppStore((s) => s.requestNotifications);

  if (!snapshot) return null;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="রিমাইন্ডার ও নোটিফিকেশন"
        rightAction={
          <Pressable
            onPress={() => router.push('/reminders/configure')}
            style={styles.headerBtn}
            accessibilityLabel="নতুন রিমাইন্ডার"
          >
            <Plus size={20} color={theme.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {Platform.OS === 'web' ? (
          <NoticeBanner
            variant="info"
            message="ওয়েব প্রিভিউতে ব্রাউজার নোটিফিকেশন শিডিউলিং সীমিত; নেটিভ অ্যান্ড্রয়েড অ্যাপে সকল রিমাইন্ডার সক্রিয় হয়।"
          />
        ) : permission !== 'granted' ? (
          <NoticeBanner
            variant="warning"
            message="ডিভাইসে নোটিফিকেশন অনুমতি সক্রিয় নেই। রিমাইন্ডার পেতে অনুমতি দিন।"
            actionLabel="অনুমতি দিন"
            onAction={() => void requestNotifications()}
          />
        ) : null}

        <Text style={[styles.sectionTitle, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
          নির্ধারিত রিমাইন্ডার ({toBengaliDigits(snapshot.notifications.length)})
        </Text>

        {snapshot.notifications.length === 0 ? (
          <EmptyState
            title="কোনো রিমাইন্ডার এখনো নির্ধারিত নেই"
            description="রোজা পরিকল্পনায় যোগ করলে অথবা দৈনিক আমলে সময় নির্ধারণ করলে রিমাইন্ডার তালিকা এখানে দেখাবে।"
            actionLabel="দৈনিক আমল রিমাইন্ডার সেট করুন"
            onAction={() => router.push('/reminders/configure')}
          />
        ) : (
          <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {snapshot.notifications.map((n, idx) => (
              <Pressable
                key={n.id}
                onPress={() => router.push(n.route as never)}
                style={[
                  styles.row,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: idx < snapshot.notifications.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <Bell size={18} color={n.status === 'scheduled' ? theme.primary : theme.warning} />
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                    {n.kind === 'fasting'
                      ? `রোজার রিমাইন্ডার (${formatBengaliDate(n.targetDate)})`
                      : n.kind === 'prayer'
                        ? `নামাজের ওয়াক্ত রিমাইন্ডার — ${n.referenceId.replace('prayer-', '')} (${formatTimeBn(new Date(n.triggerAt), snapshot.userPreferences.timezone)})`
                        : `দৈনিক আমল রিমাইন্ডার (${
                            /^\d{2}:\d{2}$/.test(n.triggerAt)
                              ? formatHhmm12Bn(n.triggerAt)
                              : n.triggerAt
                          })`}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                    {n.offsetDays > 0 ? `${toBengaliDigits(n.offsetDays)} দিন পূর্বে • ` : ''}
                    অবস্থা:{' '}
                    {n.status === 'scheduled'
                      ? 'শিডিউল করা হয়েছে'
                      : n.status === 'unsupported'
                        ? 'ওয়েবে অসমর্থিত (অ্যান্ড্রয়েডে সক্রিয়)'
                        : 'অনুমতি প্রয়োজন'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtn: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  sectionTitle: { fontSize: 13, lineHeight: 20 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: { padding: SPACING.lg, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 14, lineHeight: 22 },
  rowSub: { fontSize: 12, lineHeight: 19 },
});

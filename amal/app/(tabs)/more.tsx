import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  Database,
  Download,
  Flag,
  LayoutList,
  Palette,
  Sliders,
} from 'lucide-react-native';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function MoreScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);

  const items: Array<{
    label: string;
    sub: string;
    route: string;
    icon: React.ReactNode;
  }> = [
    {
      label: 'নামাজ ও সেহরি-ইফতারের সময়',
      sub: `${prefs?.city === 'Dhaka' ? 'ঢাকা' : prefs?.city ?? 'ঢাকা'} • তাহাজ্জুদের সময়সহ`,
      route: '/tools/prayer-times',
      icon: <Clock size={19} color={theme.primary} />,
    },
    {
      label: 'কিবলার দিক',
      sub: 'জ্যোতির্বৈজ্ঞানিক কিবলা কোণ ও কম্পাস',
      route: '/tools/qibla',
      icon: <Compass size={19} color={theme.primary} />,
    },
    {
      label: 'আগ্রহ ও অবস্থান সেটিংস',
      sub: 'আপনার জন্য দোয়া পরামর্শ ও শহর পরিবর্তন',
      route: '/settings/personalization',
      icon: <Sliders size={19} color={theme.primary} />,
    },
    {
      label: 'হোম স্ক্রিন সাজানো',
      sub: 'সেকশন দেখানো/লুকানো ও ক্রম পরিবর্তন',
      route: '/settings/home-layout',
      icon: <LayoutList size={19} color={theme.primary} />,
    },
    {
      label: 'রিমাইন্ডার ও নোটিফিকেশন সেটিংস',
      sub: '২ দিন/১ দিন পূর্বের সতর্কবার্তা ও অনুমতি',
      route: '/settings/notifications',
      icon: <Bell size={19} color={theme.primary} />,
    },
    {
      label: 'থিম ও আরবি ফন্ট সাইজ',
      sub: 'লাইট/ডার্ক মোড ও আরবি লেখার মাপ',
      route: '/settings/appearance',
      icon: <Palette size={19} color={theme.primary} />,
    },
    {
      label: 'অফলাইন অডিও ডাউনলোড',
      sub: 'সংরক্ষিত তেলাওয়াত ও স্টোরেজ ব্যবস্থাপনা',
      route: '/settings/downloads',
      icon: <Download size={19} color={theme.primary} />,
    },
    {
      label: 'তথ্য ও গোপনীয়তা (এক্সপোর্ট / মুছুন)',
      sub: 'আপনার ব্যক্তিগত ডেটা ব্যাকআপ বা মুছে ফেলুন',
      route: '/settings/privacy',
      icon: <Database size={19} color={theme.primary} />,
    },
    {
      label: 'উৎস ও কনটেন্ট নীতিমালা',
      sub: 'দলীল যাচাইকরণ প্রক্রিয়া ও সূত্রসমূহ',
      route: '/settings/about',
      icon: <BookOpen size={19} color={theme.primary} />,
    },
    {
      label: 'ভুল তথ্য রিপোর্ট করুন',
      sub: 'কোনো দোয়া, অনুবাদ বা তারিখে ত্রুটি জানালে',
      route: '/report',
      icon: <Flag size={19} color={theme.error} />,
    },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scroll}
    >
      <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
        আরও ও সেটিংস
      </Text>

      <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {items.map((item, idx) => (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route as never)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                borderBottomColor: theme.border,
                borderBottomWidth: idx < items.length - 1 ? 1 : 0,
              },
            ]}
          >
            <View style={styles.left}>
              {item.icon}
              <View style={styles.textCol}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {item.label}
                </Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {item.sub}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={theme.textSecondary} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: 32 },
  title: { fontSize: 21, lineHeight: 32 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    minHeight: MIN_TOUCH_TARGET + 16,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  textCol: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 14, lineHeight: 22 },
  rowSub: { fontSize: 12, lineHeight: 19 },
});

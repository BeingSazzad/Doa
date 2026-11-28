import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Clock,
  Database,
  Download,
  Flag,
  Palette,
  ShieldCheck,
  Sliders,
} from 'lucide-react-native';
import {
  CrescentMoonStarIcon,
  DuaHandsIcon,
  KaabaIcon,
  LanternFanoosIcon,
  MosqueIcon,
  QuranRehalIcon,
  RubElHizbIcon,
} from '../../src/components/IslamicIcons';
import { getCityDisplayBn } from '../../src/content/locations';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

interface MenuItem {
  label: string;
  sub: string;
  route: string;
  icon: React.ReactNode;
}

export default function MoreScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);

  const worshipAndGuides: MenuItem[] = [
    {
      label: 'নামাজের সময় ও সেটিংস',
      sub: `${getCityDisplayBn(prefs?.city ?? 'Dhaka')} • ওয়াক্ত শেষের রিমাইন্ডার`,
      route: '/tools/prayer-times',
      icon: <Clock size={18} color={theme.primary} />,
    },
    {
      label: 'কিবলার দিক',
      sub: 'জ্যোতির্বৈজ্ঞানিক কিবলা কোণ ও কম্পাস',
      route: '/tools/qibla',
      icon: <KaabaIcon size={18} color={theme.primary} />,
    },
    {
      label: 'আসমাউল হুসনা (৯৯ নাম)',
      sub: 'আল্লাহর সুন্দর নাম, অর্থ ও নামের আলোকে দোয়া',
      route: '/tools/asmaul-husna',
      icon: <RubElHizbIcon size={18} color={theme.primary} />,
    },
    {
      label: 'নামাজভিত্তিক দোয়া ও আমল',
      sub: 'পাঁচ ওয়াক্ত, তাহাজ্জুদ, বিতর, ইস্তিখারা ও জুমা',
      route: '/guides/salah-guide',
      icon: <MosqueIcon size={18} color={theme.primary} />,
    },
    {
      label: 'হিজরি মাসভিত্তিক আমল',
      sub: '১২ মাসের প্রমাণিত আমল ও শরয়ী নির্দেশনা',
      route: '/guides/hijri-months',
      icon: <CrescentMoonStarIcon size={18} color={theme.primary} />,
    },
    {
      label: 'দোয়ার আদব ও শর্ত',
      sub: 'দোয়া কবুলের সুন্নাহভিত্তিক আদব',
      route: '/guides/dua-etiquette',
      icon: <DuaHandsIcon size={18} color={theme.primary} />,
    },
    {
      label: 'দোয়া কবুলের বিশেষ সময়',
      sub: 'সহীহ হাদীসে বর্ণিত মুহূর্তসমূহ',
      route: '/guides/special-times',
      icon: <LanternFanoosIcon size={18} color={theme.primary} />,
    },
    {
      label: 'সুন্নাহসম্মত রুকইয়াহ গাইড',
      sub: 'আত্ম-রুকইয়াহ ও সুরক্ষার আমল',
      route: '/guides/ruqyah',
      icon: <ShieldCheck size={18} color={theme.primary} />,
    },
  ];

  const settingsItems: MenuItem[] = [
    {
      label: 'ব্যক্তিগতকরণ ও শহর',
      sub: 'আগ্রহ ও অবস্থান পরিবর্তন',
      route: '/settings/personalization',
      icon: <Sliders size={18} color={theme.primary} />,
    },
    {
      label: 'রিমাইন্ডার ও নোটিফিকেশন',
      sub: 'রোজা ও দৈনিক আমলের রিমাইন্ডার',
      route: '/settings/notifications',
      icon: <Bell size={18} color={theme.primary} />,
    },
    {
      label: 'থিম ও আরবি ফন্ট সাইজ',
      sub: 'লাইট/ডার্ক মোড ও পড়ার মাপ',
      route: '/settings/appearance',
      icon: <Palette size={18} color={theme.primary} />,
    },
    {
      label: 'অফলাইন অডিও ডাউনলোড',
      sub: 'সংরক্ষিত তেলাওয়াত ব্যবস্থাপনা',
      route: '/settings/downloads',
      icon: <Download size={18} color={theme.primary} />,
    },
  ];

  const policyItems: MenuItem[] = [
    {
      label: 'উৎস ও কনটেন্ট নীতিমালা',
      sub: 'দলীল যাচাইকরণ প্রক্রিয়া ও সূত্রসমূহ',
      route: '/settings/about',
      icon: <QuranRehalIcon size={18} color={theme.primary} />,
    },
    {
      label: 'তথ্য ও গোপনীয়তা',
      sub: 'ব্যক্তিগত ডেটা ব্যাকআপ বা মুছে ফেলুন',
      route: '/settings/privacy',
      icon: <Database size={18} color={theme.primary} />,
    },
    {
      label: 'ভুল তথ্য রিপোর্ট করুন',
      sub: 'দোয়া, অনুবাদ বা তারিখের ত্রুটি জানান',
      route: '/report',
      icon: <Flag size={18} color={theme.error} />,
    },
  ];

  const renderGroup = (heading: string, list: MenuItem[]) => (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
        {heading}
      </Text>
      <View
        style={[
          styles.listPanel,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {list.map((item, idx) => (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route as never)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                borderBottomColor: theme.border,
                borderBottomWidth: idx < list.length - 1 ? 1 : 0,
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
            <ChevronRight size={17} color={theme.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.topBrandHeader,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
          আরও ও সেটিংস
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {renderGroup('নামাজ, কিবলা ও ইসলামিক গাইড', worshipAndGuides)}
        {renderGroup('ব্যক্তিগতকরণ ও অ্যাপ সেটিংস', settingsItems)}
        {renderGroup('উৎস, গোপনীয়তা ও সহায়তা', policyItems)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  topBrandHeader: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    minHeight: 56,
    borderBottomWidth: 1,
    justifyContent: 'center',
  },
  scroll: { paddingTop: SPACING.lg, gap: SPACING.lg, paddingBottom: 32 },
  title: { fontSize: 20, lineHeight: 28 },
  group: { gap: SPACING.xs + 2 },
  groupTitle: { fontSize: 13, lineHeight: 19, paddingHorizontal: SPACING.lg },
  listPanel: { marginHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: {
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  textCol: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, lineHeight: 22 },
  rowSub: { fontSize: 13, lineHeight: 18 },
});

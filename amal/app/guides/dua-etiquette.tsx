import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const ETIQUETTE_ITEMS = [
  {
    title: '১. ইখলাস ও কেবল আল্লাহর কাছেই চাওয়া',
    body: 'একনিষ্ঠভাবে আল্লাহর সন্তুষ্টি ও তাওহীদের বিশ্বাস নিয়ে দোয়া করা। আল্লাহ ছাড়া অন্য কারো কাছে গায়েবি সাহায্য চাওয়া যায় না।',
    source: 'সূরা গাফির / আল-মু’মিন (৪০:৬০, ৬৫)',
  },
  {
    title: '২. আল্লাহর প্রশংসা ও দরূদ দিয়ে শুরু করা',
    body: 'দোয়ার শুরুতে আল্লাহর প্রশংসা (আলহামদুলিল্লাহ) এবং নবী ﷺ-এর ওপর দরূদ পাঠ করা উত্তম আদব।',
    source: 'জামে আত-তিরমিযী ৩৪৭৬–৩৪৭৭ (হাসান / হাসান সহীহ)',
  },
  {
    title: '৩. হালাল উপার্জন ও খাদ্য গ্রহণ',
    body: 'হারাম উপার্জন ও খাদ্য দোয়া কবুলের অন্তরায়। হালাল রিজিকের ওপর অটল থাকা দোয়া কবুল হওয়ার অন্যতম গুরুত্বপূর্ণ শর্ত।',
    source: 'সহীহ মুসলিম ১০১৫',
  },
  {
    title: '৪. কবুল হওয়ার আশা রাখা ও তাড়াহুড়ো না করা',
    body: 'মনোযোগ ও দৃঢ় আশা রেখে দোয়া করা। “দোয়া করলাম কিন্তু কবুল হলো না”—এমন বলে অধৈর্য হয়ে দোয়া ছেড়ে না দেওয়া।',
    source: 'সহীহ আল-বুখারী ৬৩৪০ ও সহীহ মুসলিম ২৭৩৫',
  },
  {
    title: '৫. পাপ বা আত্মীয়তার সম্পর্ক ছিন্নের দোয়া না করা',
    body: 'কোনো অন্যায়, জুলুম বা আত্মীয়তার সম্পর্ক নষ্ট হওয়ার দোয়া না করা পর্যন্ত বান্দার দোয়া কবুল হয়।',
    source: 'সহীহ মুসলিম ২৭৩৫',
  },
];

export default function DuaEtiquetteGuideScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="দোয়ার আদব ও শর্ত" subtitle="কুরআন ও সহীহ হাদীসের আলোকে" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.bannerWrap}>
          <EditorialBanner
            image={require('../../assets/images/banner-quran-lantern.jpg')}
            eyebrow="সুন্নাহভিত্তিক গাইড"
            title="দোয়া করার আদব ও শর্ত"
            subtitle="কুরআন ও সহীহ হাদীসের আলোকে দোয়া কবুলের সঠিক পথ"
          />
        </View>
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {ETIQUETTE_ITEMS.map((item, idx) => (
            <View
              key={item.title}
              style={[
                styles.row,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < ETIQUETTE_ITEMS.length - 1 ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.title, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
                {item.title}
              </Text>
              <Text style={[styles.body, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                {item.body}
              </Text>
              <Text style={[styles.source, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliMedium }]}>
                উৎস: {item.source}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: SPACING.md, gap: SPACING.md, paddingBottom: 32 },
  bannerWrap: { paddingHorizontal: SPACING.lg },
  listPanel: { marginHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md + 2, gap: 5 },
  title: { fontSize: 15, lineHeight: 22 },
  body: { fontSize: 14, lineHeight: 22 },
  source: { fontSize: 12, lineHeight: 18 },
});

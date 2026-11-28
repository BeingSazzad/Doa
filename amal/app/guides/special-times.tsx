import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { EditorialBanner } from '../../src/components/EditorialBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const SPECIAL_TIMES = [
  {
    title: '১. রাতের শেষ তৃতীয়াংশ (তাহাজ্জুদের সময়)',
    body: 'প্রতি রাতে শেষ তৃতীয়াংশ বাকি থাকতে আল্লাহ তাআলা প্রার্থনাকারীদের ডাকে সাড়া দেন এবং ক্ষমা প্রার্থনাকারীকে ক্ষমা করেন।',
    source: 'সহীহ আল-বুখারী ১১৪৫',
  },
  {
    title: '২. আজান ও ইকামতের মধ্যবর্তী সময়',
    body: 'আজান এবং ইকামতের মাঝখানে কৃত দোয়া ফিরিয়ে দেওয়া হয় না।',
    source: 'সুনান আবু দাউদ ৫২১ • জামে আত-তিরমিযী ২১২ (সহীহ)',
  },
  {
    title: '৩. নামাজের সেজদায়',
    body: 'বান্দা সেজদার অবস্থায় তার রবের সর্বাধিক নিকটবর্তী থাকে; তাই সেজদায় বেশি বেশি দোয়া করার নির্দেশ রয়েছে।',
    source: 'সহীহ মুসলিম ৪৮২',
  },
  {
    title: '৪. জুমার দিনের একটি বিশেষ মুহূর্ত',
    body: 'জুমার দিনে এমন একটি সময় আছে যখন কোনো মুসলিম দাঁড়িয়ে নামাজরত অবস্থায় আল্লাহর কাছে যা চায়, আল্লাহ তা দান করেন। অধিকাংশ আলেমের মতে তা আসরের পর থেকে মাগরিবের পূর্ব পর্যন্ত।',
    source: 'সহীহ আল-বুখারী ৯৩৫ • আবু দাউদ ১০৪৮',
  },
  {
    title: '৫. রোজাদারের দোয়া ও ন্যায়পরায়ণ ইমাম',
    body: 'রোজাদার (বিশেষত ইফতারের সময়), ন্যায়পরায়ণ শাসক ও মাজলুমের দোয়া ফিরিয়ে না দেওয়ার কথা হাদীসে বর্ণিত হয়েছে।',
    source: 'জামে আত-তিরমিযী ৩৫৯৮ (ইমাম তিরমিযী ও দারুসসালাম: হাসান)',
  },
  {
    title: '৬. নামাজের শেষ বৈঠকে (সালামের আগে) ও সালামের পরে',
    body: 'তাশাহহুদ ও দরূদের পর সালাম ফেরানোর আগে পছন্দমতো দোয়া করা এবং সালামের পরে জিকির-দোয়ার নির্দেশ হাদীসে এসেছে।',
    source: 'সহীহ আল-বুখারী ৮৩৫ ও সুনান আবু দাউদ ১৫২২ (সহীহ)',
  },
];

export default function SpecialTimesGuideScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="দোয়া কবুলের বিশেষ সময়" subtitle="সহীহ হাদীসে বর্ণিত মুহূর্তসমূহ" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.bannerWrap}>
          <EditorialBanner
            image={require('../../assets/images/banner-virtuous-arch.jpg')}
            eyebrow="বিশেষ মুহূর্তসমূহ"
            title="দোয়া কবুলের প্রমাণিত সময়"
            subtitle="তাহাজ্জুদ থেকে জুমার আসর-মাগরিব—সহীহ হাদীসে বর্ণিত সময়গুলো জানুন"
          />
        </View>
        <View style={[styles.listPanel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {SPECIAL_TIMES.map((item, idx) => (
            <View
              key={item.title}
              style={[
                styles.row,
                {
                  borderBottomColor: theme.border,
                  borderBottomWidth: idx < SPECIAL_TIMES.length - 1 ? 1 : 0,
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

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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
    title: '৫. রোজাদারের ইফতারের আগমুহূর্ত ও ন্যায়পরায়ণ ইমাম',
    body: 'রোজাদারের দোয়া ইফতারের সময় (এবং রোজা অবস্থায়) কবুল হওয়ার সুসংবাদ হাদীসে বর্ণিত হয়েছে।',
    source: 'ইবনে মাজাহ ১৭৫৩ • তিরমিযী ৩৫৯৮ (হাসান)',
  },
  {
    title: '৬. ফরজ নামাজের পর (সালামের আগে ও পরে)',
    body: 'হাদীসে ফরজ নামাজের শেষ ভাগে (তাশাহহুদ ও সালামের পূর্বে) এবং সালামের পরে জিকির ও দোয়ার প্রতি উৎসাহিত করা হয়েছে।',
    source: 'জামে আত-তিরমিযী ৩৪৯৯',
  },
];

export default function SpecialTimesGuideScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="দোয়া কবুলের বিশেষ সময়" subtitle="সহীহ হাদীসে বর্ণিত মুহূর্তসমূহ" />
      <ScrollView contentContainerStyle={styles.scroll}>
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
  scroll: { padding: SPACING.lg, paddingBottom: 32 },
  listPanel: { borderWidth: 1, borderRadius: RADII.md, overflow: 'hidden' },
  row: { padding: SPACING.lg, gap: 6 },
  title: { fontSize: 15, lineHeight: 23 },
  body: { fontSize: 14, lineHeight: 23 },
  source: { fontSize: 12, lineHeight: 19 },
});

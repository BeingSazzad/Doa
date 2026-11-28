import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Download, Trash2 } from 'lucide-react-native';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

export default function DataPrivacyScreen() {
  const theme = useTheme();
  const exportUserDataJson = useAppStore((s) => s.exportUserDataJson);
  const deleteAllUserData = useAppStore((s) => s.deleteAllUserData);
  const [notice, setNotice] = useState<string | null>(null);

  const handleExport = async () => {
    const json = exportUserDataJson();
    if (Platform.OS === 'web') {
      await Clipboard.setStringAsync(json);
      setNotice('আপনার ব্যক্তিগত তথ্য JSON ফরম্যাটে ক্লিপবোর্ডে কপি করা হয়েছে।');
      return;
    }
    await Share.share({ message: json, title: 'Amal Personal Data Export' });
    setNotice('আপনার ব্যক্তিগত তথ্য এক্সপোর্ট করার জন্য প্রস্তুত করা হয়েছে।');
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined'
          ? window.confirm(
              'সকল ব্যক্তিগত ডেটা মুছবেন? আপনার প্রিয় দোয়া, রোজার পরিকল্পনা ও তাসবিহ ইতিহাস মুছে যাবে।'
            )
          : true;
      if (!ok) return;
      void deleteAllUserData().then(() =>
        setNotice('আপনার সকল ব্যক্তিগত তথ্য, প্রিয় তালিকা ও পরিকল্পনা মুছে ফেলা হয়েছে।')
      );
      return;
    }
    Alert.alert(
      'সকল ব্যক্তিগত ডেটা মুছবেন?',
      'আপনার প্রিয় দোয়া, রোজার পরিকল্পনা, দৈনিক আমল এবং তাসবিহ ইতিহাস ডিভাইস থেকে স্থায়ীভাবে মুছে যাবে।',
      [
        { text: 'বাতিল', style: 'cancel' },
        {
          text: 'হ্যাঁ, সব মুছুন',
          style: 'destructive',
          onPress: () => {
            void deleteAllUserData().then(() =>
              setNotice('আপনার সকল ব্যক্তিগত তথ্য সফলভাবে মুছে ফেলা হয়েছে।')
            );
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="তথ্য ও গোপনীয়তা" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {notice ? <NoticeBanner variant="success" message={notice} /> : null}

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            গোপনীয়তা সুরক্ষা নীতি
          </Text>
          <Text style={[styles.body, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            • কোনো বাধ্যতামূলক একাউন্ট বা লগইন নেই।{'\n'}
            • আপনার আগ্রহ, প্রিয় দোয়া, রোজার পরিকল্পনা এবং ইবাদতের ইতিহাস কেবল আপনার ডিভাইসের স্থানীয় SQLite ডেটাবেসে থাকে।{'\n'}
            • কোনো বিজ্ঞাপন ট্র্যাকার, পাবলিক লিডারবোর্ড বা তৃতীয় পক্ষের কাছে তথ্য বিক্রয় নেই।
          </Text>
        </View>

        <Pressable
          onPress={() => void handleExport()}
          style={[styles.btn, { backgroundColor: theme.primary }]}
        >
          <Download size={18} color={theme.primaryForeground} />
          <Text numberOfLines={1} style={[styles.btnText, { color: theme.primaryForeground, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            ডেটা এক্সপোর্ট (JSON)
          </Text>
        </Pressable>

        <Pressable
          onPress={handleDelete}
          style={[styles.btnOutline, { borderColor: theme.error }]}
        >
          <Trash2 size={18} color={theme.error} />
          <Text numberOfLines={1} style={[styles.btnText, { color: theme.error, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
            সব ডেটা মুছে ফেলুন
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md },
  card: { borderWidth: 1, borderRadius: RADII.md, padding: SPACING.lg, gap: 8 },
  heading: { fontSize: 16, lineHeight: 25 },
  body: { fontSize: 14, lineHeight: 24 },
  btn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnOutline: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: RADII.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnText: { fontSize: 14 },
});

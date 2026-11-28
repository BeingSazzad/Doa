import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Compass } from 'lucide-react-native';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getCityDisplayBn } from '../../src/content/locations';
import { calculatePrayerTimesForLocation } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';

export default function QiblaDirectionScreen() {
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);
  const [heading, setHeading] = useState<number | null>(null);
  const [sensorAvailable, setSensorAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let sub: { remove: () => void } | null = null;
    void (async () => {
      try {
        const { Magnetometer } = await import('expo-sensors');
        const avail = await Magnetometer.isAvailableAsync();
        if (!avail) return;
        setSensorAvailable(true);
        Magnetometer.setUpdateInterval(250);
        sub = Magnetometer.addListener((data) => {
          const angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
          const normalized = (angle + 360) % 360;
          setHeading(Math.round(normalized));
        });
      } catch {
        setSensorAvailable(false);
      }
    })();
    return () => {
      sub?.remove();
    };
  }, []);

  if (!prefs) return null;
  const prayer = calculatePrayerTimesForLocation(prefs);
  const qiblaDeg = prayer.qiblaBearingDegrees;
  const relativeAngle = heading !== null ? (qiblaDeg - heading + 360) % 360 : qiblaDeg;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader title="কিবলার দিক" subtitle={getCityDisplayBn(prefs.city)} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.compassCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View
            style={[
              styles.dial,
              {
                borderColor: theme.primary,
                transform: [{ rotate: `${relativeAngle}deg` }],
              },
            ]}
          >
            <Compass size={64} color={theme.primary} />
          </View>
          <Text style={[styles.bearingText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            কিবলা কোণ: {toBengaliDigits(qiblaDeg)}° (উত্তর থেকে ঘড়ির কাঁটার দিকে)
          </Text>
          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            বাংলাদেশ থেকে সাধারণত পশ্চিম-উত্তর-পশ্চিম দিকে (প্রায় ২৭৭°–২৭৮°)।
          </Text>
        </View>

        {!sensorAvailable ? (
          <NoticeBanner
            variant="info"
            message={
              Platform.OS === 'web'
                ? 'ব্রাউজার প্রিভিউতে লাইভ ম্যাগনেটোমিটার কম্পাস সেন্সর উপলব্ধ নয়; জ্যোতির্বৈজ্ঞানিক কিবলা কোণ ওপরে প্রদর্শিত হয়েছে।'
                : 'ডিভাইসে কম্পাস সেন্সর পাওয়া যায়নি; উপরোক্ত নির্ভুল কৌণিক দিকনির্দেশ অনুসরণ করুন।'
            }
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.lg },
  compassCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.xxxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  dial: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bearingText: { fontSize: 18, lineHeight: 28, textAlign: 'center' },
  sub: { fontSize: 13, lineHeight: 21, textAlign: 'center' },
});

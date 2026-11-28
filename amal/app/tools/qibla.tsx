import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronRight, Compass, MapPin, Navigation } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { NoticeBanner } from '../../src/components/NoticeBanner';
import { QiblaCompass } from '../../src/components/QiblaCompass';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { getCityDisplayBn } from '../../src/content/locations';
import { calculatePrayerTimesForLocation } from '../../src/services/PrayerTimeService';
import { useAppStore } from '../../src/stores/useAppStore';
import { FONT_FAMILIES, MIN_TOUCH_TARGET, RADII, SPACING } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { toBengaliDigits } from '../../src/utils/bengali';
import {
  computeDistanceToKaabaKm,
  formatCoordPairBn,
  formatTurnInstructionBn,
  getCompassDirectionBn,
  shortestAngleDelta,
  smoothHeadingDegrees,
} from '../../src/utils/qiblaGeometry';

const CALIBRATION_TIPS = [
  'ফোনটি মেঝের সমান্তরালে সমতল রাখুন এবং চুম্বক বা ধাতব বস্তু থেকে দূরে সরে দাঁড়ান।',
  'কম্পাস কাঁটা স্থির না থাকলে ফোনটি হাত দিয়ে ইংরেজি ৮ (∞) আকারে ২–৩ বার ঘোরান।',
];

export default function QiblaDirectionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);

  const [headingDeg, setHeadingDeg] = useState<number | null>(null);
  const [sensorAvailable, setSensorAvailable] = useState(false);
  const [sensorSource, setSensorSource] = useState<'heading' | 'magnetometer' | 'static'>('static');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [liveCoords, setLiveCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const headingSmoothRef = useRef<number | null>(null);
  const wasAlignedRef = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let cancelled = false;
    let headingSub: { remove: () => void } | null = null;
    let magSub: { remove: () => void } | null = null;

    void (async () => {
      try {
        const Location = await import('expo-location');
        const perm = await Location.getForegroundPermissionsAsync();
        if (!cancelled && perm.status === 'granted') {
          headingSub = await Location.watchHeadingAsync((data) => {
            if (cancelled) return;
            const rawHeading =
              data.trueHeading >= 0 ? data.trueHeading : data.magHeading;
            if (typeof rawHeading !== 'number' || Number.isNaN(rawHeading)) return;
            const smoothed = smoothHeadingDegrees(headingSmoothRef.current, rawHeading);
            headingSmoothRef.current = smoothed;
            setSensorAvailable(true);
            setSensorSource('heading');
            setHeadingDeg(Math.round(smoothed));
          });
          return;
        }
      } catch {
        // Fall through to magnetometer
      }

      try {
        const { Magnetometer } = await import('expo-sensors');
        const avail = await Magnetometer.isAvailableAsync();
        if (cancelled || !avail) return;
        setSensorAvailable(true);
        setSensorSource('magnetometer');
        Magnetometer.setUpdateInterval(180);
        magSub = Magnetometer.addListener((data) => {
          if (cancelled) return;
          const angle = Math.atan2(-data.x, data.y) * (180 / Math.PI);
          const smoothed = smoothHeadingDegrees(headingSmoothRef.current, angle);
          headingSmoothRef.current = smoothed;
          setHeadingDeg(Math.round(smoothed));
        });
      } catch {
        if (!cancelled) {
          setSensorAvailable(false);
          setSensorSource('static');
        }
      }
    })();

    return () => {
      cancelled = true;
      headingSub?.remove();
      magSub?.remove();
    };
  }, []);

  const effectiveCoords = liveCoords ?? {
    latitude: prefs?.latitude ?? 23.8103,
    longitude: prefs?.longitude ?? 90.4125,
  };

  const qiblaDeg = prefs
    ? calculatePrayerTimesForLocation({
        ...prefs,
        latitude: effectiveCoords.latitude,
        longitude: effectiveCoords.longitude,
      }).qiblaBearingDegrees
    : 277.4;

  const deltaFromAhead =
    headingDeg !== null ? shortestAngleDelta(headingDeg, qiblaDeg) : 0;
  const isAligned = headingDeg !== null && Math.abs(deltaFromAhead) <= 5;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (isAligned && !wasAlignedRef.current) {
      wasAlignedRef.current = true;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (!isAligned) {
      wasAlignedRef.current = false;
    }
  }, [isAligned]);

  if (!prefs) return null;

  const cityBn = getCityDisplayBn(prefs.city);
  const directionBn = getCompassDirectionBn(qiblaDeg);
  const distanceKm = computeDistanceToKaabaKm(
    effectiveCoords.latitude,
    effectiveCoords.longitude
  );

  const handleRequestGps = async () => {
    if (Platform.OS === 'web') {
      router.push('/settings/personalization');
      return;
    }
    try {
      const Location = await import('expo-location');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsStatus('অবস্থানের অনুমতি পাওয়া যায়নি; জেলা সেটিংস থেকে শহর নির্বাচন করুন।');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLiveCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setGpsStatus('বর্তমান অবস্থান অনুযায়ী কিবলা কোণ হালনাগাদ হয়েছে।');
    } catch {
      setGpsStatus('জিপিএস সংযোগ পাওয়া যায়নি; নির্বাচিত জেলা অনুযায়ী কোণ দেখানো হচ্ছে।');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="কিবলার দিক"
        subtitle={`${cityBn} • ${directionBn}`}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Primary Qibla Compass Card with Calm Emerald Mihrab Arch */}
        <View style={[styles.heroCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.archHeader} pointerEvents="none">
            <Svg width="100%" height={78} viewBox="0 0 360 78" preserveAspectRatio="none">
              <Path
                d="M0 0 H360 V48 Q260 48 180 12 Q100 48 0 48 Z"
                fill={theme.primary}
              />
              <Path
                d="M0 48 Q100 48 180 12 Q260 48 360 48"
                fill="none"
                stroke={theme.accent}
                strokeWidth={2}
              />
            </Svg>
          </View>

          <View style={styles.readoutBlock}>
            <Text style={[styles.degreeBig, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
              {toBengaliDigits(qiblaDeg)}°
            </Text>
            <Text style={[styles.bearingSubtitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
              কিবলা কোণ: {toBengaliDigits(qiblaDeg)}° (উত্তর থেকে ঘড়ির কাঁটার দিকে)
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isAligned ? theme.success : theme.surfaceSubtle,
                  borderColor: isAligned ? theme.success : theme.border,
                },
              ]}
            >
              <Compass size={14} color={isAligned ? '#FFFFFF' : theme.primary} />
              <Text
                numberOfLines={1}
                style={[
                  styles.statusBadgeText,
                  {
                    color: isAligned ? '#FFFFFF' : theme.primary,
                    fontFamily: FONT_FAMILIES.bengaliSemiBold,
                  },
                ]}
              >
                {headingDeg !== null
                  ? `${formatTurnInstructionBn(deltaFromAhead)} • কম্পাস ${toBengaliDigits(headingDeg)}°`
                  : `${directionBn} দিক • উত্তর থেকে ${toBengaliDigits(qiblaDeg)}°`}
              </Text>
            </View>
          </View>

          <QiblaCompass
            qiblaDeg={qiblaDeg}
            headingDeg={headingDeg}
            isAligned={isAligned}
          />
        </View>

        {/* Metrics & Location Strip (Single Split Bordered Panel) */}
        <View style={[styles.metaCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Pressable
            onPress={() => router.push('/settings/personalization')}
            accessibilityRole="button"
            accessibilityLabel="জেলা পরিবর্তন করুন"
            style={({ pressed }) => [
              styles.metaRow,
              {
                backgroundColor: pressed ? theme.surfaceSubtle : 'transparent',
                borderBottomColor: theme.border,
                borderBottomWidth: 1,
              },
            ]}
          >
            <View style={styles.metaLeft}>
              <MapPin size={17} color={theme.primary} />
              <View style={styles.metaTextCol}>
                <Text style={[styles.metaTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  {liveCoords ? 'বর্তমান অবস্থান (জিপিএস)' : `${cityBn}, বাংলাদেশ`}
                </Text>
                <Text style={[styles.metaSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  {formatCoordPairBn(effectiveCoords.latitude, effectiveCoords.longitude)}
                </Text>
              </View>
            </View>
            <ChevronRight size={17} color={theme.textMuted} />
          </Pressable>

          <View style={styles.metaRow}>
            <View style={styles.metaLeft}>
              <Navigation size={17} color={theme.primary} />
              <View style={styles.metaTextCol}>
                <Text style={[styles.metaTitle, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}>
                  পবিত্র কাবা শরীফের দূরত্ব
                </Text>
                <Text style={[styles.metaSub, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
                  আনুমানিক {toBengaliDigits(distanceKm)} কিলোমিটার ({directionBn})
                </Text>
              </View>
            </View>
            {Platform.OS !== 'web' ? (
              <Pressable
                onPress={() => void handleRequestGps()}
                accessibilityRole="button"
                accessibilityLabel="জিপিএস দিয়ে অবস্থান নিন"
                style={[styles.gpsBtn, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.gpsBtnText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  জিপিএস নিন
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {gpsStatus ? <NoticeBanner variant="info" message={gpsStatus} /> : null}

        {!sensorAvailable ? (
          <NoticeBanner
            variant="info"
            message={
              Platform.OS === 'web'
                ? 'ব্রাউজার প্রিভিউতে লাইভ কম্পাস সেন্সর উপলব্ধ নয়; উত্তর দিকে মুখ করে ডায়ালের কাঁটা অনুযায়ী দিক নির্ধারণ করুন।'
                : 'ডিভাইসে কম্পাস সেন্সর পাওয়া যায়নি; উত্তর দিক থেকে প্রদর্শিত কোণ অনুসরণ করুন।'
            }
          />
        ) : sensorSource === 'magnetometer' ? (
          <NoticeBanner
            variant="info"
            message="আরও স্থিতিশীল দিকনির্দেশের জন্য অবস্থান (লোকেশন) অনুমতি দিলে ট্রু-নর্থ ফিউশন কম্পাস সক্রিয় হবে।"
          />
        ) : null}

        {/* Plain Divided Calibration Guidance (no boxed card clutter) */}
        <View style={[styles.tipsBlock, { borderTopColor: theme.border }]}>
          <Text style={[styles.tipsHeading, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliBold }]}>
            সঠিক দিক পাওয়ার নিয়ম
          </Text>
          {CALIBRATION_TIPS.map((tip) => (
            <Text
              key={tip}
              style={[styles.tipLine, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}
            >
              • {tip}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: SPACING.xxxl },
  heroCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  archHeader: {
    width: '100%',
    height: 78,
    marginBottom: -SPACING.sm,
  },
  readoutBlock: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.xs + 2,
  },
  degreeBig: {
    fontSize: 32,
    lineHeight: 42,
    textAlign: 'center',
  },
  bearingSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  statusBadge: {
    minHeight: 34,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  statusBadgeText: {
    fontSize: 13,
    lineHeight: 19,
  },
  metaCard: {
    borderWidth: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  metaRow: {
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  metaLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  metaTextCol: {
    flex: 1,
    gap: 2,
  },
  metaTitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  metaSub: {
    fontSize: 12,
    lineHeight: 19,
  },
  gpsBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.sm,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gpsBtnText: {
    fontSize: 12,
    lineHeight: 18,
  },
  tipsBlock: {
    borderTopWidth: 1,
    paddingTop: SPACING.md,
    gap: SPACING.xs + 2,
  },
  tipsHeading: {
    fontSize: 14,
    lineHeight: 21,
  },
  tipLine: {
    fontSize: 13,
    lineHeight: 21,
  },
});

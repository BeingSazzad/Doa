import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronRight, Compass, MapPin } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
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
  computeTiltCompensatedHeading,
  formatTurnInstructionBn,
  getCompassDirectionBn,
  shortestAngleDelta,
  smoothHeadingDegrees,
  type Vector3D,
} from '../../src/utils/qiblaGeometry';

export default function QiblaDirectionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const prefs = useAppStore((s) => s.snapshot?.userPreferences);

  const [headingDeg, setHeadingDeg] = useState<number | null>(null);
  const [sensorSource, setSensorSource] = useState<'heading' | 'fusion' | 'magnetometer' | 'static'>('static');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [liveCoords, setLiveCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const headingSmoothRef = useRef<number | null>(null);
  const latestAccelRef = useRef<Vector3D | null>(null);
  const wasAlignedRef = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let cancelled = false;
    let headingSub: { remove: () => void } | null = null;
    let accelSub: { remove: () => void } | null = null;
    let magSub: { remove: () => void } | null = null;

    void (async () => {
      // 1. If OS location permission is already granted, use Location fused True-North heading
      try {
        const Location = await import('expo-location');
        const perm = await Location.getForegroundPermissionsAsync();
        if (!cancelled && perm.status === 'granted') {
          headingSub = await Location.watchHeadingAsync((data) => {
            if (cancelled) return;
            const rawHeading = data.trueHeading >= 0 ? data.trueHeading : data.magHeading;
            if (typeof rawHeading !== 'number' || Number.isNaN(rawHeading)) return;
            const smoothed = smoothHeadingDegrees(headingSmoothRef.current, rawHeading);
            headingSmoothRef.current = smoothed;
            setSensorSource('heading');
            setHeadingDeg(Math.round(smoothed));
          });
          return;
        }
      } catch {
        // Fall through to permission-free hardware sensor fusion
      }

      // 2. Permission-free 3D tilt-compensated compass fusion via Accelerometer + Magnetometer
      try {
        const { Accelerometer, Magnetometer } = await import('expo-sensors');
        const magAvail = await Magnetometer.isAvailableAsync();
        if (cancelled || !magAvail) return;

        const accelAvail = await Accelerometer.isAvailableAsync().catch(() => false);
        if (accelAvail) {
          Accelerometer.setUpdateInterval(120);
          accelSub = Accelerometer.addListener((acc) => {
            if (!cancelled) {
              latestAccelRef.current = { x: acc.x, y: acc.y, z: acc.z };
            }
          });
        }

        Magnetometer.setUpdateInterval(120);
        magSub = Magnetometer.addListener((mag) => {
          if (cancelled) return;
          const acc = latestAccelRef.current;
          let angle: number | null = null;

          if (acc) {
            angle = computeTiltCompensatedHeading(acc, mag, Platform.OS === 'ios');
            if (angle !== null) {
              setSensorSource('fusion');
            }
          }
          if (angle === null) {
            angle = Math.atan2(-mag.x, mag.y) * (180 / Math.PI);
            setSensorSource('magnetometer');
          }

          const smoothed = smoothHeadingDegrees(headingSmoothRef.current, angle);
          headingSmoothRef.current = smoothed;
          setHeadingDeg(Math.round(smoothed));
        });
      } catch {
        if (!cancelled) {
          setSensorSource('static');
        }
      }
    })();

    return () => {
      cancelled = true;
      headingSub?.remove();
      accelSub?.remove();
      magSub?.remove();
    };
  }, [liveCoords]);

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
        setGpsStatus('অবস্থানের অনুমতি মেলেনি; জেলা অনুযায়ী কোণ দেখানো হচ্ছে।');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLiveCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setGpsStatus('জিপিএস অনুযায়ী কিবলা কোণ হালনাগাদ হয়েছে।');
    } catch {
      setGpsStatus('জিপিএস পাওয়া যায়নি; নির্বাচিত জেলা অনুযায়ী কোণ প্রদর্শিত হচ্ছে।');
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
                  ? `${formatTurnInstructionBn(deltaFromAhead)} • ${toBengaliDigits(headingDeg)}°`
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

        {/* Clean Unboxed Footer Metadata + Calibration Note */}
        <View style={[styles.footerStrip, { borderTopColor: theme.border }]}>
          <Pressable
            onPress={() => router.push('/settings/personalization')}
            accessibilityRole="button"
            style={styles.locationRow}
          >
            <MapPin size={15} color={theme.primary} />
            <Text
              numberOfLines={1}
              style={[styles.locationSummary, { color: theme.textPrimary, fontFamily: FONT_FAMILIES.bengaliMedium }]}
            >
              {liveCoords ? 'বর্তমান জিপিএস অবস্থান' : cityBn} • কাবা থেকে {toBengaliDigits(distanceKm)} কিমি
            </Text>
            {Platform.OS !== 'web' ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  void handleRequestGps();
                }}
                accessibilityRole="button"
                style={[styles.gpsPill, { backgroundColor: theme.surfaceSubtle }]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.gpsPillText, { color: theme.primary, fontFamily: FONT_FAMILIES.bengaliSemiBold }]}
                >
                  জিপিএস
                </Text>
              </Pressable>
            ) : (
              <ChevronRight size={16} color={theme.textMuted} />
            )}
          </Pressable>

          <Text style={[styles.tipLine, { color: theme.textSecondary, fontFamily: FONT_FAMILIES.bengaliRegular }]}>
            {gpsStatus ??
              (sensorSource === 'heading' || sensorSource === 'fusion' || sensorSource === 'magnetometer'
                ? 'সঠিক দিক পেতে ফোনটি চুম্বক-ধাতব বস্তু থেকে দূরে রাখুন ও ইংরেজি ৮ (∞) আকারে ঘোরান।'
                : 'ব্রাউজার প্রিভিউতে কম্পাস সেন্সর বন্ধ থাকে; মোবাইল অ্যাপে ঘোরানোর সাথে কাঁটা স্বয়ংক্রিয়ভাবে দিক দেখাবে।')}
          </Text>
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
  footerStrip: {
    borderTopWidth: 1,
    paddingTop: SPACING.md,
    gap: SPACING.xs + 2,
  },
  locationRow: {
    minHeight: MIN_TOUCH_TARGET - 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  locationSummary: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  gpsPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.full,
  },
  gpsPillText: {
    fontSize: 12,
    lineHeight: 16,
  },
  tipLine: {
    fontSize: 12,
    lineHeight: 20,
  },
});

import { toBengaliDigits } from './bengali';

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;
const EARTH_RADIUS_KM = 6371;

const DIRECTIONS_16_BN = [
  'উত্তর',
  'উত্তর-উত্তর-পূর্ব',
  'উত্তর-পূর্ব',
  'পূর্ব-উত্তর-পূর্ব',
  'পূর্ব',
  'পূর্ব-দক্ষিণ-পূর্ব',
  'দক্ষিণ-পূর্ব',
  'দক্ষিণ-দক্ষিণ-পূর্ব',
  'দক্ষিণ',
  'দক্ষিণ-দক্ষিণ-পশ্চিম',
  'দক্ষিণ-পশ্চিম',
  'পশ্চিম-দক্ষিণ-পশ্চিম',
  'পশ্চিম',
  'পশ্চিম-উত্তর-পশ্চিম',
  'উত্তর-পশ্চিম',
  'উত্তর-উত্তর-পশ্চিম',
] as const;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function normalizeDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Shortest signed angular delta in (-180, 180]. */
export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  const diff = normalizeDegrees(toDeg - fromDeg);
  return diff > 180 ? diff - 360 : diff;
}

/** Smooth heading angle along shortest circular arc. */
export function smoothHeadingDegrees(prevDeg: number | null, nextDeg: number, alpha = 0.25): number {
  const normalizedNext = normalizeDegrees(nextDeg);
  if (prevDeg === null) return normalizedNext;
  const delta = shortestAngleDelta(prevDeg, normalizedNext);
  return normalizeDegrees(prevDeg + delta * alpha);
}

/** Great-circle distance to the Holy Kaaba in kilometers. */
export function computeDistanceToKaabaKm(latitude: number, longitude: number): number {
  const dLat = toRadians(KAABA_LAT - latitude);
  const dLng = toRadians(KAABA_LNG - longitude);
  const lat1 = toRadians(latitude);
  const lat2 = toRadians(KAABA_LAT);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export function getCompassDirectionBn(degrees: number): string {
  const normalized = normalizeDegrees(degrees);
  const idx = Math.round(normalized / 22.5) % 16;
  return DIRECTIONS_16_BN[idx];
}

export function formatTurnInstructionBn(deltaFromAheadDeg: number, toleranceDeg = 5): string {
  const rounded = Math.round(deltaFromAheadDeg);
  if (Math.abs(rounded) <= toleranceDeg) {
    return 'কিবলামুখী সঠিক আছে';
  }
  if (rounded > 0) {
    return `${toBengaliDigits(rounded)}° ডানে ঘুরুন`;
  }
  return `${toBengaliDigits(Math.abs(rounded))}° বামে ঘুরুন`;
}

export function formatCoordPairBn(latitude: number, longitude: number): string {
  const latDir = latitude >= 0 ? 'উত্তর' : 'দক্ষিণ';
  const lngDir = longitude >= 0 ? 'পূর্ব' : 'পশ্চিম';
  const latStr = toBengaliDigits(Math.abs(latitude).toFixed(2));
  const lngStr = toBengaliDigits(Math.abs(longitude).toFixed(2));
  return `${latStr}° ${latDir}, ${lngStr}° ${lngDir}`;
}

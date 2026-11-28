import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan';
import type { UserPreferences } from '../types/domain';
import { toBengaliDigits } from '../utils/bengali';

export interface PrayerTimesSnapshot {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  suhoorEnd: Date;
  iftar: Date;
  lastThirdOfNight: Date;
  middleOfNight: Date;
  nextPrayerNameBn: string;
  nextPrayerTime: Date;
  countdownLabelBn: string;
  methodLabelBn: string;
  qiblaBearingDegrees: number;
}

const METHOD_LABELS: Record<UserPreferences['prayerCalculationMethod'], string> = {
  Karachi: 'ইসলামিক সায়েন্সেস ইউনিভার্সিটি, করাচি (বাংলাদেশে প্রচলিত)',
  MuslimWorldLeague: 'মুসলিম ওয়ার্ল্ড লীগ (MWL)',
  UmmAlQura: 'উম্মুল কুরা, মক্কা',
  Egyptian: 'মিশরীয় জেনারেল অথরিটি',
};

export function calculatePrayerTimesForLocation(
  prefs: Pick<
    UserPreferences,
    'latitude' | 'longitude' | 'prayerCalculationMethod' | 'prayerMadhhab'
  >,
  now: Date = new Date()
): PrayerTimesSnapshot {
  const coordinates = new Coordinates(prefs.latitude, prefs.longitude);

  let params = CalculationMethod.Karachi();
  if (prefs.prayerCalculationMethod === 'MuslimWorldLeague') {
    params = CalculationMethod.MuslimWorldLeague();
  } else if (prefs.prayerCalculationMethod === 'UmmAlQura') {
    params = CalculationMethod.UmmAlQura();
  } else if (prefs.prayerCalculationMethod === 'Egyptian') {
    params = CalculationMethod.Egyptian();
  }

  params.madhab =
    prefs.prayerMadhhab === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;

  const times = new PrayerTimes(coordinates, now, params);
  const sunnah = new SunnahTimes(times);

  const schedule: Array<{ nameBn: string; time: Date }> = [
    { nameBn: 'ফজর', time: times.fajr },
    { nameBn: 'সূর্যোদয়', time: times.sunrise },
    { nameBn: 'যোহর', time: times.dhuhr },
    { nameBn: 'আসর', time: times.asr },
    { nameBn: 'মাগরিব', time: times.maghrib },
    { nameBn: 'ইশা', time: times.isha },
  ];

  let next = schedule.find((item) => item.time.getTime() > now.getTime());
  if (!next) {
    const tomorrow = new Date(now.getTime() + 86400000);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    next = { nameBn: 'ফজর (আগামীকাল)', time: tomorrowTimes.fajr };
  }

  const diffMins = Math.max(0, Math.round((next.time.getTime() - now.getTime()) / 60000));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const countdownLabelBn =
    hrs > 0
      ? `${toBengaliDigits(hrs)} ঘণ্টা ${toBengaliDigits(mins)} মিনিট বাকি`
      : `${toBengaliDigits(mins)} মিনিট বাকি`;

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    suhoorEnd: times.fajr,
    iftar: times.maghrib,
    lastThirdOfNight: sunnah.lastThirdOfTheNight,
    middleOfNight: sunnah.middleOfTheNight,
    nextPrayerNameBn: next.nameBn,
    nextPrayerTime: next.time,
    countdownLabelBn,
    methodLabelBn: `${METHOD_LABELS[prefs.prayerCalculationMethod]} • ${
      prefs.prayerMadhhab === 'Hanafi' ? 'হানাফি আসর' : 'শাফেয়ী/জমহুর আসর'
    }`,
    qiblaBearingDegrees: Math.round(Qibla(coordinates) * 10) / 10,
  };
}

export function formatTimeBn(date: Date, timezone = 'Asia/Dhaka'): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
    return toBengaliDigits(
      formatted
        .replace('AM', 'পূর্বাহ্ণ')
        .replace('PM', 'অপরাহ্ণ')
    );
  } catch {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const period = h >= 12 ? 'অপরাহ্ণ' : 'পূর্বাহ্ণ';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${toBengaliDigits(hour12)}:${toBengaliDigits(m)} ${period}`;
  }
}

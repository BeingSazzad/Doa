import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan';
import type { UserPreferences } from '../types/domain';
import { DEFAULT_TIMEZONE, getDatePartsInTimeZone, toBengaliDigits } from '../utils/bengali';

export interface ForbiddenPrayerWindow {
  titleBn: string;
  start: Date;
  end: Date;
  noteBn: string;
}

export interface PrayerTimesSnapshot {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  suhoorEnd: Date;
  iftar: Date;
  ishraqStart: Date;
  zawalStart: Date;
  asrPreferredEnd: Date;
  lastThirdOfNight: Date;
  middleOfNight: Date;
  isFriday: boolean;
  middayNameBn: string;
  forbiddenTimes: ForbiddenPrayerWindow[];
  isForbiddenNow: boolean;
  forbiddenNoticeBn: string | null;
  currentPrayerNameBn: string;
  currentWindowEndTime: Date;
  windowEndRemainingBn: string;
  nextPrayerNameBn: string;
  nextPrayerTime: Date;
  countdownLabelBn: string;
  countdownDigitalBn: string;
  methodLabelBn: string;
  qiblaBearingDegrees: number;
}

const METHOD_LABELS: Record<UserPreferences['prayerCalculationMethod'], string> = {
  Karachi: 'করাচি পদ্ধতি (বাংলাদেশে প্রচলিত)',
  MuslimWorldLeague: 'মুসলিম ওয়ার্ল্ড লীগ (MWL)',
  UmmAlQura: 'উম্মুল কুরা, মক্কা',
  Egyptian: 'মিশরীয় জেনারেল অথরিটি',
};

export function calculatePrayerTimesForLocation(
  prefs: Pick<
    UserPreferences,
    'latitude' | 'longitude' | 'prayerCalculationMethod' | 'prayerMadhhab'
  > & { timezone?: string },
  now: Date = new Date()
): PrayerTimesSnapshot {
  const coordinates = new Coordinates(prefs.latitude, prefs.longitude);
  const timezone = prefs.timezone || DEFAULT_TIMEZONE;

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

  // Resolve calendar date in GMT+6 (or configured timezone) so OS timezone never shifts today's prayer schedule
  const { year, month, day } = getDatePartsInTimeZone(now, timezone);
  const yesterday = new Date(year, month - 1, day - 1, 12, 0, 0, 0);
  const targetDay = new Date(year, month - 1, day, 12, 0, 0, 0);
  const tomorrow = new Date(year, month - 1, day + 1, 12, 0, 0, 0);

  // On Friday the midday prayer is Jumu'ah, not Dhuhr — the whole app (schedule,
  // countdowns, notifications) must call it জুমা that day. UTC anchor keeps the
  // weekday tied to the resolved calendar date, not the runtime timezone.
  const isFriday = new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 5;
  const middayNameBn = isFriday ? 'জুমা' : 'যোহর';

  const times = new PrayerTimes(coordinates, targetDay, params);
  const sunnah = new SunnahTimes(times);
  const yesterdaySunnah = new SunnahTimes(new PrayerTimes(coordinates, yesterday, params));

  const addMinutes = (date: Date, mins: number) => new Date(date.getTime() + mins * 60000);
  const ishraqStart = addMinutes(times.sunrise, 15);
  const zawalStart = addMinutes(times.dhuhr, -10);
  const asrPreferredEnd = addMinutes(times.maghrib, -15);

  const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);

  const schedule: { nameBn: string; time: Date; isPrayer: boolean }[] = [
    { nameBn: 'ফজর', time: times.fajr, isPrayer: true },
    { nameBn: 'সূর্যোদয়', time: times.sunrise, isPrayer: false },
    { nameBn: middayNameBn, time: times.dhuhr, isPrayer: true },
    { nameBn: 'আসর', time: times.asr, isPrayer: true },
    { nameBn: 'মাগরিব', time: times.maghrib, isPrayer: true },
    { nameBn: 'ইশা', time: times.isha, isPrayer: true },
  ];

  const nextPrayerEntry =
    schedule.find((item) => item.isPrayer && item.time.getTime() > now.getTime()) ?? {
      nameBn: 'ফজর (আগামীকাল)',
      time: tomorrowTimes.fajr,
      isPrayer: true,
    };

  const nowMs = now.getTime();
  let currentPrayerNameBn = 'ইশা';
  let currentWindowEndTime = tomorrowTimes.fajr;
  let isForbiddenNow = false;
  let forbiddenNoticeBn: string | null = null;
  let windowEndRemainingBn = '';

  const formatDurationLabel = (diffSecs: number) => {
    const h = Math.floor(diffSecs / 3600);
    const m = Math.floor((diffSecs % 3600) / 60);
    return `${h > 0 ? `${toBengaliDigits(h)} ঘণ্টা ` : ''}${toBengaliDigits(m)} মিনিট বাকি`;
  };

  if (nowMs < times.fajr.getTime()) {
    if (nowMs < yesterdaySunnah.middleOfTheNight.getTime()) {
      currentPrayerNameBn = 'ইশা';
      currentWindowEndTime = yesterdaySunnah.middleOfTheNight;
    } else if (nowMs < yesterdaySunnah.lastThirdOfTheNight.getTime()) {
      currentPrayerNameBn = 'ইশার জরুরি সময়';
      currentWindowEndTime = times.fajr;
      forbiddenNoticeBn = 'সহীহ মুসলিম ৬১২ অনুযায়ী ইশার উত্তম সময় মধ্যরাতে শেষ হয়েছে; ওজর থাকলে ফজর পর্যন্ত আদায়যোগ্য।';
    } else {
      currentPrayerNameBn = 'শেষ রাত (তাহাজ্জুদ)';
      currentWindowEndTime = times.fajr;
    }
  } else if (nowMs < times.sunrise.getTime()) {
    currentPrayerNameBn = 'ফজর';
    currentWindowEndTime = times.sunrise;
  } else if (nowMs < ishraqStart.getTime()) {
    currentPrayerNameBn = 'নিষিদ্ধ সময় (সূর্যোদয়)';
    currentWindowEndTime = ishraqStart;
    isForbiddenNow = true;
    forbiddenNoticeBn = 'সূর্য পুরোপুরি ওঠা পর্যন্ত নামাজ নিষিদ্ধ (সহীহ মুসলিম ৮৩১)।';
  } else if (nowMs < zawalStart.getTime()) {
    currentPrayerNameBn = 'চাশত (সালাতুত দুহা)';
    currentWindowEndTime = zawalStart;
  } else if (nowMs < times.dhuhr.getTime()) {
    currentPrayerNameBn = 'নিষিদ্ধ সময় (যাওয়াল)';
    currentWindowEndTime = times.dhuhr;
    isForbiddenNow = true;
    forbiddenNoticeBn = 'দ্বিপ্রহরের যাওয়াল চলাকালে নামাজ নিষিদ্ধ (সহীহ মুসলিম ৮৩১)।';
  } else if (nowMs < times.asr.getTime()) {
    currentPrayerNameBn = middayNameBn;
    currentWindowEndTime = times.asr;
  } else if (nowMs < asrPreferredEnd.getTime()) {
    currentPrayerNameBn = 'আসর';
    currentWindowEndTime = asrPreferredEnd;
  } else if (nowMs < times.maghrib.getTime()) {
    currentPrayerNameBn = 'সূর্যাস্তের নিষিদ্ধ সময়';
    currentWindowEndTime = times.maghrib;
    isForbiddenNow = true;
    forbiddenNoticeBn = 'নফল নামাজ নিষিদ্ধ; আজকের আসর বাকি থাকলে ফরজ আদায় করুন।';
  } else if (nowMs < times.isha.getTime()) {
    currentPrayerNameBn = 'মাগরিব';
    currentWindowEndTime = times.isha;
  } else if (nowMs < sunnah.middleOfTheNight.getTime()) {
    currentPrayerNameBn = 'ইশা';
    currentWindowEndTime = sunnah.middleOfTheNight;
  } else if (nowMs < sunnah.lastThirdOfTheNight.getTime()) {
    currentPrayerNameBn = 'ইশার জরুরি সময় (মধ্যরাত অতিক্রান্ত)';
    currentWindowEndTime = tomorrowTimes.fajr;
    forbiddenNoticeBn = 'সহীহ মুসলিম ৬১২ অনুযায়ী ইশার উত্তম সময় মধ্যরাতে শেষ হয়েছে; ওজর থাকলে ফজর পর্যন্ত আদায়যোগ্য।';
  } else {
    currentPrayerNameBn = 'শেষ রাত (তাহাজ্জুদ)';
    currentWindowEndTime = tomorrowTimes.fajr;
  }

  const endDiffSecs = Math.max(0, Math.floor((currentWindowEndTime.getTime() - nowMs) / 1000));
  const hrs = Math.floor(endDiffSecs / 3600);
  const mins = Math.floor((endDiffSecs % 3600) / 60);
  const secs = endDiffSecs % 60;

  const pad2 = (n: number) => toBengaliDigits(String(n).padStart(2, '0'));
  const countdownDigitalBn = `${pad2(hrs)} : ${pad2(mins)} : ${pad2(secs)}`;
  windowEndRemainingBn = isForbiddenNow
    ? `${currentPrayerNameBn} শেষ হতে ${formatDurationLabel(endDiffSecs)}`
    : currentPrayerNameBn === 'ইশা'
      ? `ইশার উত্তম সময় (মধ্যরাত) শেষ হতে ${formatDurationLabel(endDiffSecs)}`
      : currentPrayerNameBn.startsWith('ইশার জরুরি')
        ? `ফজর শুরু (সর্বশেষ সীমা) হতে ${formatDurationLabel(endDiffSecs)}`
        : nowMs >= ishraqStart.getTime() && nowMs < zawalStart.getTime()
          ? `যাওয়াল শুরুর আগে দুহার সময় ${formatDurationLabel(endDiffSecs)}`
          : `${currentPrayerNameBn} ওয়াক্তের বৈধ সময় শেষ হতে ${formatDurationLabel(endDiffSecs)}`;

  const startDiffMins = Math.max(0, Math.round((nextPrayerEntry.time.getTime() - nowMs) / 60000));
  const sHrs = Math.floor(startDiffMins / 60);
  const sMins = startDiffMins % 60;
  const countdownLabelBn =
    sHrs > 0
      ? `${toBengaliDigits(sHrs)} ঘণ্টা ${toBengaliDigits(sMins)} মিনিট বাকি`
      : `${toBengaliDigits(sMins)} মিনিট বাকি`;

  const forbiddenTimes: ForbiddenPrayerWindow[] = [
    {
      titleBn: 'সূর্যোদয়ের সময়',
      start: times.sunrise,
      end: ishraqStart,
      noteBn: 'সূর্য ওঠার পর প্রায় ১৫ মিনিট পুরোপুরি ওপরে না ওঠা পর্যন্ত।',
    },
    {
      titleBn: 'দ্বিপ্রহরের যাওয়াল',
      start: zawalStart,
      end: times.dhuhr,
      noteBn: 'সূর্য ঠিক মাথার ওপর অবস্থান করা থেকে পশ্চিমে হেলে না পড়া পর্যন্ত।',
    },
    {
      titleBn: 'সূর্যাস্তের পূর্ব মুহূর্ত',
      start: asrPreferredEnd,
      end: times.maghrib,
      noteBn: 'সূর্য হলুদ হয়ে অস্ত যাওয়া শুরু করলে (নফল নামাজ নিষিদ্ধ)।',
    },
  ];

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    suhoorEnd: times.fajr,
    iftar: times.maghrib,
    ishraqStart,
    zawalStart,
    asrPreferredEnd,
    lastThirdOfNight: sunnah.lastThirdOfTheNight,
    middleOfNight: sunnah.middleOfTheNight,
    isFriday,
    middayNameBn,
    forbiddenTimes,
    isForbiddenNow,
    forbiddenNoticeBn,
    currentPrayerNameBn,
    currentWindowEndTime,
    windowEndRemainingBn,
    nextPrayerNameBn: nextPrayerEntry.nameBn,
    nextPrayerTime: nextPrayerEntry.time,
    countdownLabelBn,
    countdownDigitalBn,
    methodLabelBn: `${METHOD_LABELS[prefs.prayerCalculationMethod]} • ${
      prefs.prayerMadhhab === 'Hanafi' ? 'হানাফি আসর' : 'শাফেয়ী/জমহুর আসর'
    }`,
    qiblaBearingDegrees: Math.round(Qibla(coordinates) * 10) / 10,
  };
}

export function getPeriodLabelBn(hour24: number, minute = 0): string {
  if (hour24 >= 4 && hour24 < 6) return 'ভোর';
  if (hour24 >= 6 && hour24 < 12) return 'সকাল';
  if (hour24 >= 12 && hour24 < 15) return 'দুপুর';
  if (hour24 >= 15 && (hour24 < 17 || (hour24 === 17 && minute < 30))) return 'বিকাল';
  if (hour24 === 17 || hour24 === 18) return 'সন্ধ্যা';
  return 'রাত';
}

export function formatTimeBn(date: Date, timezone = DEFAULT_TIMEZONE): string {
  const { hour, minute } = getDatePartsInTimeZone(date, timezone);
  const period = getPeriodLabelBn(hour, minute);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${period} ${toBengaliDigits(hour12)}:${toBengaliDigits(String(minute).padStart(2, '0'))}`;
}

export function formatTimePeriodBn(date: Date, timezone = DEFAULT_TIMEZONE): string {
  const { hour, minute } = getDatePartsInTimeZone(date, timezone);
  return getPeriodLabelBn(hour, minute);
}

export function formatCompactTimeBn(date: Date, timezone = DEFAULT_TIMEZONE): string {
  const { hour, minute } = getDatePartsInTimeZone(date, timezone);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${toBengaliDigits(hour12)}:${toBengaliDigits(String(minute).padStart(2, '0'))}`;
}

export function formatHhmm12Bn(hhmm: string): string {
  const [hhStr, mmStr] = hhmm.split(':');
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return hhmm;
  const period = getPeriodLabelBn(hh, mm);
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${period} ${toBengaliDigits(hour12)}:${toBengaliDigits(String(mm).padStart(2, '0'))}`;
}

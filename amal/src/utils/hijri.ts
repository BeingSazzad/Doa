import type { CalendarOverride, DateStatus } from '../types/domain';
import { addDaysIso, diffDaysIso, parseIsoDateLocal, toBengaliDigits, toIsoDateLocal } from './bengali';

export interface HijriDateInfo {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthNameBn: string;
  monthNameEn: string;
  formattedBn: string;
  dateStatus: DateStatus;
  dateSource: string;
}

export const HIJRI_MONTHS_BN: readonly string[] = [
  'মুহাররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জুমাদাল উলা',
  'জুমাদাস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

export const HIJRI_MONTHS_EN: readonly string[] = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Dhul Qadah',
  'Dhul Hijjah',
];

/**
 * Kuwaiti / Islamic tabular calendar conversion (astronomical mathematical baseline).
 * Always treated as 'estimated' unless matched by a confirmed local CalendarOverride.
 */
export function gregorianToTabularHijri(isoDate: string): { year: number; month: number; day: number } {
  const date = parseIsoDateLocal(isoDate) ?? new Date();
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  let jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32075;

  // Bangladesh moon-sighting typically aligns ~1 day after astronomical Umm al-Qura tabular anchor.
  // We apply a -1 day regional tabular baseline offset and explicitly mark it as 'estimated'
  // unless an official CalendarOverride confirms the exact month start.
  jd -= 1;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return {
    year: hYear,
    month: Math.min(12, Math.max(1, hMonth)),
    day: Math.min(30, Math.max(1, hDay)),
  };
}

/**
 * Converts Hijri (year, month, day) to approximate Gregorian ISO date using tabular math,
 * then applies Bangladesh override if a verified override exists for that month.
 */
export function hijriToGregorianWithOverrides(
  hijriYear: number,
  hijriMonth: number,
  hijriDay: number,
  overrides: CalendarOverride[],
  country = 'BD'
): {
  gregorianDate: string;
  saudiGregorianDate: string;
  dateStatus: DateStatus;
  dateSource: string;
} {
  // Tabular Hijri -> Julian Day
  const jdBase =
    Math.floor((11 * hijriYear + 3) / 30) +
    354 * hijriYear +
    30 * hijriMonth -
    Math.floor((hijriMonth - 1) / 2) +
    hijriDay +
    1948440 -
    385;

  const saudiIso = julianDayToIso(jdBase);
  const bdEstimatedIso = julianDayToIso(jdBase + 1);

  const override = overrides.find(
    (o) =>
      o.country === country &&
      o.hijriYear === hijriYear &&
      o.hijriMonth === hijriMonth
  );

  if (override && hijriDay <= override.monthLength) {
    return {
      gregorianDate: addDaysIso(override.gregorianStartDate, hijriDay - 1),
      saudiGregorianDate: saudiIso,
      dateStatus: override.dateStatus,
      dateSource: override.dateSource,
    };
  }

  return {
    gregorianDate: bdEstimatedIso,
    saudiGregorianDate: saudiIso,
    dateStatus: 'estimated',
    dateSource: 'গাণিতিক হিজরি হিসাব (বাংলাদেশ আনুমানিক)',
  };
}

export function getBangladeshHijriDate(
  isoDate: string,
  overrides: CalendarOverride[],
  country = 'BD'
): HijriDateInfo {
  // First check if isoDate falls inside any confirmed/estimated override month
  for (const ov of overrides) {
    if (ov.country !== country) continue;
    const diff = diffDaysIso(ov.gregorianStartDate, isoDate);
    if (diff >= 0 && diff < ov.monthLength) {
      const monthNameBn = HIJRI_MONTHS_BN[ov.hijriMonth - 1] ?? '';
      const monthNameEn = HIJRI_MONTHS_EN[ov.hijriMonth - 1] ?? '';
      const day = diff + 1;
      return {
        year: ov.hijriYear,
        month: ov.hijriMonth,
        day,
        monthNameBn,
        monthNameEn,
        formattedBn: `${toBengaliDigits(day)} ${monthNameBn} ${toBengaliDigits(ov.hijriYear)} হিজরি`,
        dateStatus: ov.dateStatus,
        dateSource: ov.dateSource,
      };
    }
  }

  const tabular = gregorianToTabularHijri(isoDate);
  const monthNameBn = HIJRI_MONTHS_BN[tabular.month - 1] ?? '';
  const monthNameEn = HIJRI_MONTHS_EN[tabular.month - 1] ?? '';
  return {
    year: tabular.year,
    month: tabular.month,
    day: tabular.day,
    monthNameBn,
    monthNameEn,
    formattedBn: `${toBengaliDigits(tabular.day)} ${monthNameBn} ${toBengaliDigits(tabular.year)} হিজরি`,
    dateStatus: 'estimated',
    dateSource: 'গাণিতিক হিজরি হিসাব (চাঁদ দেখার সাপেক্ষে পরিবর্তনশীল)',
  };
}

/**
 * Checks whether a Hijri date is strictly prohibited for fasting in Islam:
 * - 1 Shawwal (Eid al-Fitr)
 * - 10 Dhul Hijjah (Eid al-Adha)
 * - 11, 12, 13 Dhul Hijjah (Days of Tashreeq)
 */
export function isProhibitedFastingHijriDate(hijriMonth: number, hijriDay: number): {
  prohibited: boolean;
  reasonBn?: string;
} {
  if (hijriMonth === 10 && hijriDay === 1) {
    return { prohibited: true, reasonBn: '১ শাওয়াল (ঈদুল ফিতর) — এদিন রোজা রাখা হারাম।' };
  }
  if (hijriMonth === 12 && hijriDay === 10) {
    return { prohibited: true, reasonBn: '১০ জিলহজ (ঈদুল আজহা) — এদিন রোজা রাখা হারাম।' };
  }
  if (hijriMonth === 12 && (hijriDay === 11 || hijriDay === 12 || hijriDay === 13)) {
    return {
      prohibited: true,
      reasonBn: '১১–১৩ জিলহজ (আইয়ামে তাশরীক) — এ দিনগুলোতে রোজা রাখা নিষিদ্ধ।',
    };
  }
  return { prohibited: false };
}

function julianDayToIso(jd: number): string {
  const l = jd + 68569;
  const n = Math.floor((4 * l) / 146097);
  const l2 = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l2 + 1)) / 1461001);
  const l3 = l2 - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l3) / 2447);
  const day = l3 - Math.floor((2447 * j) / 80);
  const l4 = Math.floor(j / 11);
  const month = j + 2 - 12 * l4;
  const year = 100 * (n - 49) + i + l4;
  return toIsoDateLocal(new Date(year, month - 1, day, 12, 0, 0, 0));
}

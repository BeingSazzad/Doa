const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatBengaliDate(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return isoDate;
  const day = toBengaliDigits(parsed.getDate());
  const month = BENGALI_MONTHS[parsed.getMonth()] ?? '';
  const year = toBengaliDigits(parsed.getFullYear());
  return `${day} ${month} ${year}`;
}

export function getBengaliWeekday(isoDate: string): string {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return '';
  return BENGALI_WEEKDAYS[parsed.getDay()] ?? '';
}

export function parseIsoDateLocal(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export const DEFAULT_TIMEZONE = 'Asia/Dhaka';

export function getDatePartsInTimeZone(
  date: Date = new Date(),
  timezone: string = DEFAULT_TIMEZONE
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  if (timezone === 'Asia/Dhaka') {
    const shifted = new Date(date.getTime() + 6 * 3600000);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds(),
    };
  }
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return {
      year: get('year'),
      month: get('month'),
      day: get('day'),
      hour: get('hour') % 24,
      minute: get('minute'),
      second: get('second'),
    };
  } catch {
    const shifted = new Date(date.getTime() + 6 * 3600000);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds(),
    };
  }
}

export function toIsoDateInTimeZone(
  date: Date = new Date(),
  timezone: string = DEFAULT_TIMEZONE
): string {
  const { year, month, day } = getDatePartsInTimeZone(date, timezone);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function toIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const date = parseIsoDateLocal(isoDate);
  if (!date) return isoDate;
  date.setDate(date.getDate() + days);
  return toIsoDateLocal(date);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const from = parseIsoDateLocal(fromIso);
  const to = parseIsoDateLocal(toIso);
  if (!from || !to) return 0;
  const msPerDay = 86400000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function formatCountdownBn(daysRemaining: number): string {
  if (daysRemaining < 0) {
    return `${toBengaliDigits(Math.abs(daysRemaining))} দিন আগে`;
  }
  if (daysRemaining === 0) return 'আজ';
  if (daysRemaining === 1) return 'আগামীকাল';
  return `${toBengaliDigits(daysRemaining)} দিন বাকি`;
}

export function formatDurationMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const mStr = String(mins).padStart(1, '0');
  const sStr = String(secs).padStart(2, '0');
  return `${mStr}:${sStr}`;
}

import { FASTING_RULES } from '../src/content';
import {
  countUniqueCompletedFastDates,
  generateUpcomingFastingOccurrences,
  getEligibleDatesForFlexibleRule,
  remapPlansForCalendarOverride,
} from '../src/services/FastingCalendarService';
import type { CalendarOverride, UserFastingPlan } from '../src/types/domain';
import { getBangladeshHijriDate, isProhibitedFastingHijriDate } from '../src/utils/hijri';

describe('Bangladesh Hijri Calendar & Fasting Rules', () => {
  test('blocks prohibited Islamic fasting dates (1 Shawwal, 10-13 Dhul Hijjah)', () => {
    expect(isProhibitedFastingHijriDate(10, 1).prohibited).toBe(true);
    expect(isProhibitedFastingHijriDate(12, 10).prohibited).toBe(true);
    expect(isProhibitedFastingHijriDate(12, 11).prohibited).toBe(true);
    expect(isProhibitedFastingHijriDate(12, 12).prohibited).toBe(true);
    expect(isProhibitedFastingHijriDate(12, 13).prohibited).toBe(true);

    expect(isProhibitedFastingHijriDate(12, 9).prohibited).toBe(false); // Arafah
    expect(isProhibitedFastingHijriDate(1, 10).prohibited).toBe(false); // Ashura
  });

  test('upcoming fasting occurrences are chronological and exclude prohibited Hijri dates', () => {
    const occurrences = generateUpcomingFastingOccurrences(
      FASTING_RULES,
      [],
      '2026-03-01',
      180,
      'BD',
      'Asia/Dhaka'
    );

    expect(occurrences.length).toBeGreaterThan(10);
    expect(occurrences.some((item) => item.rule.id === 'fast-dawud')).toBe(false);
    for (let i = 1; i < occurrences.length; i++) {
      expect(
        occurrences[i].occurrence.localGregorianDate >=
          occurrences[i - 1].occurrence.localGregorianDate
      ).toBe(true);
    }

    for (const item of occurrences) {
      const check = isProhibitedFastingHijriDate(
        item.occurrence.hijriMonth,
        item.occurrence.hijriDay
      );
      expect(check.prohibited).toBe(false);
    }
  });

  test('Shawwal flexible dates exclude 1 Shawwal Eid al-Fitr', () => {
    const shawwalRule = FASTING_RULES.find((r) => r.id === 'fast-shawwal-6')!;
    const eligible = getEligibleDatesForFlexibleRule(shawwalRule, [], '2026-03-01', 'BD');
    expect(eligible.length).toBeGreaterThanOrEqual(28);
    for (const d of eligible) {
      const h = getBangladeshHijriDate(d.isoDate, [], 'BD');
      expect(h.month).toBe(10);
      expect(h.day).not.toBe(1);
    }
  });

  test('calendar override updates Bangladesh Hijri status and shifts active fasting plans', () => {
    const override: CalendarOverride = {
      id: 'ov-bd-1447-12',
      country: 'BD',
      hijriYear: 1447,
      hijriMonth: 12,
      gregorianStartDate: '2026-05-19',
      monthLength: 29,
      dateStatus: 'confirmed',
      dateSource: 'ইসলামিক ফাউন্ডেশন বাংলাদেশ',
      updatedAt: '2026-05-18T12:00:00.000Z',
    };

    const h = getBangladeshHijriDate('2026-05-27', [override], 'BD');
    expect(h.month).toBe(12);
    expect(h.day).toBe(9);
    expect(h.dateStatus).toBe('confirmed');

    const plans: UserFastingPlan[] = [
      {
        id: 'p-arafah',
        fastingRuleId: 'fast-arafah',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-05-26'],
        targetDate: '2026-05-26',
        status: 'upcoming',
        reminderSettings: {
          twoDaysBefore: true,
          oneDayBefore: true,
          sevenDaysBefore: false,
          suhoorReminder: false,
          fajrReminder: false,
          iftarReminder: false,
          postIftarCompletionPrompt: false,
        },
        notes: null,
        completedAt: null,
        createdAt: '2026-05-01T00:00:00.000Z',
        updatedAt: '2026-05-01T00:00:00.000Z',
      },
    ];

    const remapped = remapPlansForCalendarOverride(plans, FASTING_RULES, override, [override]);
    expect(remapped.changedPlanIds).toContain('p-arafah');
    expect(remapped.updatedPlans[0].targetDate).toBe('2026-05-27');
  });

  test('fasting history counts unique completed calendar dates when fasts overlap', () => {
    const baseReminder = {
      twoDaysBefore: true,
      oneDayBefore: true,
      sevenDaysBefore: false,
      suhoorReminder: false,
      fajrReminder: false,
      iftarReminder: false,
      postIftarCompletionPrompt: false,
    };
    const plans: UserFastingPlan[] = [
      {
        id: 'p1',
        fastingRuleId: 'fast-monday',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-11-23'],
        targetDate: '2026-11-23',
        status: 'completed',
        reminderSettings: baseReminder,
        notes: null,
        completedAt: '2026-11-23T12:00:00.000Z',
        createdAt: '2026-11-20T00:00:00.000Z',
        updatedAt: '2026-11-23T12:00:00.000Z',
      },
      {
        id: 'p2',
        fastingRuleId: 'fast-ayyam-al-bid',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-11-23'],
        targetDate: '2026-11-23',
        status: 'completed',
        reminderSettings: baseReminder,
        notes: null,
        completedAt: '2026-11-23T12:00:00.000Z',
        createdAt: '2026-11-20T00:00:00.000Z',
        updatedAt: '2026-11-23T12:00:00.000Z',
      },
    ];

    expect(countUniqueCompletedFastDates(plans)).toBe(1);
  });

  test('calendar override preserves specific Hijri day on multi-day rules such as 10 Muharram Ashura', () => {
    const ashuraRule = FASTING_RULES.find((r) => r.id === 'fast-ashura')!;
    const preOccs = generateUpcomingFastingOccurrences([ashuraRule], [], '2026-06-01', 45, 'BD');
    const tenthPre = preOccs.find((o) => o.occurrence.hijriDay === 10)!;
    expect(tenthPre).toBeDefined();

    const muharramOverride: CalendarOverride = {
      id: `ov-bd-${tenthPre.occurrence.hijriYear}-1`,
      country: 'BD',
      hijriYear: tenthPre.occurrence.hijriYear,
      hijriMonth: 1,
      gregorianStartDate: '2026-06-18',
      monthLength: 30,
      dateStatus: 'confirmed',
      dateSource: 'ইসলামিক ফাউন্ডেশন বাংলাদেশ',
      updatedAt: '2026-06-17T12:00:00.000Z',
    };
    const remapped = remapPlansForCalendarOverride(
      [
        {
          id: 'p-ashura-10',
          fastingRuleId: 'fast-ashura',
          occurrenceId: tenthPre.occurrence.id,
          recurringMode: 'single',
          selectedDates: [tenthPre.occurrence.localGregorianDate],
          targetDate: tenthPre.occurrence.localGregorianDate,
          status: 'upcoming',
          reminderSettings: {
            twoDaysBefore: true,
            oneDayBefore: true,
            sevenDaysBefore: false,
            suhoorReminder: false,
            fajrReminder: false,
            iftarReminder: false,
            postIftarCompletionPrompt: false,
          },
          notes: null,
          completedAt: null,
          createdAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-06-01T00:00:00.000Z',
        },
      ],
      FASTING_RULES,
      muharramOverride,
      [muharramOverride]
    );
    const updatedHijri = getBangladeshHijriDate(remapped.updatedPlans[0].targetDate, [muharramOverride], 'BD');
    expect(updatedHijri.month).toBe(1);
    expect(updatedHijri.day).toBe(10);
  });
});

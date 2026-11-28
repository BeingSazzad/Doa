import type {
  CalendarOverride,
  DateStatus,
  FastingOccurrence,
  FastingRule,
  UserFastingPlan,
} from '../types/domain';
import { addDaysIso, diffDaysIso, parseIsoDateLocal, toBengaliDigits, toIsoDateInTimeZone } from '../utils/bengali';
import {
  getBangladeshHijriDate,
  HIJRI_MONTHS_BN,
  isProhibitedFastingHijriDate,
} from '../utils/hijri';

export interface UpcomingFastingItem {
  occurrence: FastingOccurrence;
  rule: FastingRule;
  daysRemaining: number;
}

/**
 * Generates chronological eligible fasting occurrences for the next `horizonDays` days
 * using Bangladesh Hijri calendar + overrides, strictly excluding prohibited dates.
 */
export function generateUpcomingFastingOccurrences(
  rules: FastingRule[],
  overrides: CalendarOverride[],
  fromIso?: string,
  horizonDays = 120,
  country = 'BD',
  timezone = 'Asia/Dhaka'
): UpcomingFastingItem[] {
  const startIso = fromIso ?? toIsoDateInTimeZone(new Date(), timezone);
  const results: UpcomingFastingItem[] = [];

  for (let offset = 0; offset <= horizonDays; offset++) {
    const isoDate = addDaysIso(startIso, offset);
    const parsed = parseIsoDateLocal(isoDate);
    if (!parsed) continue;
    const weekday = parsed.getDay();
    const bdHijri = getBangladeshHijriDate(isoDate, overrides, country);

    const prohibited = isProhibitedFastingHijriDate(bdHijri.month, bdHijri.day);
    if (prohibited.prohibited) {
      continue;
    }

    // Saudi estimate comparison (~1 day earlier when BD is estimated)
    const saudiHijri = getBangladeshHijriDate(addDaysIso(isoDate, 1), [], 'SA');
    const saudiLabel =
      saudiHijri.month === bdHijri.month && saudiHijri.day === bdHijri.day
        ? null
        : addDaysIso(isoDate, -1);

    for (const rule of rules) {
      let matches = false;

      if (rule.ruleType === 'weekly_recurring') {
        matches = rule.weekdays.includes(weekday);
      } else if (rule.ruleType === 'monthly_recurring') {
        matches = rule.hijriDays.includes(bdHijri.day);
      } else if (rule.ruleType === 'single_date' || rule.ruleType === 'multi_date_fixed') {
        matches =
          rule.hijriMonth === bdHijri.month && rule.hijriDays.includes(bdHijri.day);
      } else if (rule.ruleType === 'flexible_monthly') {
        // Show the first eligible day of the target Hijri month (and next 3 upcoming days if currently inside that month)
        if (rule.hijriMonth === bdHijri.month) {
          if (bdHijri.day <= 7 || offset <= 14) {
            matches = true;
          }
        }
      } else if (rule.ruleType === 'alternate_day') {
        // Sawm Dawud is a deliberate lifelong alternating cadence — only generate dates when queried explicitly for that rule, never flood general Upcoming feed
        if (rules.length === 1 && offset >= 1 && offset <= 14 && offset % 2 === 1) {
          matches = true;
        }
      }

      if (!matches) continue;

      const hijriDateLabel = `${toBengaliDigits(bdHijri.day)} ${
        HIJRI_MONTHS_BN[bdHijri.month - 1] ?? ''
      } ${toBengaliDigits(bdHijri.year)} হিজরি`;

      const occurrence: FastingOccurrence = {
        id: `occ-${rule.id}-${isoDate}`,
        fastingRuleId: rule.id,
        hijriYear: bdHijri.year,
        hijriMonth: bdHijri.month,
        hijriDay: bdHijri.day,
        hijriDateLabel,
        localGregorianDate: isoDate,
        saudiGregorianDate: rule.hijriMonth === 12 ? saudiLabel : null,
        country,
        timezone,
        dateStatus: bdHijri.dateStatus,
        dateSource: bdHijri.dateSource,
        calendarVersion: 'bd-hijri-v1',
      };

      results.push({
        occurrence,
        rule,
        daysRemaining: diffDaysIso(startIso, isoDate),
      });
    }
  }

  return results.sort((a, b) =>
    a.occurrence.localGregorianDate.localeCompare(b.occurrence.localGregorianDate)
  );
}

/**
 * Computes eligible selectable dates for a flexible monthly fast (e.g., Shawwal 6 days)
 * excluding prohibited dates like 1 Shawwal.
 */
export function getEligibleDatesForFlexibleRule(
  rule: FastingRule,
  overrides: CalendarOverride[],
  fromIso: string = toIsoDateInTimeZone(new Date(), 'Asia/Dhaka'),
  country = 'BD'
): { isoDate: string; hijriLabel: string; dateStatus: DateStatus }[] {
  const items: { isoDate: string; hijriLabel: string; dateStatus: DateStatus }[] = [];
  for (let offset = 0; offset <= 365; offset++) {
    const isoDate = addDaysIso(fromIso, offset);
    const hijri = getBangladeshHijriDate(isoDate, overrides, country);
    if (rule.hijriMonth && hijri.month !== rule.hijriMonth) {
      if (items.length > 0) break; // Finished the target month
      continue;
    }
    if (isProhibitedFastingHijriDate(hijri.month, hijri.day).prohibited) {
      continue;
    }
    items.push({
      isoDate,
      hijriLabel: `${toBengaliDigits(hijri.day)} ${hijri.monthNameBn}`,
      dateStatus: hijri.dateStatus,
    });
    if (!rule.hijriMonth && items.length >= 15) break;
  }
  return items;
}

/**
 * Counts unique completed fasting calendar dates so overlapping Sunnah intentions
 * on the same day never double-count total fasts in Fasting History.
 */
export function countUniqueCompletedFastDates(plans: UserFastingPlan[]): number {
  const uniqueDates = new Set<string>();
  for (const plan of plans) {
    if (plan.status === 'completed') {
      uniqueDates.add(plan.targetDate);
    }
  }
  return uniqueDates.size;
}

/**
 * Recalculates active planned dates when a Bangladesh Hijri month override changes,
 * preserving each plan's specific Hijri day-of-month (even for multi-day or monthly rules).
 */
export function remapPlansForCalendarOverride(
  plans: UserFastingPlan[],
  rules: FastingRule[],
  override: CalendarOverride,
  allOverrides: CalendarOverride[]
): { updatedPlans: UserFastingPlan[]; changedPlanIds: string[] } {
  const ruleMap = new Map(rules.map((r) => [r.id, r]));
  const priorOverrides = allOverrides.filter(
    (o) =>
      !(
        o.country === override.country &&
        o.hijriYear === override.hijriYear &&
        o.hijriMonth === override.hijriMonth
      )
  );
  const changedPlanIds: string[] = [];

  const updatedPlans = plans.map((plan) => {
    if (plan.status === 'completed' || plan.status === 'skipped' || plan.status === 'cancelled') {
      return plan;
    }
    const rule = ruleMap.get(plan.fastingRuleId);
    if (!rule) return plan;

    // Weekly and alternate-day plans anchor to weekday / interval, not Hijri day-of-month
    if (rule.ruleType === 'weekly_recurring' || rule.ruleType === 'alternate_day') {
      return plan;
    }

    const oldHijri = getBangladeshHijriDate(plan.targetDate, priorOverrides, override.country);
    if (oldHijri.year !== override.hijriYear || oldHijri.month !== override.hijriMonth) {
      return plan;
    }

    const targetDay =
      rule.hijriDays.length === 1
        ? rule.hijriDays[0]
        : oldHijri.day;
    if (!targetDay || targetDay > override.monthLength) return plan;

    const newDate = addDaysIso(override.gregorianStartDate, targetDay - 1);
    const hijriCheck = getBangladeshHijriDate(newDate, allOverrides, override.country);
    if (isProhibitedFastingHijriDate(hijriCheck.month, hijriCheck.day).prohibited) {
      return plan;
    }

    if (newDate !== plan.targetDate) {
      changedPlanIds.push(plan.id);
      return {
        ...plan,
        targetDate: newDate,
        selectedDates: [newDate],
        updatedAt: new Date().toISOString(),
      };
    }
    return plan;
  });

  return { updatedPlans, changedPlanIds };
}

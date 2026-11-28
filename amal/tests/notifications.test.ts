import { FASTING_RULES } from '../src/content';
import { DEFAULT_USER_PREFERENCES } from '../src/database/defaults';
import { buildConsolidatedFastingReminders } from '../src/services/NotificationService';
import type { UserFastingPlan } from '../src/types/domain';

describe('Smart Fasting Reminder Planner', () => {
  const defaultReminders = {
    twoDaysBefore: true,
    oneDayBefore: true,
    sevenDaysBefore: false,
    suhoorReminder: false,
    fajrReminder: false,
    iftarReminder: false,
    postIftarCompletionPrompt: false,
  };

  test('schedules 2-day and 1-day reminders in the future and skips past dates', () => {
    const now = new Date(2026, 10, 20, 10, 0, 0); // 2026-11-20 10:00
    const plans: UserFastingPlan[] = [
      {
        id: 'plan-1',
        fastingRuleId: 'fast-monday',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-11-23'],
        targetDate: '2026-11-23',
        status: 'upcoming',
        reminderSettings: defaultReminders,
        notes: null,
        completedAt: null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ];

    const reminders = buildConsolidatedFastingReminders(
      plans,
      FASTING_RULES,
      DEFAULT_USER_PREFERENCES,
      now
    );

    expect(reminders).toHaveLength(2);
    expect(reminders.map((r) => r.offsetDays).sort()).toEqual([1, 2]);
    for (const r of reminders) {
      expect(r.triggerDate.getTime()).toBeGreaterThan(now.getTime());
    }
  });

  test('consolidates overlapping fasting plans on the same date into non-duplicate reminders', () => {
    const now = new Date(2026, 10, 20, 10, 0, 0);
    const plans: UserFastingPlan[] = [
      {
        id: 'plan-mon',
        fastingRuleId: 'fast-monday',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-11-23'],
        targetDate: '2026-11-23',
        status: 'upcoming',
        reminderSettings: defaultReminders,
        notes: null,
        completedAt: null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      {
        id: 'plan-bid',
        fastingRuleId: 'fast-ayyam-al-bid',
        occurrenceId: null,
        recurringMode: 'single',
        selectedDates: ['2026-11-23'],
        targetDate: '2026-11-23',
        status: 'upcoming',
        reminderSettings: defaultReminders,
        notes: null,
        completedAt: null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ];

    const reminders = buildConsolidatedFastingReminders(
      plans,
      FASTING_RULES,
      DEFAULT_USER_PREFERENCES,
      now
    );

    // Still 2 notifications total (consolidated 2-day and 1-day), NOT 4!
    expect(reminders).toHaveLength(2);
    expect(reminders[0].body).toContain('সোমবারের সুন্নাহ রোজা');
    expect(reminders[0].body).toContain('আইয়ামে বীজের রোজা');
  });
});

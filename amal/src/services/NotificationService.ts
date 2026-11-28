import { Platform } from 'react-native';
import type {
  DailyRoutine,
  FastingRule,
  ScheduledNotificationRecord,
  UserFastingPlan,
  UserPreferences,
} from '../types/domain';
import { addDaysIso, parseIsoDateLocal, toBengaliDigits, toIsoDateInTimeZone } from '../utils/bengali';
import { calculatePrayerTimesForLocation } from './PrayerTimeService';

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

let handlerConfigured = false;

export async function ensureNotificationSetup(): Promise<void> {
  if (Platform.OS === 'web' || process.env.NODE_ENV === 'test') return;
  try {
    const Notifications = await import('expo-notifications');

    if (!handlerConfigured) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      handlerConfigured = true;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('fasting-reminders', {
        name: 'রোজার রিমাইন্ডার',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#174C3C',
      });
      await Notifications.setNotificationChannelAsync('amal-reminders', {
        name: 'দৈনিক আমল ও দোয়া',
        importance: Notifications.AndroidImportance.DEFAULT,
        lightColor: '#174C3C',
      });
    }
  } catch {
    // Graceful no-op if native notification channels fail
  }
}

export async function getNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (Platform.OS === 'web') return 'unsupported';
  if (process.env.NODE_ENV === 'test') return 'granted';

  try {
    const Notifications = await import('expo-notifications');
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return 'granted';
    if (perms.canAskAgain === false) return 'denied';
    return perms.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'unsupported';
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (Platform.OS === 'web') return 'unsupported';
  if (process.env.NODE_ENV === 'test') return 'granted';

  try {
    await ensureNotificationSetup();
    const Notifications = await import('expo-notifications');
    const result = await Notifications.requestPermissionsAsync();
    if (result.granted) return 'granted';
    return 'denied';
  } catch {
    return 'denied';
  }
}

function isoToTargetNoonDate(isoDate: string): Date | null {
  const parsed = parseIsoDateLocal(isoDate);
  if (!parsed) return null;
  return new Date(
    Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 6, 0, 0, 0)
  );
}

export interface DesiredFastingReminder {
  targetDate: string;
  offsetDays: number;
  triggerDate: Date;
  title: string;
  body: string;
  route: string;
  referenceId: string;
}

/**
 * Pure planner that builds all desired future fasting reminder payloads and
 * consolidates overlapping reminders sharing the exact same (targetDate, offsetDays)
 * so overlapping Sunnah fasts never send duplicate notifications.
 */
export function buildConsolidatedFastingReminders(
  plans: UserFastingPlan[],
  rules: FastingRule[],
  prefs: UserPreferences,
  now: Date = new Date()
): DesiredFastingReminder[] {
  if (!prefs.notificationPreferences.fastingEnabled) return [];
  const ruleMap = new Map(rules.map((r) => [r.id, r]));

  // Group active planned dates by targetDate so overlaps consolidate
  const activePlansByDate = new Map<string, UserFastingPlan[]>();
  for (const plan of plans) {
    if (plan.status === 'completed' || plan.status === 'skipped' || plan.status === 'cancelled') {
      continue;
    }
    const list = activePlansByDate.get(plan.targetDate) ?? [];
    list.push(plan);
    activePlansByDate.set(plan.targetDate, list);
  }

  const desired: DesiredFastingReminder[] = [];

  for (const [targetDate, datePlans] of activePlansByDate.entries()) {
    const primaryPlan = datePlans[0];
    const titles = datePlans
      .map((p) => ruleMap.get(p.fastingRuleId)?.titleBn ?? 'নফল রোজা')
      .filter((v, idx, arr) => arr.indexOf(v) === idx);
    const combinedName = titles.join(' ও ');

    const mergedSettings = {
      twoDaysBefore: datePlans.some((p) => p.reminderSettings.twoDaysBefore),
      oneDayBefore: datePlans.some((p) => p.reminderSettings.oneDayBefore),
      sevenDaysBefore: datePlans.some((p) => p.reminderSettings.sevenDaysBefore),
      suhoorReminder: datePlans.some((p) => p.reminderSettings.suhoorReminder),
      fajrReminder: datePlans.some((p) => p.reminderSettings.fajrReminder),
      iftarReminder: datePlans.some((p) => p.reminderSettings.iftarReminder),
      postIftarCompletionPrompt: datePlans.some(
        (p) => p.reminderSettings.postIftarCompletionPrompt
      ),
    };

    const addOffsetReminder = (offsetDays: number, hour: number, minute: number, title: string, body: string) => {
      const reminderDateIso = addDaysIso(targetDate, -offsetDays);
      let trigger: Date | null = null;
      if (!prefs.timezone || prefs.timezone === 'Asia/Dhaka') {
        const hh = String(hour).padStart(2, '0');
        const mm = String(minute).padStart(2, '0');
        trigger = new Date(`${reminderDateIso}T${hh}:${mm}:00+06:00`);
      } else {
        const base = parseIsoDateLocal(reminderDateIso);
        if (base) {
          base.setHours(hour, minute, 0, 0);
          trigger = base;
        }
      }
      if (!trigger || Number.isNaN(trigger.getTime()) || trigger.getTime() <= now.getTime()) return;
      desired.push({
        targetDate,
        offsetDays,
        triggerDate: trigger,
        title,
        body,
        route: `/fasting/${primaryPlan.fastingRuleId}`,
        referenceId: primaryPlan.id,
      });
    };

    if (mergedSettings.sevenDaysBefore) {
      addOffsetReminder(
        7,
        20,
        0,
        'সপ্তাহখানেক পর আপনার রোজার পরিকল্পনা',
        `আর মাত্র ${toBengaliDigits(7)} দিন বাকি। আপনি ${combinedName} রাখার পরিকল্পনা করেছেন।`
      );
    }
    if (mergedSettings.twoDaysBefore) {
      addOffsetReminder(
        2,
        20,
        0,
        'আর মাত্র ২ দিন বাকি — রোজার প্রস্তুতি',
        `আর মাত্র ২ দিন বাকি। আপনি ${combinedName} রাখার পরিকল্পনা করেছেন। প্রয়োজনীয় দোয়া ও আমল দেখে নিন।`
      );
    }
    if (mergedSettings.oneDayBefore) {
      addOffsetReminder(
        1,
        20,
        30,
        'আগামীকাল রোজা — সেহরির প্রস্তুতি নিন',
        `আগামীকাল ${combinedName}। আজ রাতে সেহরির প্রস্তুতি ও নিয়ত সহজ রাখতে মনে করিয়ে দেওয়া হলো।`
      );
    }

    const fastingDateObj = isoToTargetNoonDate(targetDate);
    if (fastingDateObj) {
      const prayer = calculatePrayerTimesForLocation(prefs, fastingDateObj);
      if (mergedSettings.suhoorReminder) {
        const suhoorDate = new Date(prayer.suhoorEnd.getTime() - 35 * 60000);
        if (suhoorDate.getTime() > now.getTime()) {
          desired.push({
            targetDate,
            offsetDays: 0,
            triggerDate: suhoorDate,
            title: 'সেহরির সময় মনে করিয়ে দেওয়া হলো',
            body: `${combinedName}-এর সেহরির শেষ সময় নিকটে। বরকতের জন্য সেহরি গ্রহণ করুন।`,
            route: `/fasting/${primaryPlan.fastingRuleId}`,
            referenceId: primaryPlan.id,
          });
        }
      }
      if (mergedSettings.iftarReminder) {
        const iftarDate = new Date(prayer.iftar.getTime() - 10 * 60000);
        if (iftarDate.getTime() > now.getTime()) {
          desired.push({
            targetDate,
            offsetDays: 0,
            triggerDate: iftarDate,
            title: 'ইফতারের সময় নিকটে',
            body: `মাগরিব ও ইফতারের আগে দোয়া করুন এবং ইফতারের সুন্নাহ দোয়া দেখে নিন।`,
            route: `/fasting/${primaryPlan.fastingRuleId}`,
            referenceId: primaryPlan.id,
          });
        }
      }
      if (mergedSettings.postIftarCompletionPrompt) {
        const postIftar = new Date(prayer.iftar.getTime() + 45 * 60000);
        if (postIftar.getTime() > now.getTime()) {
          desired.push({
            targetDate,
            offsetDays: 0,
            triggerDate: postIftar,
            title: 'আজকের রোজার অবস্থা আপডেট করুন',
            body: `আলহামদুলিল্লাহ, ইফতারের পর আপনার ${combinedName} পরিকল্পনাটি সম্পন্ন বা বাদ হিসেবে চিহ্নিত করতে পারেন।`,
            route: `/fasting/${primaryPlan.fastingRuleId}`,
            referenceId: primaryPlan.id,
          });
        }
      }
    }
  }

  return desired;
}

export async function cancelScheduledOsNotifications(
  records: ScheduledNotificationRecord[]
): Promise<void> {
  if (Platform.OS === 'web' || process.env.NODE_ENV === 'test') return;
  const Notifications = await import('expo-notifications');
  for (const rec of records) {
    if (rec.osNotificationId && rec.status === 'scheduled') {
      try {
        await Notifications.cancelScheduledNotificationAsync(rec.osNotificationId);
      } catch {
        // Ignore already-fired or missing OS identifier
      }
    }
  }
}

/** Builds full list of non-OS-scheduled reminder records cleanly across unsupported/denied/test modes. */
function buildStaticReminderRecords(
  desiredFasting: DesiredFastingReminder[],
  routines: DailyRoutine[],
  prefs: UserPreferences,
  now: Date,
  status: ScheduledNotificationRecord['status'],
  testMode = false
): ScheduledNotificationRecord[] {
  const createdAt = now.toISOString();
  const records: ScheduledNotificationRecord[] = [];

  for (const d of desiredFasting) {
    records.push({
      id: `notif-${d.referenceId}-${d.targetDate}-${d.offsetDays}-${d.triggerDate.getTime()}`,
      osNotificationId: testMode ? `test-os-${d.targetDate}-${d.offsetDays}` : null,
      kind: 'fasting',
      referenceId: d.referenceId,
      triggerAt: d.triggerDate.toISOString(),
      targetDate: d.targetDate,
      offsetDays: d.offsetDays,
      route: d.route,
      status,
      createdAt,
    });
  }

  if (prefs.notificationPreferences.amalEnabled) {
    for (const routine of routines) {
      if (!routine.isActive || !routine.reminderTimeHhmm) continue;
      records.push({
        id: `notif-amal-${routine.id}`,
        osNotificationId: testMode ? `test-os-amal-${routine.id}` : null,
        kind: 'amal',
        referenceId: routine.id,
        triggerAt: routine.reminderTimeHhmm,
        targetDate: 'daily',
        offsetDays: 0,
        route: '/(tabs)/amal',
        status,
        createdAt,
      });
    }
  }

  if (prefs.notificationPreferences.prayerEndReminder20m ?? true) {
    const baseIso = toIsoDateInTimeZone(now, prefs.timezone);
    for (const dayOffset of [0, 1]) {
      const targetDay = isoToTargetNoonDate(addDaysIso(baseIso, dayOffset));
      if (!targetDay) continue;
      const dayTimes = calculatePrayerTimesForLocation(prefs, targetDay);
      const windows: { nameBn: string; endTime: Date }[] = [
        { nameBn: 'ফজর', endTime: dayTimes.sunrise },
        { nameBn: 'যোহর', endTime: dayTimes.asr },
        { nameBn: 'আসর', endTime: dayTimes.asrPreferredEnd },
        { nameBn: 'মাগরিব', endTime: dayTimes.isha },
        { nameBn: 'ইশা (উত্তম সময়)', endTime: dayTimes.middleOfNight },
      ];
      for (const w of windows) {
        const triggerDate = new Date(w.endTime.getTime() - 20 * 60000);
        if (triggerDate.getTime() <= now.getTime()) continue;
        records.push({
          id: `notif-prayer-${w.nameBn}-${triggerDate.getTime()}`,
          osNotificationId: testMode ? `test-os-prayer-${w.nameBn}-${dayOffset}` : null,
          kind: 'prayer',
          referenceId: `prayer-${w.nameBn}`,
          triggerAt: triggerDate.toISOString(),
          targetDate: toIsoDateInTimeZone(triggerDate, prefs.timezone),
          offsetDays: 0,
          route: '/tools/prayer-times',
          status,
          createdAt,
        });
      }
    }
  }

  return records;
}

export async function syncAllNotificationsWithOS(
  plans: UserFastingPlan[],
  rules: FastingRule[],
  routines: DailyRoutine[],
  prefs: UserPreferences,
  existingRecords: ScheduledNotificationRecord[],
  now: Date = new Date()
): Promise<{
  records: ScheduledNotificationRecord[];
  permissionState: NotificationPermissionState;
}> {
  const permissionState = await getNotificationPermissionState();
  await cancelScheduledOsNotifications(existingRecords);

  const desiredFasting = buildConsolidatedFastingReminders(plans, rules, prefs, now);

  if (permissionState === 'unsupported') {
    return {
      records: buildStaticReminderRecords(desiredFasting, routines, prefs, now, 'unsupported'),
      permissionState,
    };
  }

  if (permissionState !== 'granted') {
    return {
      records: buildStaticReminderRecords(desiredFasting, routines, prefs, now, 'permission_denied'),
      permissionState,
    };
  }

  if (process.env.NODE_ENV === 'test') {
    return {
      records: buildStaticReminderRecords(desiredFasting, routines, prefs, now, 'scheduled', true),
      permissionState: 'granted',
    };
  }

  const newRecords: ScheduledNotificationRecord[] = [];
  const createdAt = now.toISOString();

  await ensureNotificationSetup();
  const Notifications = await import('expo-notifications');

  for (const d of desiredFasting) {
    try {
      const osId = await Notifications.scheduleNotificationAsync({
        content: {
          title: d.title,
          body: d.body,
          data: { route: d.route, targetDate: d.targetDate },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: d.triggerDate,
          channelId: 'fasting-reminders',
        },
      });
      newRecords.push({
        id: `notif-${d.referenceId}-${d.targetDate}-${d.offsetDays}-${d.triggerDate.getTime()}`,
        osNotificationId: osId,
        kind: 'fasting',
        referenceId: d.referenceId,
        triggerAt: d.triggerDate.toISOString(),
        targetDate: d.targetDate,
        offsetDays: d.offsetDays,
        route: d.route,
        status: 'scheduled',
        createdAt,
      });
    } catch {
      newRecords.push({
        id: `notif-${d.referenceId}-${d.targetDate}-${d.offsetDays}-${d.triggerDate.getTime()}`,
        osNotificationId: null,
        kind: 'fasting',
        referenceId: d.referenceId,
        triggerAt: d.triggerDate.toISOString(),
        targetDate: d.targetDate,
        offsetDays: d.offsetDays,
        route: d.route,
        status: 'permission_denied',
        createdAt,
      });
    }
  }

  // Daily amal reminders
  if (prefs.notificationPreferences.amalEnabled) {
    for (const routine of routines) {
      if (!routine.isActive || !routine.reminderTimeHhmm) continue;
      const [hh, mm] = routine.reminderTimeHhmm.split(':').map(Number);
      if (Number.isNaN(hh) || Number.isNaN(mm)) continue;

      try {
        const trigger =
          routine.recurrence === 'fridays'
            ? {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                weekday: 6, // Friday (1=Sunday .. 7=Saturday)
                hour: hh,
                minute: mm,
                channelId: 'amal-reminders',
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: hh,
                minute: mm,
                channelId: 'amal-reminders',
              };
        const osId = await Notifications.scheduleNotificationAsync({
          content: {
            title: routine.recurrence === 'fridays' ? 'জুমার দিনের আমল স্মরণ' : 'দৈনিক আমল স্মরণ',
            body: `${routine.titleBn} — আপনার নির্ধারিত আমলটি দেখে নিন।`,
            data: { route: '/(tabs)/amal', routineId: routine.id },
            sound: true,
          },
          trigger,
        });
        newRecords.push({
          id: `notif-amal-${routine.id}`,
          osNotificationId: osId,
          kind: 'amal',
          referenceId: routine.id,
          triggerAt: routine.reminderTimeHhmm,
          targetDate: 'daily',
          offsetDays: 0,
          route: '/(tabs)/amal',
          status: 'scheduled',
          createdAt,
        });
      } catch {
        // Skip failed daily routine scheduling without claiming success
      }
    }
  }

  // Prayer-end 20-minute reminder notifications (for upcoming 2 days of mandatory prayers)
  if (prefs.notificationPreferences.prayerEndReminder20m ?? true) {
    const baseIso = toIsoDateInTimeZone(now, prefs.timezone);
    const dayOffsets = [0, 1];
    for (const dayOffset of dayOffsets) {
      const targetDay = isoToTargetNoonDate(addDaysIso(baseIso, dayOffset));
      if (!targetDay) continue;
      const dayTimes = calculatePrayerTimesForLocation(prefs, targetDay);
      const windows: { nameBn: string; endTime: Date }[] = [
        { nameBn: 'ফজর', endTime: dayTimes.sunrise },
        { nameBn: 'যোহর', endTime: dayTimes.asr },
        { nameBn: 'আসর', endTime: dayTimes.asrPreferredEnd },
        { nameBn: 'মাগরিব', endTime: dayTimes.isha },
        { nameBn: 'ইশা (উত্তম সময়)', endTime: dayTimes.middleOfNight },
      ];
      for (const w of windows) {
        const triggerDate = new Date(w.endTime.getTime() - 20 * 60000);
        if (triggerDate.getTime() <= now.getTime()) continue;
        try {
          const osId = await Notifications.scheduleNotificationAsync({
            content: {
              title: `${w.nameBn} ওয়াক্ত শেষ হচ্ছে`,
              body: `${w.nameBn} নামাজ আদায় না করে থাকলে এখনই পড়ে নিন, ২০ মিনিট বাকি।`,
              data: { route: '/tools/prayer-times' },
              sound: true,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              channelId: 'amal-reminders',
            },
          });
          newRecords.push({
            id: `notif-prayer-${w.nameBn}-${triggerDate.getTime()}`,
            osNotificationId: osId,
            kind: 'prayer',
            referenceId: `prayer-${w.nameBn}`,
            triggerAt: triggerDate.toISOString(),
            targetDate: toIsoDateInTimeZone(triggerDate, prefs.timezone),
            offsetDays: 0,
            route: '/tools/prayer-times',
            status: 'scheduled',
            createdAt,
          });
        } catch {
          // Skip failed scheduling without throwing
        }
      }
    }
  }

  return { records: newRecords, permissionState };
}

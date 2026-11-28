import { DEFAULT_USER_PREFERENCES } from '../src/database/defaults';
import { calculatePrayerTimesForLocation } from '../src/services/PrayerTimeService';

describe('Forbidden Prayer Window Deadlines', () => {
  test('cuts off Asr preferred deadline 15 minutes before Maghrib and flags sunset forbidden window', () => {
    const basePrefs = {
      latitude: DEFAULT_USER_PREFERENCES.latitude,
      longitude: DEFAULT_USER_PREFERENCES.longitude,
      prayerCalculationMethod: DEFAULT_USER_PREFERENCES.prayerCalculationMethod,
      prayerMadhhab: DEFAULT_USER_PREFERENCES.prayerMadhhab,
      timezone: 'Asia/Dhaka',
    };

    const refDay = new Date('2026-11-28T15:50:00+06:00');
    const duringAsr = calculatePrayerTimesForLocation(basePrefs, refDay);

    expect(duringAsr.isForbiddenNow).toBe(false);
    expect(duringAsr.currentPrayerNameBn).toBe('আসর');
    expect(duringAsr.currentWindowEndTime.getTime()).toBe(duringAsr.asrPreferredEnd.getTime());
    expect(duringAsr.asrPreferredEnd.getTime()).toBe(duringAsr.maghrib.getTime() - 15 * 60000);

    // 5 minutes before Maghrib should report active sunset forbidden window
    const fiveMinBeforeMaghrib = new Date(duringAsr.maghrib.getTime() - 5 * 60000);
    const duringSunsetForbidden = calculatePrayerTimesForLocation(basePrefs, fiveMinBeforeMaghrib);
    expect(duringSunsetForbidden.isForbiddenNow).toBe(true);
    expect(duringSunsetForbidden.currentPrayerNameBn).toContain('নিষিদ্ধ');
    expect(duringSunsetForbidden.currentWindowEndTime.getTime()).toBe(duringSunsetForbidden.maghrib.getTime());
  });

  test('cuts off Duha 10 minutes before Dhuhr and flags sunrise & zawal forbidden windows', () => {
    const basePrefs = {
      latitude: DEFAULT_USER_PREFERENCES.latitude,
      longitude: DEFAULT_USER_PREFERENCES.longitude,
      prayerCalculationMethod: DEFAULT_USER_PREFERENCES.prayerCalculationMethod,
      prayerMadhhab: DEFAULT_USER_PREFERENCES.prayerMadhhab,
      timezone: 'Asia/Dhaka',
    };

    const refDay = calculatePrayerTimesForLocation(basePrefs, new Date('2026-11-28T09:00:00+06:00'));
    expect(refDay.isForbiddenNow).toBe(false);
    expect(refDay.currentPrayerNameBn).toContain('দুহা');
    expect(refDay.currentWindowEndTime.getTime()).toBe(refDay.zawalStart.getTime());

    // During Sunrise + 5 min
    const duringSunrise = calculatePrayerTimesForLocation(
      basePrefs,
      new Date(refDay.sunrise.getTime() + 5 * 60000)
    );
    expect(duringSunrise.isForbiddenNow).toBe(true);
    expect(duringSunrise.currentWindowEndTime.getTime()).toBe(duringSunrise.ishraqStart.getTime());

    // During Zawal (5 minutes before Dhuhr)
    const duringZawal = calculatePrayerTimesForLocation(
      basePrefs,
      new Date(refDay.dhuhr.getTime() - 5 * 60000)
    );
    expect(duringZawal.isForbiddenNow).toBe(true);
    expect(duringZawal.currentWindowEndTime.getTime()).toBe(duringZawal.dhuhr.getTime());
  });

  test('ends Isha preferred window at Islamic midnight (Sahih Muslim 612) instead of next Fajr', () => {
    const basePrefs = {
      latitude: DEFAULT_USER_PREFERENCES.latitude,
      longitude: DEFAULT_USER_PREFERENCES.longitude,
      prayerCalculationMethod: DEFAULT_USER_PREFERENCES.prayerCalculationMethod,
      prayerMadhhab: DEFAULT_USER_PREFERENCES.prayerMadhhab,
      timezone: 'Asia/Dhaka',
    };

    const atIshaEvening = calculatePrayerTimesForLocation(basePrefs, new Date('2026-11-28T20:00:00+06:00'));
    expect(atIshaEvening.currentPrayerNameBn).toBe('ইশা');
    expect(atIshaEvening.isForbiddenNow).toBe(false);
    expect(atIshaEvening.currentWindowEndTime.getTime()).toBe(atIshaEvening.middleOfNight.getTime());
    expect(atIshaEvening.windowEndRemainingBn).toContain('মধ্যরাত');

    // Between midnight and last third of night (00:15 AM next day)
    const postMidnight = calculatePrayerTimesForLocation(basePrefs, new Date('2026-11-29T00:15:00+06:00'));
    expect(postMidnight.isForbiddenNow).toBe(false);
    expect(postMidnight.currentPrayerNameBn).toContain('জরুরি সময়');
    expect(postMidnight.forbiddenNoticeBn).toContain('সহীহ মুসলিম ৬১২');

    // During last third of night (02:30 AM next day)
    const tahajjud = calculatePrayerTimesForLocation(basePrefs, new Date('2026-11-29T02:30:00+06:00'));
    expect(tahajjud.isForbiddenNow).toBe(false);
    expect(tahajjud.currentPrayerNameBn).toBe('শেষ রাত (তাহাজ্জুদ)');
  });
});

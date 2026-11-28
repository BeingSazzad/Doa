import { useAppStore } from '../src/stores/useAppStore';
import { useAudioStore } from '../src/stores/useAudioStore';
import { DUAS, AUDIO_ASSETS } from '../src/content';

describe('End-to-End Store Integration Flows', () => {
  beforeEach(async () => {
    await useAppStore.getState().bootstrap();
    await useAppStore.getState().deleteAllUserData();
  });

  test('Flow A: Favorite, pin, reorder, and remove without deleting daily routines', async () => {
    const store = useAppStore.getState();
    await store.toggleFavorite('dua-rabbana-atina');
    await store.toggleFavorite('dua-yunus');
    await store.togglePinToHome('dua-yunus');

    let snap = useAppStore.getState().snapshot!;
    expect(snap.favorites).toHaveLength(2);
    expect(snap.favorites.find((f) => f.duaId === 'dua-yunus')?.isPinnedToHome).toBe(true);

    // Reorder
    await useAppStore.getState().reorderFavorite('dua-yunus', 'up');
    snap = useAppStore.getState().snapshot!;
    const sorted = [...snap.favorites].sort((a, b) => a.sortOrder - b.sortOrder);
    expect(sorted[0].duaId).toBe('dua-yunus');

    // Add daily routine linked to dua-yunus, then remove favorite -> routine remains
    await useAppStore.getState().addDailyRoutine({
      duaId: 'dua-yunus',
      titleBn: 'দোয়ায়ে ইউনুস',
      timeOfDay: 'anytime',
      reminderTimeHhmm: null,
      recurrence: 'daily',
      targetCount: 1,
      isSunnahPrescribed: false,
    });
    await useAppStore.getState().toggleFavorite('dua-yunus');

    snap = useAppStore.getState().snapshot!;
    expect(snap.favorites.some((f) => f.duaId === 'dua-yunus')).toBe(false);
    expect(snap.dailyRoutines.some((r) => r.duaId === 'dua-yunus')).toBe(true);
  });

  test('Flow B: Save fasting plan, prevent duplicate, delete cancels reminders', async () => {
    const futureDate = '2030-01-14';
    const res1 = await useAppStore.getState().saveFastingPlan({
      fastingRuleId: 'fast-monday',
      recurringMode: 'single',
      dates: [futureDate],
      reminderSettings: {
        twoDaysBefore: true,
        oneDayBefore: true,
        sevenDaysBefore: false,
        suhoorReminder: false,
        fajrReminder: false,
        iftarReminder: false,
        postIftarCompletionPrompt: false,
      },
    });
    expect(res1.savedCount).toBe(1);

    // Duplicate prevention
    const res2 = await useAppStore.getState().saveFastingPlan({
      fastingRuleId: 'fast-monday',
      recurringMode: 'single',
      dates: [futureDate],
      reminderSettings: {
        twoDaysBefore: true,
        oneDayBefore: true,
        sevenDaysBefore: false,
        suhoorReminder: false,
        fajrReminder: false,
        iftarReminder: false,
        postIftarCompletionPrompt: false,
      },
    });
    expect(res2.savedCount).toBe(0);
    expect(res2.skippedDuplicates).toContain(futureDate);

    const plan = useAppStore.getState().snapshot!.userFastingPlans[0];
    expect(
      useAppStore
        .getState()
        .snapshot!.notifications.filter((n) => n.referenceId === plan.id && n.status === 'scheduled')
        .length
    ).toBe(2);

    // Deleting plan removes its scheduled notifications
    await useAppStore.getState().deleteFastingPlan(plan.id);
    expect(useAppStore.getState().snapshot!.userFastingPlans).toHaveLength(0);
    expect(
      useAppStore.getState().snapshot!.notifications.filter((n) => n.referenceId === plan.id)
    ).toHaveLength(0);
  });

  test('Flow D: Digital Tasbih increment, undo, and reset saves to history', async () => {
    const firstId = useAppStore.getState().snapshot!.tasbihSessions[0].id;
    await useAppStore.getState().incrementTasbih(firstId);
    await useAppStore.getState().incrementTasbih(firstId);
    expect(useAppStore.getState().snapshot!.tasbihSessions[0].currentCount).toBe(2);

    await useAppStore.getState().undoTasbih(firstId);
    expect(useAppStore.getState().snapshot!.tasbihSessions[0].currentCount).toBe(1);

    await useAppStore.getState().resetTasbih(firstId, true);
    expect(useAppStore.getState().snapshot!.tasbihSessions[0].currentCount).toBe(0);
    expect(useAppStore.getState().snapshot!.tasbihHistory.length).toBeGreaterThanOrEqual(1);
  });

  test('Flow E: Single active audio track & honest unavailable audio error', async () => {
    const dua1 = DUAS.find((d) => d.id === 'dua-steadfast-iman')!;
    const asset1 = AUDIO_ASSETS.find((a) => a.id === dua1.audioId)!;
    const dua2 = DUAS.find((d) => d.id === 'dua-ayat-ul-kursi')!;
    const asset2 = AUDIO_ASSETS.find((a) => a.id === dua2.audioId)!;
    const noAudioDua = DUAS.find((d) => d.audioId === null)!;

    await useAudioStore.getState().playDua(dua1, asset1);
    expect(useAudioStore.getState().currentDuaId).toBe(dua1.id);
    expect(useAudioStore.getState().isPlaying).toBe(true);

    await useAudioStore.getState().playDua(dua2, asset2);
    expect(useAudioStore.getState().currentDuaId).toBe(dua2.id);

    await useAudioStore.getState().playDua(noAudioDua, null);
    expect(useAudioStore.getState().isPlaying).toBe(false);
    expect(useAudioStore.getState().errorMessage).toContain('অডিও রেকর্ডিং এখনো যুক্ত হয়নি');
    await useAudioStore.getState().stop();
  });

  test('Flow F: Edit fasting plan rejects invalid date and duplicate active targetDate', async () => {
    const d1 = '2030-02-04';
    const d2 = '2030-02-11';
    await useAppStore.getState().saveFastingPlan({
      fastingRuleId: 'fast-monday',
      recurringMode: 'single',
      dates: [d1, d2],
      reminderSettings: {
        twoDaysBefore: true,
        oneDayBefore: false,
        sevenDaysBefore: false,
        suhoorReminder: false,
        fajrReminder: false,
        iftarReminder: false,
        postIftarCompletionPrompt: false,
      },
    });
    const plans = useAppStore.getState().snapshot!.userFastingPlans;
    expect(plans).toHaveLength(2);

    const invalidRes = await useAppStore
      .getState()
      .updateFastingPlanDatesAndReminders(plans[0].id, '2030-99-99', plans[0].reminderSettings);
    expect(invalidRes.ok).toBe(false);

    const dupRes = await useAppStore
      .getState()
      .updateFastingPlanDatesAndReminders(plans[0].id, d2, plans[0].reminderSettings);
    expect(dupRes.ok).toBe(false);
  });

  test('Flow G: moveFavoriteToIndex reorders saved favorites cleanly', async () => {
    const store = useAppStore.getState();
    await store.toggleFavorite('dua-rabbana-atina');
    await store.toggleFavorite('dua-yunus');
    await store.toggleFavorite('dua-sayyidul-istighfar');

    await useAppStore.getState().moveFavoriteToIndex('dua-sayyidul-istighfar', 0);
    const orderedIds = [...useAppStore.getState().snapshot!.favorites]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((f) => f.duaId);
    expect(orderedIds[0]).toBe('dua-sayyidul-istighfar');
    expect(orderedIds[1]).toBe('dua-rabbana-atina');
    expect(orderedIds[2]).toBe('dua-yunus');
  });
});

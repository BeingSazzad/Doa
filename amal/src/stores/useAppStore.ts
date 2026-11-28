import { Platform } from 'react-native';
import { create } from 'zustand';
import type { ContentVisibilityMode } from '../content';
import { amalDb, type DatabaseSnapshot } from '../database/AmalDatabase';
import { downloadAudioOffline, removeOfflineAudioFile } from '../services/AudioService';
import { remapPlansForCalendarOverride } from '../services/FastingCalendarService';
import {
  detectCurrentBangladeshLocation,
  type LocationDetectResult,
} from '../services/LocationService';
import {
  cancelScheduledOsNotifications,
  getNotificationPermissionState,
  requestNotificationPermission,
  syncAllNotificationsWithOS,
  type NotificationPermissionState,
} from '../services/NotificationService';
import type {
  AudioAsset,
  CalendarOverride,
  ContentReport,
  DailyRoutine,
  FastingPlanStatus,
  FastingReminderSettings,
  UserFastingPlan,
  UserPreferences,
} from '../types/domain';
import { DEFAULT_TIMEZONE, parseIsoDateLocal, toIsoDateInTimeZone } from '../utils/bengali';
import { getBangladeshHijriDate, isProhibitedFastingHijriDate } from '../utils/hijri';

interface SaveFastingPlanInput {
  fastingRuleId: string;
  occurrenceId?: string | null;
  recurringMode: 'single' | 'every_occurrence';
  dates: string[];
  reminderSettings: FastingReminderSettings;
  notes?: string | null;
}

interface AppStoreState {
  initialized: boolean;
  snapshot: DatabaseSnapshot | null;
  contentMode: ContentVisibilityMode;
  notificationPermission: NotificationPermissionState;
  calendarUpdateNoticeBn: string | null;
  lastCalendarUpdatedAt: string;

  bootstrap: () => Promise<void>;
  setContentMode: (mode: ContentVisibilityMode) => void;
  dismissCalendarNotice: () => void;

  // Preferences & Personalization
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  detectAndSetLocation: (options?: {
    requestPermission?: boolean;
  }) => Promise<LocationDetectResult>;
  toggleInterest: (interestId: string) => Promise<void>;
  requestNotifications: () => Promise<NotificationPermissionState>;

  // Favorites & Collections
  toggleFavorite: (duaId: string) => Promise<boolean>;
  togglePinToHome: (duaId: string) => Promise<void>;
  reorderFavorite: (duaId: string, direction: 'up' | 'down') => Promise<void>;
  moveFavoriteToIndex: (duaId: string, toIndex: number) => Promise<void>;
  moveFavoriteToCollection: (duaId: string, collectionId: string | null) => Promise<void>;
  createCollection: (nameBn: string, descriptionBn?: string) => Promise<string>;
  renameCollection: (collectionId: string, nameBn: string) => Promise<void>;
  deleteCollection: (collectionId: string) => Promise<void>;

  // Fasting Plans & Calendar
  saveFastingPlan: (input: SaveFastingPlanInput) => Promise<{
    savedCount: number;
    skippedProhibited: string[];
    skippedDuplicates: string[];
    permissionState: NotificationPermissionState;
  }>;
  updateFastingPlanStatus: (planId: string, status: FastingPlanStatus) => Promise<void>;
  updateFastingPlanDatesAndReminders: (
    planId: string,
    newTargetDate: string,
    reminderSettings: FastingReminderSettings
  ) => Promise<{ ok: boolean; errorBn?: string }>;
  deleteFastingPlan: (planId: string) => Promise<void>;
  applyCalendarOverride: (override: Omit<CalendarOverride, 'id' | 'updatedAt'>) => Promise<{
    changedPlansCount: number;
  }>;

  // Daily Amal
  addDailyRoutine: (input: Omit<DailyRoutine, 'id' | 'createdAt' | 'isActive'>) => Promise<void>;
  updateDailyRoutine: (id: string, patch: Partial<DailyRoutine>) => Promise<void>;
  deleteDailyRoutine: (id: string) => Promise<void>;
  incrementAmalCompletion: (routineId: string, dateIso?: string) => Promise<void>;
  undoAmalCompletion: (routineId: string, dateIso?: string) => Promise<void>;

  // Tasbih
  incrementTasbih: (sessionId: string) => Promise<void>;
  undoTasbih: (sessionId: string) => Promise<void>;
  resetTasbih: (sessionId: string, saveToHistory?: boolean) => Promise<void>;
  addCustomTasbih: (input: {
    dhikrTitleBn: string;
    arabicText: string;
    pronunciationBn: string;
    meaningBn: string;
    targetCount: number | null;
  }) => Promise<string>;

  // Offline Audio
  downloadAudioAsset: (asset: AudioAsset) => Promise<void>;
  deleteAudioDownload: (audioId: string) => Promise<void>;

  // Reports & Data Privacy
  submitReport: (
    input: Omit<ContentReport, 'id' | 'createdAt' | 'status'>
  ) => Promise<void>;
  exportUserDataJson: () => string;
  deleteAllUserData: () => Promise<void>;
}

function cloneSnap(snap: DatabaseSnapshot): DatabaseSnapshot {
  return {
    ...snap,
    favorites: [...snap.favorites],
    favoriteCollections: [...snap.favoriteCollections],
    userFastingPlans: [...snap.userFastingPlans],
    dailyRoutines: [...snap.dailyRoutines],
    amalCompletions: [...snap.amalCompletions],
    tasbihSessions: [...snap.tasbihSessions],
    tasbihHistory: [...snap.tasbihHistory],
    notifications: [...snap.notifications],
    calendarOverrides: [...snap.calendarOverrides],
    audioDownloads: [...snap.audioDownloads],
    contentReports: [...snap.contentReports],
    userPreferences: { ...snap.userPreferences },
  };
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  initialized: false,
  snapshot: null,
  contentMode: 'verified_demo',
  notificationPermission: 'undetermined',
  calendarUpdateNoticeBn: null,
  lastCalendarUpdatedAt: new Date().toISOString(),

  bootstrap: async () => {
    const snap = await amalDb.init();
    const permissionState = await getNotificationPermissionState();
    const { records } = await syncAllNotificationsWithOS(
      snap.userFastingPlans,
      snap.fastingRules,
      snap.dailyRoutines,
      snap.userPreferences,
      snap.notifications
    );
    const updated = await amalDb.mutate((draft) => {
      draft.notifications = records;
    });
    set({
      initialized: true,
      snapshot: cloneSnap(updated),
      notificationPermission: permissionState,
    });
  },

  setContentMode: (mode) => set({ contentMode: mode }),

  dismissCalendarNotice: () => set({ calendarUpdateNoticeBn: null }),

  updatePreferences: async (patch) => {
    const updated = await amalDb.mutate((draft) => {
      draft.userPreferences = {
        ...draft.userPreferences,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
    });
    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({
      snapshot: cloneSnap(synced),
      notificationPermission: syncRes.permissionState,
    });
  },

  detectAndSetLocation: async (options) => {
    const res = await detectCurrentBangladeshLocation(options);
    if (res.ok && res.district) {
      await get().updatePreferences({
        country: 'BD',
        city: res.district.city,
        latitude: res.latitude ?? res.district.latitude,
        longitude: res.longitude ?? res.district.longitude,
        timezone: 'Asia/Dhaka',
      });
    }
    return res;
  },

  toggleInterest: async (interestId) => {
    const updated = await amalDb.mutate((draft) => {
      const current = draft.userPreferences.selectedInterests;
      const exists = current.includes(interestId);
      draft.userPreferences.selectedInterests = exists
        ? current.filter((id) => id !== interestId)
        : [...current, interestId];
      draft.userPreferences.updatedAt = new Date().toISOString();
    });
    set({ snapshot: cloneSnap(updated) });
  },

  requestNotifications: async () => {
    const permissionState = await requestNotificationPermission();
    const current = get().snapshot;
    if (current) {
      const syncRes = await syncAllNotificationsWithOS(
        current.userFastingPlans,
        current.fastingRules,
        current.dailyRoutines,
        current.userPreferences,
        current.notifications
      );
      const updated = await amalDb.mutate((draft) => {
        draft.notifications = syncRes.records;
      });
      set({
        snapshot: cloneSnap(updated),
        notificationPermission: syncRes.permissionState,
      });
      return syncRes.permissionState;
    }
    set({ notificationPermission: permissionState });
    return permissionState;
  },

  toggleFavorite: async (duaId) => {
    let added = false;
    const updated = await amalDb.mutate((draft) => {
      const existingIdx = draft.favorites.findIndex((f) => f.duaId === duaId);
      if (existingIdx >= 0) {
        draft.favorites.splice(existingIdx, 1);
        added = false;
      } else {
        const maxOrder = draft.favorites.reduce((acc, f) => Math.max(acc, f.sortOrder), 0);
        draft.favorites.push({
          id: `fav-${duaId}`,
          duaId,
          isPinnedToHome: false,
          sortOrder: maxOrder + 1,
          collectionId: null,
          createdAt: new Date().toISOString(),
        });
        added = true;
      }
    });
    set({ snapshot: cloneSnap(updated) });
    return added;
  },

  togglePinToHome: async (duaId) => {
    const updated = await amalDb.mutate((draft) => {
      let fav = draft.favorites.find((f) => f.duaId === duaId);
      if (!fav) {
        const maxOrder = draft.favorites.reduce((acc, f) => Math.max(acc, f.sortOrder), 0);
        fav = {
          id: `fav-${duaId}`,
          duaId,
          isPinnedToHome: true,
          sortOrder: maxOrder + 1,
          collectionId: null,
          createdAt: new Date().toISOString(),
        };
        draft.favorites.push(fav);
      } else {
        fav.isPinnedToHome = !fav.isPinnedToHome;
      }
    });
    set({ snapshot: cloneSnap(updated) });
  },

  reorderFavorite: async (duaId, direction) => {
    const updated = await amalDb.mutate((draft) => {
      const sorted = [...draft.favorites].sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = sorted.findIndex((f) => f.duaId === duaId);
      if (idx < 0) return;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return;
      const temp = sorted[idx];
      sorted[idx] = sorted[swapIdx];
      sorted[swapIdx] = temp;
      sorted.forEach((item, index) => {
        item.sortOrder = index + 1;
      });
      draft.favorites = sorted;
    });
    set({ snapshot: cloneSnap(updated) });
  },

  moveFavoriteToIndex: async (duaId, toIndex) => {
    const updated = await amalDb.mutate((draft) => {
      const sorted = [...draft.favorites].sort((a, b) => a.sortOrder - b.sortOrder);
      const fromIndex = sorted.findIndex((f) => f.duaId === duaId);
      if (fromIndex < 0) return;
      const clampedTo = Math.max(0, Math.min(sorted.length - 1, toIndex));
      if (fromIndex === clampedTo) return;
      const [moved] = sorted.splice(fromIndex, 1);
      sorted.splice(clampedTo, 0, moved);
      sorted.forEach((item, index) => {
        item.sortOrder = index + 1;
      });
      draft.favorites = sorted;
    });
    set({ snapshot: cloneSnap(updated) });
  },

  moveFavoriteToCollection: async (duaId, collectionId) => {
    const updated = await amalDb.mutate((draft) => {
      let fav = draft.favorites.find((f) => f.duaId === duaId);
      if (!fav) {
        const maxOrder = draft.favorites.reduce((acc, f) => Math.max(acc, f.sortOrder), 0);
        fav = {
          id: `fav-${duaId}`,
          duaId,
          isPinnedToHome: false,
          sortOrder: maxOrder + 1,
          collectionId,
          createdAt: new Date().toISOString(),
        };
        draft.favorites.push(fav);
      } else {
        fav.collectionId = collectionId;
      }
    });
    set({ snapshot: cloneSnap(updated) });
  },

  createCollection: async (nameBn, descriptionBn) => {
    const id = `col-${Date.now()}`;
    const now = new Date().toISOString();
    const updated = await amalDb.mutate((draft) => {
      draft.favoriteCollections.push({
        id,
        nameBn: nameBn.trim(),
        descriptionBn: descriptionBn?.trim() || null,
        createdAt: now,
        updatedAt: now,
      });
    });
    set({ snapshot: cloneSnap(updated) });
    return id;
  },

  renameCollection: async (collectionId, nameBn) => {
    const updated = await amalDb.mutate((draft) => {
      const col = draft.favoriteCollections.find((c) => c.id === collectionId);
      if (col) {
        col.nameBn = nameBn.trim();
        col.updatedAt = new Date().toISOString();
      }
    });
    set({ snapshot: cloneSnap(updated) });
  },

  deleteCollection: async (collectionId) => {
    const updated = await amalDb.mutate((draft) => {
      draft.favoriteCollections = draft.favoriteCollections.filter((c) => c.id !== collectionId);
      draft.favorites.forEach((f) => {
        if (f.collectionId === collectionId) {
          f.collectionId = null;
        }
      });
    });
    set({ snapshot: cloneSnap(updated) });
  },

  saveFastingPlan: async (input) => {
    const skippedProhibited: string[] = [];
    const skippedDuplicates: string[] = [];
    let savedCount = 0;

    const updated = await amalDb.mutate((draft) => {
      const country = draft.userPreferences.country;
      const now = new Date().toISOString();

      for (const targetDate of input.dates) {
        const hijri = getBangladeshHijriDate(targetDate, draft.calendarOverrides, country);
        const prohibited = isProhibitedFastingHijriDate(hijri.month, hijri.day);
        if (prohibited.prohibited) {
          skippedProhibited.push(`${targetDate}: ${prohibited.reasonBn}`);
          continue;
        }

        const duplicate = draft.userFastingPlans.find(
          (p) =>
            p.fastingRuleId === input.fastingRuleId &&
            p.targetDate === targetDate &&
            p.status !== 'cancelled'
        );
        if (duplicate) {
          skippedDuplicates.push(targetDate);
          continue;
        }

        const todayIso = toIsoDateInTimeZone(new Date(), draft.userPreferences.timezone);
        const status: FastingPlanStatus =
          targetDate === todayIso ? 'today' : targetDate > todayIso ? 'upcoming' : 'planned';

        const newPlan: UserFastingPlan = {
          id: `plan-${input.fastingRuleId}-${targetDate}-${Date.now()}`,
          fastingRuleId: input.fastingRuleId,
          occurrenceId: input.occurrenceId ?? null,
          recurringMode: input.recurringMode,
          selectedDates: [targetDate],
          targetDate,
          status,
          reminderSettings: input.reminderSettings,
          notes: input.notes ?? null,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        draft.userFastingPlans.push(newPlan);
        savedCount++;
      }
    });

    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );

    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });

    set({
      snapshot: cloneSnap(synced),
      notificationPermission: syncRes.permissionState,
    });

    return {
      savedCount,
      skippedProhibited,
      skippedDuplicates,
      permissionState: syncRes.permissionState,
    };
  },

  updateFastingPlanStatus: async (planId, status) => {
    const updated = await amalDb.mutate((draft) => {
      const plan = draft.userFastingPlans.find((p) => p.id === planId);
      if (!plan) return;
      plan.status = status;
      plan.completedAt = status === 'completed' ? new Date().toISOString() : null;
      plan.updatedAt = new Date().toISOString();
    });

    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
  },

  updateFastingPlanDatesAndReminders: async (planId, newTargetDate, reminderSettings) => {
    const currentSnap = get().snapshot;
    if (!currentSnap) return { ok: false, errorBn: 'ডেটাবেস প্রস্তুত নয়।' };
    const existingPlan = currentSnap.userFastingPlans.find((p) => p.id === planId);
    if (!existingPlan) return { ok: false, errorBn: 'রোজার পরিকল্পনাটি পাওয়া যায়নি।' };
    if (!parseIsoDateLocal(newTargetDate)) {
      return { ok: false, errorBn: 'সঠিক তারিখ দিন (ফরম্যাট: YYYY-MM-DD)।' };
    }
    const duplicate = currentSnap.userFastingPlans.find(
      (p) =>
        p.id !== planId &&
        p.fastingRuleId === existingPlan.fastingRuleId &&
        p.targetDate === newTargetDate &&
        p.status !== 'cancelled'
    );
    if (duplicate) {
      return { ok: false, errorBn: 'এই তারিখে একই রোজার পরিকল্পনা ইতিমধ্যেই সংরক্ষিত রয়েছে।' };
    }

    const hijri = getBangladeshHijriDate(
      newTargetDate,
      currentSnap.calendarOverrides,
      currentSnap.userPreferences.country
    );
    const prohibited = isProhibitedFastingHijriDate(hijri.month, hijri.day);
    if (prohibited.prohibited) {
      return { ok: false, errorBn: prohibited.reasonBn };
    }

    const updated = await amalDb.mutate((draft) => {
      const plan = draft.userFastingPlans.find((p) => p.id === planId);
      if (!plan) return;
      plan.targetDate = newTargetDate;
      plan.selectedDates = [newTargetDate];
      plan.reminderSettings = reminderSettings;
      plan.updatedAt = new Date().toISOString();
    });

    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
    return { ok: true };
  },

  deleteFastingPlan: async (planId) => {
    const updated = await amalDb.mutate((draft) => {
      draft.userFastingPlans = draft.userFastingPlans.filter((p) => p.id !== planId);
    });
    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
  },

  applyCalendarOverride: async (overrideInput) => {
    let changedPlansCount = 0;
    const now = new Date().toISOString();

    const updated = await amalDb.mutate((draft) => {
      const fullOverride: CalendarOverride = {
        ...overrideInput,
        id: `ov-${overrideInput.country}-${overrideInput.hijriYear}-${overrideInput.hijriMonth}`,
        updatedAt: now,
      };
      const idx = draft.calendarOverrides.findIndex(
        (o) =>
          o.country === fullOverride.country &&
          o.hijriYear === fullOverride.hijriYear &&
          o.hijriMonth === fullOverride.hijriMonth
      );
      if (idx >= 0) {
        draft.calendarOverrides[idx] = fullOverride;
      } else {
        draft.calendarOverrides.push(fullOverride);
      }

      const remapped = remapPlansForCalendarOverride(
        draft.userFastingPlans,
        draft.fastingRules,
        fullOverride,
        draft.calendarOverrides
      );
      draft.userFastingPlans = remapped.updatedPlans;
      changedPlansCount = remapped.changedPlanIds.length;
    });

    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });

    set({
      snapshot: cloneSnap(synced),
      notificationPermission: syncRes.permissionState,
      lastCalendarUpdatedAt: now,
      calendarUpdateNoticeBn:
        changedPlansCount > 0
          ? `স্থানীয় হিজরি ক্যালেন্ডার হালনাগাদ হয়েছে। আপনার ${changedPlansCount}টি রোজার পরিকল্পনা ও রিমাইন্ডার স্বয়ংক্রিয়ভাবে সমন্বয় করা হয়েছে।`
          : 'বাংলাদেশের হিজরি ক্যালেন্ডার তথ্য হালনাগাদ করা হয়েছে।',
    });

    return { changedPlansCount };
  },

  addDailyRoutine: async (input) => {
    const updated = await amalDb.mutate((draft) => {
      draft.dailyRoutines.push({
        ...input,
        id: `routine-${Date.now()}`,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    });
    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
  },

  updateDailyRoutine: async (id, patch) => {
    const updated = await amalDb.mutate((draft) => {
      const r = draft.dailyRoutines.find((item) => item.id === id);
      if (r) {
        Object.assign(r, patch);
      }
    });
    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
  },

  deleteDailyRoutine: async (id) => {
    const updated = await amalDb.mutate((draft) => {
      draft.dailyRoutines = draft.dailyRoutines.filter((r) => r.id !== id);
      draft.amalCompletions = draft.amalCompletions.filter((c) => c.routineId !== id);
    });
    const syncRes = await syncAllNotificationsWithOS(
      updated.userFastingPlans,
      updated.fastingRules,
      updated.dailyRoutines,
      updated.userPreferences,
      updated.notifications
    );
    const synced = await amalDb.mutate((draft) => {
      draft.notifications = syncRes.records;
    });
    set({ snapshot: cloneSnap(synced), notificationPermission: syncRes.permissionState });
  },

  incrementAmalCompletion: async (routineId, dateIso) => {
    const resolvedDate =
      dateIso ??
      toIsoDateInTimeZone(new Date(), get().snapshot?.userPreferences.timezone ?? DEFAULT_TIMEZONE);
    const updated = await amalDb.mutate((draft) => {
      const routine = draft.dailyRoutines.find((r) => r.id === routineId);
      if (!routine) return;
      let comp = draft.amalCompletions.find(
        (c) => c.routineId === routineId && c.completionDate === resolvedDate
      );
      if (!comp) {
        comp = {
          id: `comp-${routineId}-${resolvedDate}`,
          routineId,
          completionDate: resolvedDate,
          currentCount: 0,
          isCompleted: false,
          completedAt: null,
        };
        draft.amalCompletions.push(comp);
      }
      const nextCount = Math.min(routine.targetCount, comp.currentCount + 1);
      comp.currentCount = nextCount;
      comp.isCompleted = nextCount >= routine.targetCount;
      comp.completedAt = comp.isCompleted ? new Date().toISOString() : null;
    });
    set({ snapshot: cloneSnap(updated) });
  },

  undoAmalCompletion: async (routineId, dateIso) => {
    const resolvedDate =
      dateIso ??
      toIsoDateInTimeZone(new Date(), get().snapshot?.userPreferences.timezone ?? DEFAULT_TIMEZONE);
    const updated = await amalDb.mutate((draft) => {
      const comp = draft.amalCompletions.find(
        (c) => c.routineId === routineId && c.completionDate === resolvedDate
      );
      if (!comp) return;
      comp.currentCount = Math.max(0, comp.currentCount - 1);
      comp.isCompleted = false;
      comp.completedAt = null;
    });
    set({ snapshot: cloneSnap(updated) });
  },

  incrementTasbih: async (sessionId) => {
    const updated = await amalDb.mutate((draft) => {
      const s = draft.tasbihSessions.find((item) => item.id === sessionId);
      if (!s) return;
      s.currentCount += 1;
      s.totalLifetimeCount += 1;
      s.updatedAt = new Date().toISOString();
    });
    set({ snapshot: cloneSnap(updated) });
  },

  undoTasbih: async (sessionId) => {
    const updated = await amalDb.mutate((draft) => {
      const s = draft.tasbihSessions.find((item) => item.id === sessionId);
      if (!s || s.currentCount <= 0) return;
      s.currentCount -= 1;
      s.totalLifetimeCount = Math.max(0, s.totalLifetimeCount - 1);
      s.updatedAt = new Date().toISOString();
    });
    set({ snapshot: cloneSnap(updated) });
  },

  resetTasbih: async (sessionId, saveToHistory = true) => {
    const updated = await amalDb.mutate((draft) => {
      const s = draft.tasbihSessions.find((item) => item.id === sessionId);
      if (!s) return;
      if (saveToHistory && s.currentCount > 0) {
        draft.tasbihHistory.unshift({
          id: `th-${Date.now()}`,
          sessionId: s.id,
          dhikrTitleBn: s.dhikrTitleBn,
          completedCount: s.currentCount,
          recordedAt: new Date().toISOString(),
        });
      }
      s.currentCount = 0;
      s.updatedAt = new Date().toISOString();
    });
    set({ snapshot: cloneSnap(updated) });
  },

  addCustomTasbih: async (input) => {
    const id = `tasbih-custom-${Date.now()}`;
    const updated = await amalDb.mutate((draft) => {
      draft.tasbihSessions.push({
        id,
        duaId: null,
        dhikrTitleBn: input.dhikrTitleBn.trim(),
        arabicText: input.arabicText.trim() || 'ذِكْرُ اللَّهِ',
        pronunciationBn: input.pronunciationBn.trim(),
        meaningBn: input.meaningBn.trim(),
        referenceBn: 'ব্যক্তিগত লক্ষ্য (ব্যবহারকারী কর্তৃক নির্ধারিত)',
        currentCount: 0,
        targetCount: input.targetCount,
        isSunnahTarget: false,
        totalLifetimeCount: 0,
        updatedAt: new Date().toISOString(),
      });
    });
    set({ snapshot: cloneSnap(updated) });
    return id;
  },

  downloadAudioAsset: async (asset) => {
    const record = await downloadAudioOffline(asset);
    const updated = await amalDb.mutate((draft) => {
      draft.audioDownloads = draft.audioDownloads.filter((d) => d.audioId !== asset.id);
      draft.audioDownloads.push(record);
    });
    set({ snapshot: cloneSnap(updated) });
  },

  deleteAudioDownload: async (audioId) => {
    const snap = get().snapshot;
    const existing = snap?.audioDownloads.find((d) => d.audioId === audioId);
    if (existing) {
      await removeOfflineAudioFile(existing.localUri);
    }
    const updated = await amalDb.mutate((draft) => {
      draft.audioDownloads = draft.audioDownloads.filter((d) => d.audioId !== audioId);
    });
    set({ snapshot: cloneSnap(updated) });
  },

  submitReport: async (input) => {
    const updated = await amalDb.mutate((draft) => {
      draft.contentReports.unshift({
        ...input,
        id: `rep-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'saved_locally',
      });
    });
    set({ snapshot: cloneSnap(updated) });
  },

  exportUserDataJson: () => {
    const snap = get().snapshot;
    if (!snap) return '{}';
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'Amal (আমল)',
        schemaVersion: snap.schemaVersion,
        userPreferences: snap.userPreferences,
        favorites: snap.favorites,
        favoriteCollections: snap.favoriteCollections,
        userFastingPlans: snap.userFastingPlans,
        dailyRoutines: snap.dailyRoutines,
        amalCompletions: snap.amalCompletions,
        tasbihSessions: snap.tasbihSessions,
        tasbihHistory: snap.tasbihHistory,
        contentReports: snap.contentReports,
      },
      null,
      2
    );
  },

  deleteAllUserData: async () => {
    const existing = get().snapshot;
    if (existing) {
      await cancelScheduledOsNotifications(existing.notifications);
      for (const dl of existing.audioDownloads) {
        await removeOfflineAudioFile(dl.localUri);
      }
    }
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem('amal_asmaul_husna_favs_v1');
        }
      } else if (process.env.NODE_ENV !== 'test') {
        const { File, Paths } = await import('expo-file-system');
        const file = new File(Paths.document, 'amal_asmaul_husna_favs_v1.json');
        if (file.exists) {
          file.delete();
        }
      }
    } catch {
      // Ignore cleanup errors for optional secondary saved-names cache
    }
    const resetSnap = await amalDb.resetAllUserData();
    set({
      snapshot: cloneSnap(resetSnap),
      calendarUpdateNoticeBn: null,
    });
  },
}));

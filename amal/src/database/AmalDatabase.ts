import { Platform } from 'react-native';
import {
  AUDIO_ASSETS,
  CATEGORIES,
  DUAS,
  EVIDENCES,
  FASTING_RULES,
  INTERESTS,
  ISLAMIC_EVENTS,
  validateSeedDataset,
} from '../content';
import type {
  AmalCompletion,
  AudioAsset,
  AudioDownload,
  CalendarOverride,
  Category,
  ContentReport,
  DailyRoutine,
  Dua,
  Evidence,
  FastingOccurrence,
  FastingRule,
  Favorite,
  FavoriteCollection,
  Interest,
  IslamicEvent,
  ScheduledNotificationRecord,
  TasbihHistoryItem,
  TasbihSession,
  UserFastingPlan,
  UserPreferences,
} from '../types/domain';
import {
  DEFAULT_DAILY_ROUTINES,
  DEFAULT_FAVORITE_COLLECTIONS,
  DEFAULT_TASBIH_SESSIONS,
  DEFAULT_USER_PREFERENCES,
} from './defaults';
import { SCHEMA_VERSION } from './schema';
import { initNativeSqliteSnapshot, syncNativeUserTables } from './sqliteDriver';

export interface DatabaseSnapshot {
  schemaVersion: number;
  categories: Category[];
  interests: Interest[];
  evidences: Evidence[];
  duas: Dua[];
  audioAssets: AudioAsset[];
  audioDownloads: AudioDownload[];
  fastingRules: FastingRule[];
  islamicEvents: IslamicEvent[];
  calendarOverrides: CalendarOverride[];
  fastingOccurrences: FastingOccurrence[];
  userPreferences: UserPreferences;
  favoriteCollections: FavoriteCollection[];
  favorites: Favorite[];
  userFastingPlans: UserFastingPlan[];
  dailyRoutines: DailyRoutine[];
  amalCompletions: AmalCompletion[];
  tasbihSessions: TasbihSession[];
  tasbihHistory: TasbihHistoryItem[];
  notifications: ScheduledNotificationRecord[];
  contentReports: ContentReport[];
}

const WEB_STORAGE_KEY = 'amal_web_db_v1';

function createInitialSnapshot(): DatabaseSnapshot {
  validateSeedDataset();
  return {
    schemaVersion: SCHEMA_VERSION,
    categories: [...CATEGORIES],
    interests: [...INTERESTS],
    evidences: [...EVIDENCES],
    duas: [...DUAS],
    audioAssets: [...AUDIO_ASSETS],
    audioDownloads: [],
    fastingRules: [...FASTING_RULES],
    islamicEvents: [...ISLAMIC_EVENTS],
    calendarOverrides: [],
    fastingOccurrences: [],
    userPreferences: { ...DEFAULT_USER_PREFERENCES },
    favoriteCollections: [...DEFAULT_FAVORITE_COLLECTIONS],
    favorites: [],
    userFastingPlans: [],
    dailyRoutines: [...DEFAULT_DAILY_ROUTINES],
    amalCompletions: [],
    tasbihSessions: [...DEFAULT_TASBIH_SESSIONS],
    tasbihHistory: [],
    notifications: [],
    contentReports: [],
  };
}

export class AmalDatabase {
  private snapshot: DatabaseSnapshot | null = null;
  private initPromise: Promise<DatabaseSnapshot> | null = null;
  private writeChain: Promise<unknown> = Promise.resolve();

  private enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
    const next = this.writeChain.then(task, task);
    this.writeChain = next.catch(() => {});
    return next;
  }

  async init(): Promise<DatabaseSnapshot> {
    if (this.snapshot) return this.snapshot;
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.performInit();
    try {
      return await this.initPromise;
    } finally {
      this.initPromise = null;
    }
  }

  private async performInit(): Promise<DatabaseSnapshot> {
    validateSeedDataset();

    if (Platform.OS === 'web' || process.env.NODE_ENV === 'test') {
      const loaded = this.loadWebOrMemory();
      if (loaded) {
        loaded.categories = [...CATEGORIES];
        loaded.interests = [...INTERESTS];
        loaded.evidences = [...EVIDENCES];
        loaded.duas = [...DUAS];
        loaded.audioAssets = [...AUDIO_ASSETS];
        loaded.fastingRules = [...FASTING_RULES];
        loaded.islamicEvents = [...ISLAMIC_EVENTS];
        this.snapshot = loaded;
        this.persistWebOrMemory();
        return loaded;
      }
      const fresh = createInitialSnapshot();
      this.snapshot = fresh;
      this.persistWebOrMemory();
      return fresh;
    }

    const snap = await initNativeSqliteSnapshot();
    this.snapshot = snap;
    return snap;
  }

  getSnapshotSync(): DatabaseSnapshot {
    if (!this.snapshot) {
      throw new Error('AmalDatabase not initialized yet');
    }
    return this.snapshot;
  }

  async mutate(mutator: (draft: DatabaseSnapshot) => void): Promise<DatabaseSnapshot> {
    return this.enqueueWrite(async () => {
      const snap = await this.init();
      mutator(snap);
      if (Platform.OS === 'web' || process.env.NODE_ENV === 'test') {
        this.persistWebOrMemory();
        return snap;
      }
      await syncNativeUserTables(snap);
      return snap;
    });
  }

  async resetAllUserData(): Promise<DatabaseSnapshot> {
    return this.enqueueWrite(async () => {
      const snap = await this.init();
      snap.userPreferences = { ...DEFAULT_USER_PREFERENCES, updatedAt: new Date().toISOString() };
      snap.favoriteCollections = [...DEFAULT_FAVORITE_COLLECTIONS];
      snap.favorites = [];
      snap.userFastingPlans = [];
      snap.dailyRoutines = [...DEFAULT_DAILY_ROUTINES];
      snap.amalCompletions = [];
      snap.tasbihSessions = [...DEFAULT_TASBIH_SESSIONS];
      snap.tasbihHistory = [];
      snap.notifications = [];
      snap.contentReports = [];
      snap.audioDownloads = [];

      if (Platform.OS === 'web' || process.env.NODE_ENV === 'test') {
        this.persistWebOrMemory();
        return snap;
      }
      await syncNativeUserTables(snap);
      return snap;
    });
  }

  private loadWebOrMemory(): DatabaseSnapshot | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as DatabaseSnapshot;
      } catch {
        return null;
      }
    }
    return null;
  }

  private persistWebOrMemory(): void {
    if (!this.snapshot) return;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(this.snapshot));
      } catch {
        // Ignore storage quota errors in restricted web contexts
      }
    }
  }
}

export const amalDb = new AmalDatabase();

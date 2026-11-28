import * as SQLite from 'expo-sqlite';
import {
  AUDIO_ASSETS,
  CATEGORIES,
  CURRENT_CONTENT_VERSION,
  DUAS,
  EVIDENCES,
  FASTING_RULES,
  INTERESTS,
  ISLAMIC_EVENTS,
} from '../content';
import type {
  CalendarOverride,
  ContentReport,
  DailyRoutine,
  ScheduledNotificationRecord,
  UserFastingPlan,
  UserPreferences,
} from '../types/domain';
import type { DatabaseSnapshot } from './AmalDatabase';
import {
  DEFAULT_DAILY_ROUTINES,
  DEFAULT_FAVORITE_COLLECTIONS,
  DEFAULT_TASBIH_SESSIONS,
  DEFAULT_USER_PREFERENCES,
} from './defaults';
import { SCHEMA_VERSION, SQL_CREATE_TABLES } from './schema';

let activeDb: SQLite.SQLiteDatabase | null = null;

export async function initNativeSqliteSnapshot(): Promise<DatabaseSnapshot> {
  const db = await SQLite.openDatabaseAsync('amal_v1.db');
  activeDb = db;
  await db.execAsync(SQL_CREATE_TABLES);

  // Additive non-destructive column migrations for existing v1 Android installs
  const duaCols = await db.getAllAsync<{ name: string }>('PRAGMA table_info(duas)');
  const duaColNames = new Set(duaCols.map((c) => c.name));
  const additiveMigrations: [string, string][] = [
    ['content_type', "ALTER TABLE duas ADD COLUMN content_type TEXT NOT NULL DEFAULT 'dua'"],
    ['how_to_bn', 'ALTER TABLE duas ADD COLUMN how_to_bn TEXT'],
    ['deed_tags_json', "ALTER TABLE duas ADD COLUMN deed_tags_json TEXT NOT NULL DEFAULT '[]'"],
    ['related_content_ids_json', "ALTER TABLE duas ADD COLUMN related_content_ids_json TEXT NOT NULL DEFAULT '[]'"],
  ];
  for (const [colName, sql] of additiveMigrations) {
    if (!duaColNames.has(colName)) {
      await db.execAsync(sql);
    }
  }

  const existingMigration = await db.getFirstAsync<{ version: number }>(
    'SELECT version FROM schema_migrations WHERE version = ?',
    [SCHEMA_VERSION]
  );

  if (!existingMigration) {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'INSERT OR REPLACE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        [SCHEMA_VERSION, new Date().toISOString()]
      );
    });
  }

  await seedCanonicalTablesSqlite(db);
  await seedDefaultUserTablesSqlite(db);
  return readAllFromSqlite(db);
}

export async function syncNativeUserTables(snap: DatabaseSnapshot): Promise<void> {
  if (!activeDb) return;
  const db = activeDb;
  const p = snap.userPreferences;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE user_preferences SET
        onboarding_completed = ?, language = ?, country = ?, city = ?, latitude = ?, longitude = ?,
        timezone = ?, selected_interests_json = ?, theme = ?, arabic_font_size = ?,
        notification_preferences_json = ?, prayer_calculation_method = ?, prayer_madhhab = ?,
        home_section_preferences_json = ?, updated_at = ?
      WHERE id = 1`,
      [
        p.onboardingCompleted ? 1 : 0,
        p.language,
        p.country,
        p.city,
        p.latitude,
        p.longitude,
        p.timezone,
        JSON.stringify(p.selectedInterests),
        p.theme,
        p.arabicFontSize,
        JSON.stringify(p.notificationPreferences),
        p.prayerCalculationMethod,
        p.prayerMadhhab,
        JSON.stringify(p.homeSectionPreferences),
        p.updatedAt,
      ]
    );

    await db.runAsync('DELETE FROM favorites');
    for (const f of snap.favorites) {
      await db.runAsync(
        'INSERT INTO favorites (id, dua_id, is_pinned_to_home, sort_order, collection_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [f.id, f.duaId, f.isPinnedToHome ? 1 : 0, f.sortOrder, f.collectionId, f.createdAt]
      );
    }

    await db.runAsync('DELETE FROM favorite_collections');
    for (const c of snap.favoriteCollections) {
      await db.runAsync(
        'INSERT INTO favorite_collections (id, name_bn, description_bn, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [c.id, c.nameBn, c.descriptionBn, c.createdAt, c.updatedAt]
      );
    }

    await db.runAsync('DELETE FROM user_fasting_plans');
    for (const fp of snap.userFastingPlans) {
      await db.runAsync(
        `INSERT INTO user_fasting_plans (
          id, fasting_rule_id, occurrence_id, recurring_mode, selected_dates_json, target_date,
          status, reminder_settings_json, notes, completed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          fp.id,
          fp.fastingRuleId,
          fp.occurrenceId,
          fp.recurringMode,
          JSON.stringify(fp.selectedDates),
          fp.targetDate,
          fp.status,
          JSON.stringify(fp.reminderSettings),
          fp.notes,
          fp.completedAt,
          fp.createdAt,
          fp.updatedAt,
        ]
      );
    }

    await db.runAsync('DELETE FROM daily_routines');
    for (const r of snap.dailyRoutines) {
      await db.runAsync(
        `INSERT INTO daily_routines (
          id, dua_id, title_bn, time_of_day, reminder_time_hhmm, recurrence, target_count,
          is_sunnah_prescribed, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.duaId,
          r.titleBn,
          r.timeOfDay,
          r.reminderTimeHhmm,
          r.recurrence,
          r.targetCount,
          r.isSunnahPrescribed ? 1 : 0,
          r.isActive ? 1 : 0,
          r.createdAt,
        ]
      );
    }

    await db.runAsync('DELETE FROM amal_completions');
    for (const ac of snap.amalCompletions) {
      await db.runAsync(
        'INSERT INTO amal_completions (id, routine_id, completion_date, current_count, is_completed, completed_at) VALUES (?, ?, ?, ?, ?, ?)',
        [ac.id, ac.routineId, ac.completionDate, ac.currentCount, ac.isCompleted ? 1 : 0, ac.completedAt]
      );
    }

    await db.runAsync('DELETE FROM tasbih_sessions');
    for (const ts of snap.tasbihSessions) {
      await db.runAsync(
        `INSERT INTO tasbih_sessions (
          id, dua_id, dhikr_title_bn, arabic_text, pronunciation_bn, meaning_bn, reference_bn,
          current_count, target_count, is_sunnah_target, total_lifetime_count, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ts.id,
          ts.duaId,
          ts.dhikrTitleBn,
          ts.arabicText,
          ts.pronunciationBn,
          ts.meaningBn,
          ts.referenceBn,
          ts.currentCount,
          ts.targetCount,
          ts.isSunnahTarget ? 1 : 0,
          ts.totalLifetimeCount,
          ts.updatedAt,
        ]
      );
    }

    await db.runAsync('DELETE FROM tasbih_history');
    for (const th of snap.tasbihHistory) {
      await db.runAsync(
        'INSERT INTO tasbih_history (id, session_id, dhikr_title_bn, completed_count, recorded_at) VALUES (?, ?, ?, ?, ?)',
        [th.id, th.sessionId, th.dhikrTitleBn, th.completedCount, th.recordedAt]
      );
    }

    await db.runAsync('DELETE FROM notifications');
    for (const n of snap.notifications) {
      await db.runAsync(
        `INSERT INTO notifications (
          id, os_notification_id, kind, reference_id, trigger_at, target_date,
          offset_days, route, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [n.id, n.osNotificationId, n.kind, n.referenceId, n.triggerAt, n.targetDate, n.offsetDays, n.route, n.status, n.createdAt]
      );
    }

    await db.runAsync('DELETE FROM calendar_overrides');
    for (const co of snap.calendarOverrides) {
      await db.runAsync(
        `INSERT INTO calendar_overrides (
          id, country, hijri_year, hijri_month, gregorian_start_date, month_length,
          date_status, date_source, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [co.id, co.country, co.hijriYear, co.hijriMonth, co.gregorianStartDate, co.monthLength, co.dateStatus, co.dateSource, co.updatedAt]
      );
    }

    await db.runAsync('DELETE FROM audio_downloads');
    for (const ad of snap.audioDownloads) {
      await db.runAsync(
        'INSERT INTO audio_downloads (id, audio_id, local_uri, file_size_bytes, downloaded_at) VALUES (?, ?, ?, ?, ?)',
        [ad.id, ad.audioId, ad.localUri, ad.fileSizeBytes, ad.downloadedAt]
      );
    }

    await db.runAsync('DELETE FROM content_reports');
    for (const cr of snap.contentReports) {
      await db.runAsync(
        'INSERT INTO content_reports (id, entity_type, entity_id, issue_type, description_bn, created_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [cr.id, cr.entityType, cr.entityId, cr.issueType, cr.descriptionBn, cr.createdAt, cr.status]
      );
    }
  });
}

async function seedCanonicalTablesSqlite(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT OR REPLACE INTO content_versions (version, released_at, checksum, notes_bn) VALUES (?, ?, ?, ?)',
      [
        CURRENT_CONTENT_VERSION.version,
        CURRENT_CONTENT_VERSION.releasedAt,
        CURRENT_CONTENT_VERSION.checksum,
        CURRENT_CONTENT_VERSION.notesBn,
      ]
    );

    // Clear stale category definitions cleanly (user favorites reference duas, not categories)
    await db.runAsync('DELETE FROM categories');
    for (const c of CATEGORIES) {
      await db.runAsync(
        'INSERT OR REPLACE INTO categories (id, slug, name_bn, name_en, icon_name, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
        [c.id, c.slug, c.nameBn, c.nameEn, c.iconName, c.sortOrder]
      );
    }

    const interestKeepPlaceholders = INTERESTS.map(() => '?').join(',');
    await db.runAsync(
      `DELETE FROM interests WHERE id NOT IN (${interestKeepPlaceholders})`,
      INTERESTS.map((i) => i.id)
    );
    for (const i of INTERESTS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO interests (id, slug, name_bn, name_en, description_bn) VALUES (?, ?, ?, ?, ?)',
        [i.id, i.slug, i.nameBn, i.nameEn, i.descriptionBn]
      );
    }

    for (const e of EVIDENCES) {
      await db.runAsync(
        `INSERT OR REPLACE INTO evidences (
          id, source_type, source_name, surah_name, surah_number, ayah_number,
          hadith_collection, hadith_number, hadith_grade, grading_authority,
          original_text, source_url, supported_claim, verification_status, reviewed_at, reviewer_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          e.id,
          e.sourceType,
          e.sourceName,
          e.surahName ?? null,
          e.surahNumber ?? null,
          e.ayahNumber ?? null,
          e.hadithCollection ?? null,
          e.hadithNumber ?? null,
          e.hadithGrade ?? null,
          e.gradingAuthority ?? null,
          e.originalText,
          e.sourceUrl,
          e.supportedClaim,
          e.verificationStatus,
          e.reviewedAt ?? null,
          e.reviewerId ?? null,
        ]
      );
    }

    for (const d of DUAS) {
      await db.runAsync(
        `INSERT INTO duas (
          id, slug, title_bn, title_en, arabic_text, arabic_normalized, pronunciation_bn,
          meaning_bn, search_keywords_json, category_ids_json, interest_ids_json, context_bn,
          prescribed_timing_bn, prescribed_count, prescribed_count_note_bn, virtues_bn,
          conditions_bn, scholarly_note_bn, evidence_ids_json, audio_id, is_quranic, is_daily_amal,
          content_type, how_to_bn, deed_tags_json, related_content_ids_json,
          review_status, is_demo_dataset, content_version, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          slug = excluded.slug,
          title_bn = excluded.title_bn,
          title_en = excluded.title_en,
          arabic_text = excluded.arabic_text,
          arabic_normalized = excluded.arabic_normalized,
          pronunciation_bn = excluded.pronunciation_bn,
          meaning_bn = excluded.meaning_bn,
          search_keywords_json = excluded.search_keywords_json,
          category_ids_json = excluded.category_ids_json,
          interest_ids_json = excluded.interest_ids_json,
          context_bn = excluded.context_bn,
          prescribed_timing_bn = excluded.prescribed_timing_bn,
          prescribed_count = excluded.prescribed_count,
          prescribed_count_note_bn = excluded.prescribed_count_note_bn,
          virtues_bn = excluded.virtues_bn,
          conditions_bn = excluded.conditions_bn,
          scholarly_note_bn = excluded.scholarly_note_bn,
          evidence_ids_json = excluded.evidence_ids_json,
          audio_id = excluded.audio_id,
          is_quranic = excluded.is_quranic,
          is_daily_amal = excluded.is_daily_amal,
          content_type = excluded.content_type,
          how_to_bn = excluded.how_to_bn,
          deed_tags_json = excluded.deed_tags_json,
          related_content_ids_json = excluded.related_content_ids_json,
          review_status = excluded.review_status,
          is_demo_dataset = excluded.is_demo_dataset,
          content_version = excluded.content_version,
          updated_at = excluded.updated_at`,
        [
          d.id,
          d.slug,
          d.titleBn,
          d.titleEn,
          d.arabicText,
          d.arabicNormalized,
          d.pronunciationBn,
          d.meaningBn,
          JSON.stringify(d.searchKeywords),
          JSON.stringify(d.categoryIds),
          JSON.stringify(d.interestIds),
          d.contextBn,
          d.prescribedTimingBn,
          d.prescribedCount,
          d.prescribedCountNoteBn,
          d.virtuesBn,
          d.conditionsBn,
          d.scholarlyNoteBn,
          JSON.stringify(d.evidenceIds),
          d.audioId,
          d.isQuranic ? 1 : 0,
          d.isDailyAmal ? 1 : 0,
          d.contentType ?? 'dua',
          d.howToBn ?? null,
          JSON.stringify(d.deedTags ?? []),
          JSON.stringify(d.relatedContentIds ?? []),
          d.reviewStatus,
          d.isDemoDataset ? 1 : 0,
          d.contentVersion,
          d.createdAt,
          d.updatedAt,
        ]
      );
    }

    for (const a of AUDIO_ASSETS) {
      await db.runAsync(
        `INSERT INTO audio_assets (
          id, dua_id, reciter_name_bn, remote_url, bundled_asset_key, duration_ms,
          license_note, is_verified_recording, checksum
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          dua_id = excluded.dua_id,
          reciter_name_bn = excluded.reciter_name_bn,
          remote_url = excluded.remote_url,
          bundled_asset_key = excluded.bundled_asset_key,
          duration_ms = excluded.duration_ms,
          license_note = excluded.license_note,
          is_verified_recording = excluded.is_verified_recording,
          checksum = excluded.checksum`,
        [
          a.id,
          a.duaId,
          a.reciterNameBn,
          a.remoteUrl,
          a.bundledAssetKey,
          a.durationMs,
          a.licenseNote,
          a.isVerifiedRecording ? 1 : 0,
          a.checksum,
        ]
      );
    }

    for (const f of FASTING_RULES) {
      await db.runAsync(
        `INSERT INTO fasting_rules (
          id, slug, title_bn, rule_type, hijri_month, hijri_days_json, weekdays_json,
          recommended_day_count, consecutive_requirement, classification_bn, eligible_audience_bn,
          conditions_bn, restrictions_bn, virtues_bn, scholarly_note_bn, evidence_ids_json,
          related_dua_ids_json, review_status, is_demo_dataset
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          slug = excluded.slug,
          title_bn = excluded.title_bn,
          rule_type = excluded.rule_type,
          hijri_month = excluded.hijri_month,
          hijri_days_json = excluded.hijri_days_json,
          weekdays_json = excluded.weekdays_json,
          recommended_day_count = excluded.recommended_day_count,
          consecutive_requirement = excluded.consecutive_requirement,
          classification_bn = excluded.classification_bn,
          eligible_audience_bn = excluded.eligible_audience_bn,
          conditions_bn = excluded.conditions_bn,
          restrictions_bn = excluded.restrictions_bn,
          virtues_bn = excluded.virtues_bn,
          scholarly_note_bn = excluded.scholarly_note_bn,
          evidence_ids_json = excluded.evidence_ids_json,
          related_dua_ids_json = excluded.related_dua_ids_json,
          review_status = excluded.review_status,
          is_demo_dataset = excluded.is_demo_dataset`,
        [
          f.id,
          f.slug,
          f.titleBn,
          f.ruleType,
          f.hijriMonth,
          JSON.stringify(f.hijriDays),
          JSON.stringify(f.weekdays),
          f.recommendedDayCount,
          f.consecutiveRequirement ? 1 : 0,
          f.classificationBn,
          f.eligibleAudienceBn,
          f.conditionsBn,
          f.restrictionsBn,
          f.virtuesBn,
          f.scholarlyNoteBn ?? null,
          JSON.stringify(f.evidenceIds),
          JSON.stringify(f.relatedDuaIds),
          f.reviewStatus,
          f.isDemoDataset ? 1 : 0,
        ]
      );
    }

    for (const ev of ISLAMIC_EVENTS) {
      await db.runAsync(
        `INSERT OR REPLACE INTO islamic_events (
          id, slug, title_bn, hijri_month, hijri_day, hijri_day_end, is_historically_certain,
          summary_bn, scholarly_note_bn, recommended_fasting_rule_id, evidence_ids_json,
          review_status, is_demo_dataset
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ev.id,
          ev.slug,
          ev.titleBn,
          ev.hijriMonth,
          ev.hijriDay,
          ev.hijriDayEnd ?? null,
          ev.isHistoricallyCertain ? 1 : 0,
          ev.summaryBn,
          ev.scholarlyNoteBn,
          ev.recommendedFastingRuleId,
          JSON.stringify(ev.evidenceIds),
          ev.reviewStatus,
          ev.isDemoDataset ? 1 : 0,
        ]
      );
    }

    // Archive any previously seeded duas/events withdrawn from canonical seed dataset
    // without breaking user favorites or custom routines referencing them
    if (DUAS.length > 0) {
      const keepDuaPlaceholders = DUAS.map(() => '?').join(',');
      await db.runAsync(
        `UPDATE duas SET review_status = 'archived' WHERE id NOT IN (${keepDuaPlaceholders})`,
        DUAS.map((d) => d.id)
      );
    }
    if (ISLAMIC_EVENTS.length > 0) {
      const keepEventPlaceholders = ISLAMIC_EVENTS.map(() => '?').join(',');
      await db.runAsync(
        `DELETE FROM islamic_events WHERE id NOT IN (${keepEventPlaceholders})`,
        ISLAMIC_EVENTS.map((e) => e.id)
      );
    }
  });
}

async function seedDefaultUserTablesSqlite(db: SQLite.SQLiteDatabase): Promise<void> {
  const existingPrefs = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM user_preferences WHERE id = 1'
  );
  if (existingPrefs) return;

  const p = DEFAULT_USER_PREFERENCES;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO user_preferences (
        id, onboarding_completed, language, country, city, latitude, longitude, timezone,
        selected_interests_json, theme, arabic_font_size, notification_preferences_json,
        prayer_calculation_method, prayer_madhhab, home_section_preferences_json, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.onboardingCompleted ? 1 : 0,
        p.language,
        p.country,
        p.city,
        p.latitude,
        p.longitude,
        p.timezone,
        JSON.stringify(p.selectedInterests),
        p.theme,
        p.arabicFontSize,
        JSON.stringify(p.notificationPreferences),
        p.prayerCalculationMethod,
        p.prayerMadhhab,
        JSON.stringify(p.homeSectionPreferences),
        p.updatedAt,
      ]
    );

    for (const col of DEFAULT_FAVORITE_COLLECTIONS) {
      await db.runAsync(
        'INSERT OR IGNORE INTO favorite_collections (id, name_bn, description_bn, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [col.id, col.nameBn, col.descriptionBn, col.createdAt, col.updatedAt]
      );
    }

    for (const r of DEFAULT_DAILY_ROUTINES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO daily_routines (
          id, dua_id, title_bn, time_of_day, reminder_time_hhmm, recurrence, target_count,
          is_sunnah_prescribed, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.duaId,
          r.titleBn,
          r.timeOfDay,
          r.reminderTimeHhmm,
          r.recurrence,
          r.targetCount,
          r.isSunnahPrescribed ? 1 : 0,
          r.isActive ? 1 : 0,
          r.createdAt,
        ]
      );
    }

    for (const t of DEFAULT_TASBIH_SESSIONS) {
      await db.runAsync(
        `INSERT OR IGNORE INTO tasbih_sessions (
          id, dua_id, dhikr_title_bn, arabic_text, pronunciation_bn, meaning_bn,
          reference_bn, current_count, target_count, is_sunnah_target, total_lifetime_count, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.id,
          t.duaId,
          t.dhikrTitleBn,
          t.arabicText,
          t.pronunciationBn,
          t.meaningBn,
          t.referenceBn,
          t.currentCount,
          t.targetCount,
          t.isSunnahTarget ? 1 : 0,
          t.totalLifetimeCount,
          t.updatedAt,
        ]
      );
    }
  });
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function readAllFromSqlite(db: SQLite.SQLiteDatabase): Promise<DatabaseSnapshot> {
  const prefsRow = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM user_preferences WHERE id = 1'
  );
  const userPreferences: UserPreferences = prefsRow
    ? {
      onboardingCompleted: Boolean(prefsRow.onboarding_completed),
      language: (prefsRow.language as 'bn' | 'en') ?? 'bn',
      country: String(prefsRow.country ?? 'BD'),
      city: String(prefsRow.city ?? 'Dhaka'),
      latitude: Number(prefsRow.latitude ?? 23.8103),
      longitude: Number(prefsRow.longitude ?? 90.4125),
      timezone: String(prefsRow.timezone ?? 'Asia/Dhaka'),
      selectedInterests: safeParseJson(prefsRow.selected_interests_json, DEFAULT_USER_PREFERENCES.selectedInterests),
      theme: (prefsRow.theme as UserPreferences['theme']) ?? 'light',
      arabicFontSize: Number(prefsRow.arabic_font_size ?? 20),
      notificationPreferences: {
        ...DEFAULT_USER_PREFERENCES.notificationPreferences,
        ...safeParseJson(
          prefsRow.notification_preferences_json,
          DEFAULT_USER_PREFERENCES.notificationPreferences
        ),
      },
      prayerCalculationMethod:
        (prefsRow.prayer_calculation_method as UserPreferences['prayerCalculationMethod']) ??
        'Karachi',
      prayerMadhhab:
        (prefsRow.prayer_madhhab as UserPreferences['prayerMadhhab']) ?? 'Hanafi',
      homeSectionPreferences: {
        ...DEFAULT_USER_PREFERENCES.homeSectionPreferences,
        ...safeParseJson(
          prefsRow.home_section_preferences_json,
          DEFAULT_USER_PREFERENCES.homeSectionPreferences
        ),
      },
      updatedAt: String(prefsRow.updated_at ?? new Date().toISOString()),
    }
    : { ...DEFAULT_USER_PREFERENCES };

  const favRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM favorites ORDER BY sort_order ASC'
  );
  const colRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM favorite_collections ORDER BY created_at ASC'
  );
  const planRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM user_fasting_plans ORDER BY target_date ASC'
  );
  const routineRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM daily_routines ORDER BY created_at ASC'
  );
  const completionRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM amal_completions'
  );
  const tasbihRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasbih_sessions'
  );
  const tasbihHistoryRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM tasbih_history ORDER BY recorded_at DESC'
  );
  const notifRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM notifications ORDER BY trigger_at ASC'
  );
  const overrideRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM calendar_overrides'
  );
  const downloadRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM audio_downloads'
  );
  const reportRows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM content_reports ORDER BY created_at DESC'
  );

  return {
    schemaVersion: SCHEMA_VERSION,
    categories: [...CATEGORIES],
    interests: [...INTERESTS],
    evidences: [...EVIDENCES],
    duas: [...DUAS],
    audioAssets: [...AUDIO_ASSETS],
    audioDownloads: downloadRows.map((r) => ({
      id: String(r.id),
      audioId: String(r.audio_id),
      localUri: String(r.local_uri),
      fileSizeBytes: Number(r.file_size_bytes),
      downloadedAt: String(r.downloaded_at),
    })),
    fastingRules: [...FASTING_RULES],
    islamicEvents: [...ISLAMIC_EVENTS],
    calendarOverrides: overrideRows.map((r) => ({
      id: String(r.id),
      country: String(r.country),
      hijriYear: Number(r.hijri_year),
      hijriMonth: Number(r.hijri_month),
      gregorianStartDate: String(r.gregorian_start_date),
      monthLength: Number(r.month_length) as 29 | 30,
      dateStatus: r.date_status as CalendarOverride['dateStatus'],
      dateSource: String(r.date_source),
      updatedAt: String(r.updated_at),
    })),
    fastingOccurrences: [],
    userPreferences,
    favoriteCollections: colRows.map((r) => ({
      id: String(r.id),
      nameBn: String(r.name_bn),
      descriptionBn: r.description_bn ? String(r.description_bn) : null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    })),
    favorites: favRows.map((r) => ({
      id: String(r.id),
      duaId: String(r.dua_id),
      isPinnedToHome: Boolean(r.is_pinned_to_home),
      sortOrder: Number(r.sort_order),
      collectionId: r.collection_id ? String(r.collection_id) : null,
      createdAt: String(r.created_at),
    })),
    userFastingPlans: planRows.map((r) => ({
      id: String(r.id),
      fastingRuleId: String(r.fasting_rule_id),
      occurrenceId: r.occurrence_id ? String(r.occurrence_id) : null,
      recurringMode: (r.recurring_mode as 'single' | 'every_occurrence') ?? 'single',
      selectedDates: JSON.parse(String(r.selected_dates_json ?? '[]')),
      targetDate: String(r.target_date),
      status: r.status as UserFastingPlan['status'],
      reminderSettings: JSON.parse(String(r.reminder_settings_json)),
      notes: r.notes ? String(r.notes) : null,
      completedAt: r.completed_at ? String(r.completed_at) : null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    })),
    dailyRoutines: routineRows.map((r) => ({
      id: String(r.id),
      duaId: r.dua_id ? String(r.dua_id) : null,
      titleBn: String(r.title_bn),
      timeOfDay: r.time_of_day as DailyRoutine['timeOfDay'],
      reminderTimeHhmm: r.reminder_time_hhmm ? String(r.reminder_time_hhmm) : null,
      recurrence: (r.recurrence as DailyRoutine['recurrence']) ?? 'daily',
      targetCount: Number(r.target_count),
      isSunnahPrescribed: Boolean(r.is_sunnah_prescribed),
      isActive: Boolean(r.is_active),
      createdAt: String(r.created_at),
    })),
    amalCompletions: completionRows.map((r) => ({
      id: String(r.id),
      routineId: String(r.routine_id),
      completionDate: String(r.completion_date),
      currentCount: Number(r.current_count),
      isCompleted: Boolean(r.is_completed),
      completedAt: r.completed_at ? String(r.completed_at) : null,
    })),
    tasbihSessions: tasbihRows.map((r) => ({
      id: String(r.id),
      duaId: r.dua_id ? String(r.dua_id) : null,
      dhikrTitleBn: String(r.dhikr_title_bn),
      arabicText: String(r.arabic_text),
      pronunciationBn: String(r.pronunciation_bn),
      meaningBn: String(r.meaning_bn),
      referenceBn: String(r.reference_bn),
      currentCount: Number(r.current_count),
      targetCount: r.target_count !== null && r.target_count !== undefined ? Number(r.target_count) : null,
      isSunnahTarget: Boolean(r.is_sunnah_target),
      totalLifetimeCount: Number(r.total_lifetime_count),
      updatedAt: String(r.updated_at),
    })),
    tasbihHistory: tasbihHistoryRows.map((r) => ({
      id: String(r.id),
      sessionId: String(r.session_id),
      dhikrTitleBn: String(r.dhikr_title_bn),
      completedCount: Number(r.completed_count),
      recordedAt: String(r.recorded_at),
    })),
    notifications: notifRows.map((r) => ({
      id: String(r.id),
      osNotificationId: r.os_notification_id ? String(r.os_notification_id) : null,
      kind: r.kind as 'fasting' | 'amal',
      referenceId: String(r.reference_id),
      triggerAt: String(r.trigger_at),
      targetDate: String(r.target_date),
      offsetDays: Number(r.offset_days),
      route: String(r.route),
      status: r.status as ScheduledNotificationRecord['status'],
      createdAt: String(r.created_at),
    })),
    contentReports: reportRows.map((r) => ({
      id: String(r.id),
      entityType: r.entity_type as ContentReport['entityType'],
      entityId: String(r.entity_id),
      issueType: String(r.issue_type),
      descriptionBn: String(r.description_bn),
      createdAt: String(r.created_at),
      status: r.status as ContentReport['status'],
    })),
  };
}

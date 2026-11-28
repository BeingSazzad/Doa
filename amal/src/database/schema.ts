export const SCHEMA_VERSION = 2;

export const SQL_CREATE_TABLES = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS content_versions (
  version TEXT PRIMARY KEY,
  released_at TEXT NOT NULL,
  checksum TEXT NOT NULL,
  notes_bn TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS interests (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidences (
  id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL,
  source_name TEXT NOT NULL,
  surah_name TEXT,
  surah_number INTEGER,
  ayah_number TEXT,
  hadith_collection TEXT,
  hadith_number TEXT,
  hadith_grade TEXT,
  grading_authority TEXT,
  original_text TEXT NOT NULL,
  source_url TEXT NOT NULL,
  supported_claim TEXT NOT NULL,
  verification_status TEXT NOT NULL,
  reviewed_at TEXT,
  reviewer_id TEXT
);

CREATE TABLE IF NOT EXISTS duas (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  arabic_text TEXT NOT NULL,
  arabic_normalized TEXT NOT NULL,
  pronunciation_bn TEXT NOT NULL,
  meaning_bn TEXT NOT NULL,
  search_keywords_json TEXT NOT NULL,
  category_ids_json TEXT NOT NULL,
  interest_ids_json TEXT NOT NULL,
  context_bn TEXT NOT NULL,
  prescribed_timing_bn TEXT,
  prescribed_count INTEGER,
  prescribed_count_note_bn TEXT,
  virtues_bn TEXT,
  conditions_bn TEXT,
  scholarly_note_bn TEXT,
  evidence_ids_json TEXT NOT NULL,
  audio_id TEXT,
  is_quranic INTEGER NOT NULL DEFAULT 0,
  is_daily_amal INTEGER NOT NULL DEFAULT 0,
  content_type TEXT NOT NULL DEFAULT 'dua',
  how_to_bn TEXT,
  deed_tags_json TEXT NOT NULL DEFAULT '[]',
  related_content_ids_json TEXT NOT NULL DEFAULT '[]',
  review_status TEXT NOT NULL,
  is_demo_dataset INTEGER NOT NULL DEFAULT 1,
  content_version TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audio_assets (
  id TEXT PRIMARY KEY,
  dua_id TEXT NOT NULL,
  reciter_name_bn TEXT NOT NULL,
  remote_url TEXT,
  bundled_asset_key TEXT,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  license_note TEXT NOT NULL,
  is_verified_recording INTEGER NOT NULL DEFAULT 0,
  checksum TEXT,
  FOREIGN KEY (dua_id) REFERENCES duas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audio_downloads (
  id TEXT PRIMARY KEY,
  audio_id TEXT NOT NULL UNIQUE,
  local_uri TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  downloaded_at TEXT NOT NULL,
  FOREIGN KEY (audio_id) REFERENCES audio_assets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fasting_rules (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  hijri_month INTEGER,
  hijri_days_json TEXT NOT NULL,
  weekdays_json TEXT NOT NULL,
  recommended_day_count INTEGER,
  consecutive_requirement INTEGER NOT NULL DEFAULT 0,
  classification_bn TEXT NOT NULL,
  eligible_audience_bn TEXT NOT NULL,
  conditions_bn TEXT NOT NULL,
  restrictions_bn TEXT NOT NULL,
  virtues_bn TEXT,
  scholarly_note_bn TEXT,
  evidence_ids_json TEXT NOT NULL,
  related_dua_ids_json TEXT NOT NULL,
  review_status TEXT NOT NULL,
  is_demo_dataset INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS islamic_events (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL,
  hijri_month INTEGER NOT NULL,
  hijri_day INTEGER NOT NULL,
  hijri_day_end INTEGER,
  is_historically_certain INTEGER NOT NULL DEFAULT 1,
  summary_bn TEXT NOT NULL,
  scholarly_note_bn TEXT NOT NULL,
  recommended_fasting_rule_id TEXT,
  evidence_ids_json TEXT NOT NULL,
  review_status TEXT NOT NULL,
  is_demo_dataset INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS calendar_overrides (
  id TEXT PRIMARY KEY,
  country TEXT NOT NULL,
  hijri_year INTEGER NOT NULL,
  hijri_month INTEGER NOT NULL,
  gregorian_start_date TEXT NOT NULL,
  month_length INTEGER NOT NULL,
  date_status TEXT NOT NULL,
  date_source TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(country, hijri_year, hijri_month)
);

CREATE TABLE IF NOT EXISTS fasting_occurrences (
  id TEXT PRIMARY KEY,
  fasting_rule_id TEXT NOT NULL,
  hijri_year INTEGER NOT NULL,
  hijri_month INTEGER NOT NULL,
  hijri_day INTEGER NOT NULL,
  hijri_date_label TEXT NOT NULL,
  local_gregorian_date TEXT NOT NULL,
  saudi_gregorian_date TEXT,
  country TEXT NOT NULL,
  timezone TEXT NOT NULL,
  date_status TEXT NOT NULL,
  date_source TEXT NOT NULL,
  calendar_version TEXT NOT NULL,
  FOREIGN KEY (fasting_rule_id) REFERENCES fasting_rules(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_preferences (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'bn',
  country TEXT NOT NULL DEFAULT 'BD',
  city TEXT NOT NULL DEFAULT 'Dhaka',
  latitude REAL NOT NULL DEFAULT 23.8103,
  longitude REAL NOT NULL DEFAULT 90.4125,
  timezone TEXT NOT NULL DEFAULT 'Asia/Dhaka',
  selected_interests_json TEXT NOT NULL DEFAULT '[]',
  theme TEXT NOT NULL DEFAULT 'light',
  arabic_font_size INTEGER NOT NULL DEFAULT 26,
  notification_preferences_json TEXT NOT NULL,
  prayer_calculation_method TEXT NOT NULL DEFAULT 'Karachi',
  prayer_madhhab TEXT NOT NULL DEFAULT 'Hanafi',
  home_section_preferences_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favorite_collections (
  id TEXT PRIMARY KEY,
  name_bn TEXT NOT NULL,
  description_bn TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  id TEXT PRIMARY KEY,
  dua_id TEXT NOT NULL UNIQUE,
  is_pinned_to_home INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  collection_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (dua_id) REFERENCES duas(id) ON DELETE CASCADE,
  FOREIGN KEY (collection_id) REFERENCES favorite_collections(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS user_fasting_plans (
  id TEXT PRIMARY KEY,
  fasting_rule_id TEXT NOT NULL,
  occurrence_id TEXT,
  recurring_mode TEXT NOT NULL DEFAULT 'single',
  selected_dates_json TEXT NOT NULL,
  target_date TEXT NOT NULL,
  status TEXT NOT NULL,
  reminder_settings_json TEXT NOT NULL,
  notes TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(fasting_rule_id, target_date),
  FOREIGN KEY (fasting_rule_id) REFERENCES fasting_rules(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_routines (
  id TEXT PRIMARY KEY,
  dua_id TEXT,
  title_bn TEXT NOT NULL,
  time_of_day TEXT NOT NULL,
  reminder_time_hhmm TEXT,
  recurrence TEXT NOT NULL DEFAULT 'daily',
  target_count INTEGER NOT NULL DEFAULT 1,
  is_sunnah_prescribed INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY (dua_id) REFERENCES duas(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS amal_completions (
  id TEXT PRIMARY KEY,
  routine_id TEXT NOT NULL,
  completion_date TEXT NOT NULL,
  current_count INTEGER NOT NULL DEFAULT 0,
  is_completed INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  UNIQUE(routine_id, completion_date),
  FOREIGN KEY (routine_id) REFERENCES daily_routines(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tasbih_sessions (
  id TEXT PRIMARY KEY,
  dua_id TEXT,
  dhikr_title_bn TEXT NOT NULL,
  arabic_text TEXT NOT NULL,
  pronunciation_bn TEXT NOT NULL,
  meaning_bn TEXT NOT NULL,
  reference_bn TEXT NOT NULL,
  current_count INTEGER NOT NULL DEFAULT 0,
  target_count INTEGER,
  is_sunnah_target INTEGER NOT NULL DEFAULT 0,
  total_lifetime_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasbih_history (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  dhikr_title_bn TEXT NOT NULL,
  completed_count INTEGER NOT NULL,
  recorded_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES tasbih_sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  os_notification_id TEXT,
  kind TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  trigger_at TEXT NOT NULL,
  target_date TEXT NOT NULL,
  offset_days INTEGER NOT NULL DEFAULT 0,
  route TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS content_reports (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  issue_type TEXT NOT NULL,
  description_bn TEXT NOT NULL,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS content_review_history (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  note TEXT NOT NULL,
  recorded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_duas_review_status ON duas(review_status);
CREATE INDEX IF NOT EXISTS idx_fasting_occ_date ON fasting_occurrences(local_gregorian_date);
CREATE INDEX IF NOT EXISTS idx_user_plans_date ON user_fasting_plans(target_date);
CREATE INDEX IF NOT EXISTS idx_notifications_ref ON notifications(reference_id);
`;

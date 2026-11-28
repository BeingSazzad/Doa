# AMAL (আমল) — Database Schema & Persistence (`DATABASE.md`)

---

## 1. Storage Engine

- **Native (Android / iOS):** `expo-sqlite` (`amal_v1.db`) with `PRAGMA foreign_keys = ON;`, transactional migrations (`schema_migrations`), and indexed lookup columns.
- **Expo Web Preview:** Browser storage adapter implementing the same repository interface backed by `localStorage` / in-memory store so PC browser visual inspection uses real dynamic application state.

---

## 2. Entity Relationship Overview

```text
evidences ◄────── dua_evidences ──────► duas ◄────── dua_categories ──────► categories
                                          │
                                          ├──► audio_assets ──► audio_downloads
                                          ├──► favorites ◄──► favorite_collections
                                          └──► daily_routines ──► amal_completions

fasting_rules ◄── fasting_rule_evidences ──► evidences
      │
      ├──► fasting_occurrences (BD local + Saudi ref + dateStatus)
      │          │
      └──────────┴──► user_fasting_plans ──► notifications (scheduled OS IDs)
```

---

## 3. Canonical Tables

### Religious Content Tables (Versioned, Read-Only to Users)
1. **`categories`**: `id`, `slug`, `name_bn`, `name_en`, `icon_name`, `sort_order`.
2. **`interests`**: `id`, `slug`, `name_bn`, `name_en`, `description_bn`.
3. **`evidences`**: `id`, `source_type` (`quran`|`hadith`|`scholarly_consensus`), `source_name`, `surah_name`, `surah_number`, `ayah_number`, `hadith_collection`, `hadith_number`, `hadith_grade`, `grading_authority`, `original_text`, `source_url`, `supported_claim`, `verification_status`, `reviewed_at`, `reviewer_id`.
4. **`duas`**: `id`, `slug`, `title_bn`, `title_en`, `arabic_text`, `arabic_normalized`, `pronunciation_bn`, `meaning_bn`, `search_keywords`, `category_ids_json`, `interest_ids_json`, `context_bn`, `prescribed_timing_bn`, `prescribed_count`, `prescribed_count_note_bn`, `virtues_bn`, `conditions_bn`, `scholarly_note_bn`, `evidence_ids_json`, `audio_id`, `is_quranic`, `is_daily_amal`, `review_status`, `is_demo_dataset`, `content_version`, `created_at`, `updated_at`.
5. **`audio_assets`**: `id`, `dua_id`, `reciter_name_bn`, `remote_url`, `bundled_asset_key`, `duration_ms`, `license_note`, `is_verified_recording`, `checksum`.
6. **`fasting_rules`**: `id`, `slug`, `title_bn`, `rule_type` (`single_date`|`multi_date_fixed`|`flexible_monthly`|`weekly_recurring`|`monthly_recurring`|`alternate_day`), `hijri_month`, `hijri_days_json`, `weekdays_json`, `recommended_day_count`, `consecutive_requirement`, `classification_bn`, `eligible_audience_bn`, `conditions_bn`, `restrictions_bn`, `virtues_bn`, `evidence_ids_json`, `related_dua_ids_json`, `review_status`, `is_demo_dataset`.
7. **`islamic_events`**: `id`, `slug`, `title_bn`, `hijri_month`, `hijri_day`, `is_historically_certain`, `summary_bn`, `scholarly_note_bn`, `recommended_fasting_rule_id`, `evidence_ids_json`, `review_status`.
8. **`calendar_overrides`**: `id`, `country`, `hijri_year`, `hijri_month`, `gregorian_start_date`, `month_length`, `date_status` (`estimated`|`confirmed`), `date_source`, `updated_at`.
9. **`fasting_occurrences`**: `id`, `fasting_rule_id`, `hijri_year`, `hijri_month`, `hijri_day`, `hijri_date_label`, `local_gregorian_date`, `saudi_gregorian_date`, `country`, `timezone`, `date_status`, `date_source`, `calendar_version`.
10. **`content_versions`** & **`content_review_history`**: Tracks dataset version (`1.0.0-demo`), checksums, and audit trail.

### User Data Tables (Local-First, Exportable, Deletable)
11. **`user_preferences`**: Single-row (`id = 1`) storing `onboarding_completed`, `language`, `country`, `city`, `latitude`, `longitude`, `timezone`, `selected_interests_json`, `theme` (`system`|`light`|`dark`), `arabic_font_size`, `notification_preferences_json`, `prayer_calculation_method`, `prayer_madhhab`, `home_section_preferences_json`, `updated_at`.
12. **`favorites`**: `id`, `dua_id` (UNIQUE), `is_pinned_to_home`, `sort_order`, `collection_id`, `created_at`.
13. **`favorite_collections`**: `id`, `name_bn`, `description_bn`, `created_at`, `updated_at`.
14. **`user_fasting_plans`**: `id`, `fasting_rule_id`, `occurrence_id`, `recurring_mode` (`single`|`every_occurrence`), `selected_dates_json`, `target_date`, `status` (`planned`|`upcoming`|`today`|`completed`|`skipped`|`cancelled`), `reminder_settings_json`, `notes`, `completed_at`, `created_at`, `updated_at`.
15. **`daily_routines`**: `id`, `dua_id`, `title_bn`, `time_of_day` (`morning`|`evening`|`after_salah`|`before_sleep`|`after_waking`|`anytime`), `reminder_time_hhmm`, `recurrence`, `target_count`, `is_sunnah_prescribed`, `is_active`, `created_at`.
16. **`amal_completions`**: `id`, `routine_id`, `completion_date` (YYYY-MM-DD), `current_count`, `is_completed`, `completed_at`, UNIQUE(`routine_id`, `completion_date`).
17. **`tasbih_sessions`**: `id`, `dua_id`, `dhikr_title_bn`, `arabic_text`, `pronunciation_bn`, `meaning_bn`, `reference_bn`, `current_count`, `target_count`, `is_sunnah_target`, `total_lifetime_count`, `updated_at`.
18. **`tasbih_history`**: `id`, `session_id`, `dhikr_title_bn`, `completed_count`, `recorded_at`.
19. **`audio_downloads`**: `id`, `audio_id` (UNIQUE), `local_uri`, `file_size_bytes`, `downloaded_at`.
20. **`notifications`**: `id`, `os_notification_id`, `kind` (`fasting`|`amal`), `reference_id`, `trigger_at`, `target_date`, `offset_days`, `route`, `status` (`scheduled`|`cancelled`|`permission_denied`|`unsupported`), `created_at`.
21. **`content_reports`**: `id`, `entity_type`, `entity_id`, `issue_type`, `description_bn`, `created_at`, `status` (`saved_locally`|`queued`).

---

## 4. Integrity & Uniqueness Guarantees
- Foreign keys & `UNIQUE` constraints prevent duplicate favorites (`dua_id`), duplicate fasting plans for the same `(fasting_rule_id, target_date)`, and duplicate daily completion rows for `(routine_id, completion_date)`.
- Fasting history counts **unique completed `target_date` values** (`COUNT(DISTINCT target_date)`) so overlapping Sunnah intentions on one day (e.g., Monday + Ayyam al-Bid) never inflate total fast days.
- Deleting a user's personal data clears all user tables while preserving canonical Islamic content.

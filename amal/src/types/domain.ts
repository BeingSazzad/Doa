export type ReviewStatus =
  | 'draft'
  | 'source_verified'
  | 'translation_reviewed'
  | 'pending_scholar_review'
  | 'approved'
  | 'rejected'
  | 'archived';

export type SourceType = 'quran' | 'hadith' | 'scholarly_consensus';

export type HadithGrade =
  | 'sahih'
  | 'hasan'
  | 'sahih_li_ghayrihi'
  | 'hasan_li_ghayrihi'
  | 'mutawatir'
  | 'agreed_upon';

export interface Evidence {
  id: string;
  sourceType: SourceType;
  sourceName: string;
  surahName?: string | null;
  surahNumber?: number | null;
  ayahNumber?: string | null;
  hadithCollection?: string | null;
  hadithNumber?: string | null;
  hadithGrade?: HadithGrade | null;
  gradingAuthority?: string | null;
  originalText: string;
  sourceUrl: string;
  supportedClaim: string;
  verificationStatus: ReviewStatus;
  reviewedAt?: string | null;
  reviewerId?: string | null;
}

export interface Category {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  iconName: string;
  sortOrder: number;
}

export interface Interest {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
}

export type IslamicContentType = 'dua' | 'dhikr' | 'action' | 'quran_amal' | 'social_deed';

export type DeedCollectionTag =
  | 'daily'
  | 'friday'
  | 'salah'
  | 'after_salah'
  | 'dhikr'
  | 'before_sleep'
  | 'quran'
  | 'fasting'
  | 'charity_social'
  | 'special_time'
  | 'ongoing_sadaqah';

export interface Dua {
  id: string;
  slug: string;
  contentType?: IslamicContentType;
  titleBn: string;
  titleEn: string;
  arabicText: string;
  arabicNormalized: string;
  pronunciationBn: string;
  meaningBn: string;
  howToBn?: string | null;
  searchKeywords: string[];
  categoryIds: string[];
  interestIds: string[];
  deedTags?: DeedCollectionTag[];
  relatedContentIds?: string[];
  contextBn: string;
  prescribedTimingBn: string | null;
  prescribedCount: number | null;
  prescribedCountNoteBn: string | null;
  virtuesBn: string | null;
  conditionsBn: string | null;
  scholarlyNoteBn: string | null;
  evidenceIds: string[];
  audioId: string | null;
  isQuranic: boolean;
  isDailyAmal: boolean;
  reviewStatus: ReviewStatus;
  isDemoDataset: boolean;
  contentVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface AudioAsset {
  id: string;
  duaId: string;
  reciterNameBn: string;
  remoteUrl: string | null;
  remoteUrls?: string[];
  bundledAssetKey: string | null;
  durationMs: number;
  licenseNote: string;
  isVerifiedRecording: boolean;
  checksum: string | null;
}

export interface AudioDownload {
  id: string;
  audioId: string;
  localUri: string;
  fileSizeBytes: number;
  downloadedAt: string;
}

export type FastingRuleType =
  | 'single_date'
  | 'multi_date_fixed'
  | 'flexible_monthly'
  | 'weekly_recurring'
  | 'monthly_recurring'
  | 'alternate_day';

export interface FastingRule {
  id: string;
  slug: string;
  titleBn: string;
  ruleType: FastingRuleType;
  hijriMonth: number | null;
  hijriDays: number[];
  weekdays: number[]; // 0=Sunday .. 6=Saturday
  recommendedDayCount: number | null;
  consecutiveRequirement: boolean;
  classificationBn: string;
  eligibleAudienceBn: string;
  conditionsBn: string;
  restrictionsBn: string;
  virtuesBn: string | null;
  scholarlyNoteBn?: string | null;
  evidenceIds: string[];
  relatedDuaIds: string[];
  reviewStatus: ReviewStatus;
  isDemoDataset: boolean;
}

export type DateStatus = 'estimated' | 'confirmed';

export interface FastingOccurrence {
  id: string;
  fastingRuleId: string;
  hijriYear: number;
  hijriMonth: number;
  hijriDay: number;
  hijriDateLabel: string;
  localGregorianDate: string; // YYYY-MM-DD in local timezone
  saudiGregorianDate: string | null;
  country: string;
  timezone: string;
  dateStatus: DateStatus;
  dateSource: string;
  calendarVersion: string;
}

export type FastingPlanStatus =
  | 'planned'
  | 'upcoming'
  | 'today'
  | 'completed'
  | 'skipped'
  | 'cancelled';

export interface FastingReminderSettings {
  twoDaysBefore: boolean;
  oneDayBefore: boolean;
  sevenDaysBefore: boolean;
  suhoorReminder: boolean;
  fajrReminder: boolean;
  iftarReminder: boolean;
  postIftarCompletionPrompt: boolean;
}

export interface UserFastingPlan {
  id: string;
  fastingRuleId: string;
  occurrenceId: string | null;
  recurringMode: 'single' | 'every_occurrence';
  selectedDates: string[];
  targetDate: string; // YYYY-MM-DD
  status: FastingPlanStatus;
  reminderSettings: FastingReminderSettings;
  notes: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IslamicEvent {
  id: string;
  slug: string;
  titleBn: string;
  hijriMonth: number;
  hijriDay: number;
  hijriDayEnd?: number | null;
  isHistoricallyCertain: boolean;
  summaryBn: string;
  scholarlyNoteBn: string;
  recommendedFastingRuleId: string | null;
  evidenceIds: string[];
  reviewStatus: ReviewStatus;
  isDemoDataset: boolean;
}

export interface CalendarOverride {
  id: string;
  country: string;
  hijriYear: number;
  hijriMonth: number;
  gregorianStartDate: string; // YYYY-MM-DD
  monthLength: 29 | 30;
  dateStatus: DateStatus;
  dateSource: string;
  updatedAt: string;
}

export interface Favorite {
  id: string;
  duaId: string;
  isPinnedToHome: boolean;
  sortOrder: number;
  collectionId: string | null;
  createdAt: string;
}

export interface FavoriteCollection {
  id: string;
  nameBn: string;
  descriptionBn: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AmalTimeOfDay =
  | 'morning'
  | 'evening'
  | 'after_salah'
  | 'before_sleep'
  | 'after_waking'
  | 'anytime';

export interface DailyRoutine {
  id: string;
  duaId: string | null;
  titleBn: string;
  timeOfDay: AmalTimeOfDay;
  reminderTimeHhmm: string | null;
  recurrence: 'daily' | 'weekdays' | 'fridays';
  targetCount: number;
  isSunnahPrescribed: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AmalCompletion {
  id: string;
  routineId: string;
  completionDate: string; // YYYY-MM-DD
  currentCount: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface TasbihSession {
  id: string;
  duaId: string | null;
  dhikrTitleBn: string;
  arabicText: string;
  pronunciationBn: string;
  meaningBn: string;
  referenceBn: string;
  currentCount: number;
  targetCount: number | null;
  isSunnahTarget: boolean;
  totalLifetimeCount: number;
  updatedAt: string;
}

export interface TasbihHistoryItem {
  id: string;
  sessionId: string;
  dhikrTitleBn: string;
  completedCount: number;
  recordedAt: string;
}

export interface ScheduledNotificationRecord {
  id: string;
  osNotificationId: string | null;
  kind: 'fasting' | 'amal' | 'prayer';
  referenceId: string;
  triggerAt: string;
  targetDate: string;
  offsetDays: number;
  route: string;
  status: 'scheduled' | 'cancelled' | 'permission_denied' | 'unsupported';
  createdAt: string;
}

export type HomeSectionKey =
  | 'next_fast'
  | 'quick_access'
  | 'favorite_duas'
  | 'for_you'
  | 'upcoming_fasts'
  | 'todays_amal';

export interface HomeSectionPreference {
  key: HomeSectionKey;
  visible: boolean;
  order: number;
}

export interface UserPreferences {
  onboardingCompleted: boolean;
  language: 'bn' | 'en';
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  timezone: string;
  selectedInterests: string[];
  theme: 'system' | 'light' | 'dark';
  arabicFontSize: number;
  notificationPreferences: {
    fastingEnabled: boolean;
    amalEnabled: boolean;
    defaultTwoDaysBefore: boolean;
    defaultOneDayBefore: boolean;
    prayerEndReminder20m?: boolean;
  };
  prayerCalculationMethod: 'Karachi' | 'MuslimWorldLeague' | 'UmmAlQura' | 'Egyptian';
  prayerMadhhab: 'Hanafi' | 'Shafi';
  homeSectionPreferences: HomeSectionPreference[];
  updatedAt: string;
}

export interface ContentReport {
  id: string;
  entityType: 'dua' | 'fasting_rule' | 'event' | 'calendar' | 'other';
  entityId: string;
  issueType: string;
  descriptionBn: string;
  createdAt: string;
  status: 'saved_locally' | 'queued';
}

export interface ContentVersion {
  version: string;
  releasedAt: string;
  checksum: string;
  notesBn: string;
}

export interface ContentReviewHistory {
  id: string;
  entityType: string;
  entityId: string;
  fromStatus: ReviewStatus;
  toStatus: ReviewStatus;
  note: string;
  recordedAt: string;
}

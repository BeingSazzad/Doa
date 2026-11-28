import { z } from 'zod';

export const ReviewStatusSchema = z.enum([
  'draft',
  'source_verified',
  'translation_reviewed',
  'pending_scholar_review',
  'approved',
  'rejected',
  'archived',
]);

export const EvidenceSchema = z.object({
  id: z.string().min(1),
  sourceType: z.enum(['quran', 'hadith', 'scholarly_consensus']),
  sourceName: z.string().min(1),
  surahName: z.string().nullable().optional(),
  surahNumber: z.number().int().positive().nullable().optional(),
  ayahNumber: z.string().nullable().optional(),
  hadithCollection: z.string().nullable().optional(),
  hadithNumber: z.string().nullable().optional(),
  hadithGrade: z
    .enum(['sahih', 'hasan', 'sahih_li_ghayrihi', 'hasan_li_ghayrihi', 'mutawatir', 'agreed_upon'])
    .nullable()
    .optional(),
  gradingAuthority: z.string().nullable().optional(),
  originalText: z.string().min(1),
  sourceUrl: z.string().url(),
  supportedClaim: z.string().min(1),
  verificationStatus: ReviewStatusSchema,
  reviewedAt: z.string().nullable().optional(),
  reviewerId: z.string().nullable().optional(),
});

export const DuaSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    contentType: z.enum(['dua', 'dhikr', 'action', 'quran_amal', 'social_deed']).optional(),
    titleBn: z.string().min(1),
    titleEn: z.string().min(1),
    arabicText: z.string(),
    arabicNormalized: z.string(),
    pronunciationBn: z.string(),
    meaningBn: z.string().min(1),
    howToBn: z.string().nullable().optional(),
    searchKeywords: z.array(z.string()),
    categoryIds: z.array(z.string()).min(1),
    interestIds: z.array(z.string()),
    deedTags: z
      .array(
        z.enum([
          'daily',
          'friday',
          'salah',
          'after_salah',
          'dhikr',
          'before_sleep',
          'quran',
          'fasting',
          'charity_social',
          'special_time',
          'ongoing_sadaqah',
        ])
      )
      .optional(),
    relatedContentIds: z.array(z.string()).optional(),
    contextBn: z.string().min(1),
    prescribedTimingBn: z.string().nullable(),
    prescribedCount: z.number().int().positive().nullable(),
    prescribedCountNoteBn: z.string().nullable(),
    virtuesBn: z.string().nullable(),
    conditionsBn: z.string().nullable(),
    scholarlyNoteBn: z.string().nullable(),
    evidenceIds: z.array(z.string()).min(1),
    audioId: z.string().nullable(),
    isQuranic: z.boolean(),
    isDailyAmal: z.boolean(),
    reviewStatus: ReviewStatusSchema,
    isDemoDataset: z.boolean(),
    contentVersion: z.string().min(1),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .superRefine((val, ctx) => {
    const isActionOnly = val.contentType === 'action' || val.contentType === 'social_deed';
    if (!isActionOnly && !val.arabicText.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Recitation item ${val.id} must have arabicText`,
        path: ['arabicText'],
      });
    }
    if (!isActionOnly && !val.pronunciationBn.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Recitation item ${val.id} must have pronunciationBn`,
        path: ['pronunciationBn'],
      });
    }
  });

export const FastingRuleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  titleBn: z.string().min(1),
  ruleType: z.enum([
    'single_date',
    'multi_date_fixed',
    'flexible_monthly',
    'weekly_recurring',
    'monthly_recurring',
    'alternate_day',
  ]),
  hijriMonth: z.number().int().min(1).max(12).nullable(),
  hijriDays: z.array(z.number().int().min(1).max(30)),
  weekdays: z.array(z.number().int().min(0).max(6)),
  recommendedDayCount: z.number().int().positive().nullable(),
  consecutiveRequirement: z.boolean(),
  classificationBn: z.string().min(1),
  eligibleAudienceBn: z.string().min(1),
  conditionsBn: z.string().min(1),
  restrictionsBn: z.string().min(1),
  virtuesBn: z.string().nullable(),
  scholarlyNoteBn: z.string().nullable().optional(),
  evidenceIds: z.array(z.string()).min(1),
  relatedDuaIds: z.array(z.string()),
  reviewStatus: ReviewStatusSchema,
  isDemoDataset: z.boolean(),
});

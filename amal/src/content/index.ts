import { AUDIO_ASSETS } from './audioAssets';
import { ASMAUL_HUSNA_99, ASMAUL_HUSNA_SCHOLARLY_NOTE_BN, type AsmaulHusnaItem } from './asmaulHusna';
import { CATEGORIES } from './categories';
import { DUAS } from './duas';
import { EVIDENCES } from './evidences';
import { FASTING_RULES } from './fastingRules';
import { CURATED_COLLECTIONS, INTERESTS, LIFESTYLE_PROFILES, type LifestyleProfile } from './interests';
import { ISLAMIC_EVENTS } from './islamicEvents';
import { HIJRI_MONTH_GUIDES, SALAH_GUIDES, type HijriMonthGuideItem, type SalahGuideItem } from './islamicGuides';
import { DuaSchema, EvidenceSchema, FastingRuleSchema } from './schemas';
import { VIRTUOUS_DEEDS } from './virtuousDeeds';
import type { ContentVersion, DeedCollectionTag, ReviewStatus } from '../types/domain';

export type ContentVisibilityMode = 'strict_approved' | 'verified_demo';

export const CURRENT_CONTENT_VERSION: ContentVersion = {
  version: '1.0.0-demo',
  releasedAt: '2026-11-28T04:00:00.000Z',
  checksum: 'amal-demo-v1',
  notesBn: 'প্রাথমিক উৎস যাচাইকৃত ডেমো ডেটাসেট (আলেম পর্যালোচনা মুলতবি)।',
};

/**
 * Determines if an item is eligible to be shown under the active visibility policy.
 * - strict_approved (Production): ONLY items with reviewStatus === 'approved' appear.
 * - verified_demo (Development preview): Source-verified demo items with 'pending_scholar_review'
 *   also appear, clearly badged as pending scholar review; drafts/rejected/archived never appear.
 */
export function isReviewStatusVisible(
  status: ReviewStatus,
  mode: ContentVisibilityMode = 'verified_demo'
): boolean {
  if (mode === 'strict_approved') {
    return status === 'approved';
  }
  return (
    status === 'approved' ||
    status === 'pending_scholar_review' ||
    status === 'translation_reviewed' ||
    status === 'source_verified'
  );
}

/**
 * Validates the canonical seed dataset with Zod at startup/tests.
 */
export function validateSeedDataset(): void {
  const evidenceIds = new Set<string>();
  for (const ev of EVIDENCES) {
    EvidenceSchema.parse(ev);
    evidenceIds.add(ev.id);
  }
  const categoryIds = new Set(CATEGORIES.map((c) => c.id));
  const audioAssetIds = new Set(AUDIO_ASSETS.map((a) => a.id));
  const duaIds = new Set<string>();

  for (const dua of DUAS) {
    DuaSchema.parse(dua);
    duaIds.add(dua.id);
    for (const evId of dua.evidenceIds) {
      if (!evidenceIds.has(evId)) {
        throw new Error(`Missing evidence ${evId} referenced by dua ${dua.id}`);
      }
    }
    for (const catId of dua.categoryIds) {
      if (!categoryIds.has(catId)) {
        throw new Error(`Missing category ${catId} referenced by dua ${dua.id}`);
      }
    }
    if (dua.audioId && !audioAssetIds.has(dua.audioId)) {
      throw new Error(`Missing audio ${dua.audioId} referenced by dua ${dua.id}`);
    }
  }
  const ruleIds = new Set<string>();
  for (const rule of FASTING_RULES) {
    FastingRuleSchema.parse(rule);
    ruleIds.add(rule.id);
    for (const evId of rule.evidenceIds) {
      if (!evidenceIds.has(evId)) {
        throw new Error(`Missing evidence ${evId} referenced by fasting rule ${rule.id}`);
      }
    }
  }
  for (const ev of ISLAMIC_EVENTS) {
    for (const evId of ev.evidenceIds) {
      if (!evidenceIds.has(evId)) {
        throw new Error(`Missing evidence ${evId} referenced by event ${ev.id}`);
      }
    }
    if (ev.recommendedFastingRuleId && !ruleIds.has(ev.recommendedFastingRuleId)) {
      throw new Error(`Missing fastingRule ${ev.recommendedFastingRuleId} referenced by event ${ev.id}`);
    }
  }
  for (const sg of SALAH_GUIDES) {
    for (const dId of sg.linkedDuaIds) {
      if (!duaIds.has(dId)) {
        throw new Error(`Missing dua ${dId} referenced by salah guide ${sg.id}`);
      }
    }
  }
  for (const hm of HIJRI_MONTH_GUIDES) {
    if (hm.linkedFastingRuleId && !ruleIds.has(hm.linkedFastingRuleId)) {
      throw new Error(`Missing fastingRule ${hm.linkedFastingRuleId} referenced by hijri month ${hm.monthNumber}`);
    }
    for (const dId of hm.linkedDuaIds ?? []) {
      if (!duaIds.has(dId)) {
        throw new Error(`Missing dua ${dId} referenced by hijri month ${hm.monthNumber}`);
      }
    }
  }
}

export const DEED_COLLECTION_FILTERS: { key: DeedCollectionTag; labelBn: string }[] = [
  { key: 'daily', labelBn: 'দৈনিক' },
  { key: 'friday', labelBn: 'জুমার দিন' },
  { key: 'salah', labelBn: 'নামাজ' },
  { key: 'after_salah', labelBn: 'নামাজের পর' },
  { key: 'dhikr', labelBn: 'জিকির' },
  { key: 'before_sleep', labelBn: 'ঘুমের আগে' },
  { key: 'quran', labelBn: 'কুরআন' },
  { key: 'charity_social', labelBn: 'সদকা ও মানুষের উপকার' },
  { key: 'special_time', labelBn: 'বিশেষ সময়' },
  { key: 'ongoing_sadaqah', labelBn: 'সদকায়ে জারিয়া' },
];

export {
  ASMAUL_HUSNA_99,
  ASMAUL_HUSNA_SCHOLARLY_NOTE_BN,
  AUDIO_ASSETS,
  CATEGORIES,
  CURATED_COLLECTIONS,
  DUAS,
  EVIDENCES,
  FASTING_RULES,
  HIJRI_MONTH_GUIDES,
  INTERESTS,
  ISLAMIC_EVENTS,
  LIFESTYLE_PROFILES,
  SALAH_GUIDES,
  VIRTUOUS_DEEDS,
};
export type { AsmaulHusnaItem, HijriMonthGuideItem, LifestyleProfile, SalahGuideItem };

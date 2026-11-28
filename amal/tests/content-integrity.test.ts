import { CATEGORIES, DUAS, EVIDENCES, FASTING_RULES, LIFESTYLE_PROFILES, isReviewStatusVisible, validateSeedDataset } from '../src/content';
import { amalDb } from '../src/database/AmalDatabase';
import {
  getCategoriesWithCounts,
  getPersonalizedDuas,
  getVisibleDuas,
  searchDuas,
} from '../src/repositories/AmalRepository';
import { normalizeArabic } from '../src/utils/search';

describe('Islamic Content Integrity & Review Gate', () => {
  test('seed dataset passes strict Zod and foreign-key evidence validation', () => {
    expect(() => validateSeedDataset()).not.toThrow();
    expect(DUAS.length).toBeGreaterThanOrEqual(20);
    expect(EVIDENCES.length).toBeGreaterThanOrEqual(25);
    expect(FASTING_RULES.length).toBeGreaterThanOrEqual(10);
  });

  test('never fabricates scholar approval or reviewer IDs in demonstration dataset', () => {
    for (const ev of EVIDENCES) {
      expect(ev.verificationStatus).not.toBe('approved');
      expect(ev.reviewerId).toBeNull();
      expect(ev.reviewedAt).toBeNull();
      expect(ev.sourceUrl).toMatch(/^https:\/\//);
    }
    for (const dua of DUAS) {
      expect(dua.isDemoDataset).toBe(true);
      expect(dua.reviewStatus).toBe('pending_scholar_review');
    }
  });

  test('strict_approved production filter blocks unapproved content', async () => {
    const snap = await amalDb.init();
    const strictDuas = getVisibleDuas(snap, 'strict_approved');
    expect(strictDuas).toHaveLength(0);

    const demoDuas = getVisibleDuas(snap, 'verified_demo');
    expect(demoDuas.length).toBe(DUAS.length);

    expect(isReviewStatusVisible('draft', 'verified_demo')).toBe(false);
    expect(isReviewStatusVisible('rejected', 'verified_demo')).toBe(false);
    expect(isReviewStatusVisible('pending_scholar_review', 'strict_approved')).toBe(false);
    expect(isReviewStatusVisible('approved', 'strict_approved')).toBe(true);
  });

  test('search supports Bengali, English, transliteration, and Arabic without diacritics', async () => {
    const snap = await amalDb.init();

    const rizqMatches = searchDuas(snap, { query: 'rizq' }, 'verified_demo');
    expect(rizqMatches.length).toBeGreaterThan(0);

    const bnMatches = searchDuas(snap, { query: 'ইস্তিগফার' }, 'verified_demo');
    expect(bnMatches.some((d) => d.id === 'dua-sayyidul-istighfar')).toBe(true);

    // Search Arabic without tashkeel
    const arabicQuery = normalizeArabic('لا إله إلا أنت سبحانك');
    const arMatches = searchDuas(snap, { query: arabicQuery }, 'verified_demo');
    expect(arMatches.some((d) => d.id === 'dua-yunus')).toBe(true);

    // Unsuccessful search returns empty array and never fabricates a dua
    const none = searchDuas(snap, { query: 'xyznonexistentdua123' }, 'verified_demo');
    expect(none).toHaveLength(0);
  });

  test('personalized recommendations match user selected interests', async () => {
    const snap = await amalDb.init();
    snap.userPreferences.selectedInterests = ['int-health'];
    const recs = getPersonalizedDuas(snap, 'verified_demo');
    expect(recs.every((d) => d.interestIds.includes('int-health'))).toBe(true);
    expect(recs.some((d) => d.id === 'dua-shifa-bukhari')).toBe(true);
  });

  test('consolidates into exact 10 primary categories with lifestyle collections and Banglish search', async () => {
    const snap = await amalDb.init();
    expect(CATEGORIES).toHaveLength(10);
    expect(DUAS.length).toBeGreaterThanOrEqual(38);
    const catCounts = getCategoriesWithCounts(snap, 'verified_demo');
    expect(catCounts.every((c) => c.duaCount >= 3)).toBe(true);
    expect(LIFESTYLE_PROFILES).toHaveLength(8);

    expect(searchDuas(snap, { query: 'আমার টেনশন হচ্ছে' }).some((d) => d.id === 'dua-debt-anxiety-bukhari')).toBe(true);
    expect(searchDuas(snap, { query: 'kaj easy howar doa' }).some((d) => d.id === 'dua-musa-clarity')).toBe(true);
    expect(searchDuas(snap, { query: 'মৃত বাবার জন্য দোয়া' }).some((d) => d.id === 'dua-parents-mercy')).toBe(true);
    expect(searchDuas(snap, { query: 'নেক স্ত্রী পাওয়ার দোয়া' }).some((d) => d.id === 'dua-family-qurratu-ayun')).toBe(true);
    expect(searchDuas(snap, { query: 'মাথা ব্যথা করছে' }).some((d) => d.id === 'dua-pain-muslim')).toBe(true);
  });
});

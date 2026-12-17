import {
  ASMAUL_HUSNA_99,
  CATEGORIES,
  CURATED_COLLECTIONS,
  DUAS,
  EVIDENCES,
  FASTING_RULES,
  HIJRI_MONTH_GUIDES,
  LIFESTYLE_PROFILES,
  SALAH_GUIDES,
  isReviewStatusVisible,
  validateSeedDataset,
} from '../src/content';
import { amalDb } from '../src/database/AmalDatabase';
import {
  getCategoriesWithCounts,
  getContextualDeedsForTime,
  getPersonalizedDuas,
  getRelatedDuas,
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

  test('virtuous deeds maintain unique canonical IDs, strict conditions, Banglish/Bengali search, and contextual timing', async () => {
    const snap = await amalDb.init();
    const duaIds = DUAS.map((d) => d.id);
    const evIds = EVIDENCES.map((e) => e.id);
    expect(new Set(duaIds).size).toBe(DUAS.length);
    expect(new Set(evIds).size).toBe(EVIDENCES.length);

    // Every action/social deed provides clear howToBn and omits irrelevant Arabic/audio
    const actionDeeds = DUAS.filter((d) => d.contentType === 'action' || d.contentType === 'social_deed');
    expect(actionDeeds.length).toBeGreaterThanOrEqual(10);
    for (const deed of actionDeeds) {
      expect(deed.howToBn && deed.howToBn.trim().length > 0).toBe(true);
      expect(deed.audioId).toBeNull();
    }

    // Abu Dawud 345 walking deed must preserve all required conditions
    const jumuahWalking = DUAS.find((d) => d.id === 'amal-jumuah-walking-conditions');
    expect(jumuahWalking).toBeDefined();
    expect(jumuahWalking?.conditionsBn).toContain('গোসল');
    expect(jumuahWalking?.conditionsBn).toContain('খুতবা');
    expect(jumuahWalking?.conditionsBn).toContain('ইমাম');

    // Virtuous deed search queries
    expect(searchDuas(snap, { query: 'জুমার দিনের আমল' }).some((d) => d.id === 'amal-jumuah-early-bath')).toBe(true);
    expect(searchDuas(snap, { query: 'মিজানে ভারী জিকির' }).some((d) => d.id === 'amal-dhikr-heavy-scale')).toBe(true);
    expect(searchDuas(snap, { query: 'সদকায়ে জারিয়া' }).some((d) => d.id === 'amal-sadaqah-jariyah')).toBe(true);
    expect(searchDuas(snap, { query: 'friday amal' }).some((d) => d.deedTags?.includes('friday'))).toBe(true);
    expect(searchDuas(snap, { query: 'namajer por ki porbo' }).some((d) => d.id === 'amal-after-salah-istighfar-salam')).toBe(true);

    // Contextual timing in Asia/Dhaka (GMT+6)
    const fridayMorningDhaka = new Date('2026-12-04T09:30:00+06:00');
    const fridayHighlight = getContextualDeedsForTime(snap, 'verified_demo', fridayMorningDhaka);
    expect(fridayHighlight?.headingBn).toBe('জুমার দিনের আমল');
    expect(fridayHighlight?.deeds.some((d) => d.deedTags?.includes('friday'))).toBe(true);

    const nightSleepDhaka = new Date('2026-12-01T22:15:00+06:00');
    const nightHighlight = getContextualDeedsForTime(snap, 'verified_demo', nightSleepDhaka);
    expect(nightHighlight?.headingBn).toBe('রাতের ও ঘুমের আমল');
  });

  test('validates Asmaul Husna 99 names, Salah & Hijri guides, and Curated Collections', () => {
    const duaIdSet = new Set(DUAS.map((d) => d.id));
    expect(ASMAUL_HUSNA_99).toHaveLength(99);
    expect(new Set(ASMAUL_HUSNA_99.map((n) => n.number)).size).toBe(99);

    expect(CURATED_COLLECTIONS).toHaveLength(13);
    for (const col of CURATED_COLLECTIONS) {
      expect(col.duaIds.length).toBeGreaterThanOrEqual(4);
      for (const id of col.duaIds) {
        expect(duaIdSet.has(id)).toBe(true);
      }
    }

    const rizqMarriageTawbah = CURATED_COLLECTIONS.find((col) => col.id === 'cur-rizq-marriage-tawbah');
    expect(rizqMarriageTawbah?.slug).toBe('rizq-biye-pap-mocha-amal');
    expect(rizqMarriageTawbah?.duaIds).toEqual([
      'dua-sayyidul-istighfar',
      'dua-morning-rizq-ilm',
      'dua-halal-rizq-debt',
      'dua-after-salah-aini',
      'dua-family-qurratu-ayun',
      'dua-musa-khairin-faqir',
      'dua-huda-tuqa-muslim',
      'dua-akhlaq-purification',
      'dua-durood-ibrahim',
      'dua-subhanallahi-bihamdihi',
      'amal-sujud-dua-frequent',
      'amal-tahajjud-last-third',
    ]);

    expect(SALAH_GUIDES).toHaveLength(12);
    for (const g of SALAH_GUIDES) {
      for (const id of g.linkedDuaIds) {
        expect(duaIdSet.has(id)).toBe(true);
      }
    }

    expect(HIJRI_MONTH_GUIDES).toHaveLength(12);
    expect(duaIdSet.has('dua-four-things-protection')).toBe(true);
    expect(duaIdSet.has('dua-witr-qunoot')).toBe(true);
    expect(duaIdSet.has('dua-istikhara')).toBe(true);
    expect(duaIdSet.has('dua-durood-ibrahim')).toBe(true);
  });

  test('orders category lists topically and keeps related duas strictly relevant', async () => {
    const snap = await amalDb.init();
    const dailyIds = searchDuas(snap, { categoryId: 'cat-daily' }, 'verified_demo').map((d) => d.id);
    // Eating start and eating end sit adjacent in topical flow
    const startFoodIdx = dailyIds.indexOf('dua-eating-start');
    const afterFoodIdx = dailyIds.indexOf('dua-after-food');
    expect(startFoodIdx).toBeGreaterThan(-1);
    expect(afterFoodIdx).toBe(startFoodIdx + 1);

    // Sleep items sit right next to each other
    const sleep1 = dailyIds.indexOf('dua-before-sleep');
    const sleep2 = dailyIds.indexOf('dua-sleep-aslamtu');
    expect(sleep2).toBe(sleep1 + 1);

    // Eating start related duas exclude unrelated mosque/sleep duas
    const eatingStart = snap.duas.find((d) => d.id === 'dua-eating-start')!;
    const eatingRelated = getRelatedDuas(snap, eatingStart, 'verified_demo', 4).map((d) => d.id);
    expect(eatingRelated[0]).toBe('dua-after-food');
    expect(eatingRelated).not.toContain('dua-mosque-enter-leave');

    // Healing category remains focused cleanly on healing/patient care
    const healingIds = searchDuas(snap, { categoryId: 'cat-healing' }, 'verified_demo').map((d) => d.id);
    expect(healingIds).toHaveLength(4);
    expect(healingIds).not.toContain('amal-orphan-widow-needy');
  });

  test('all 17 Section-12 Bengali and Banglish search queries return relevant verified results', async () => {
    const snap = await amalDb.init();
    const queries = [
      'আমার টেনশন হচ্ছে',
      'মাথাব্যথার দোয়া',
      'কাজ সহজ হওয়ার দোয়া',
      'নেক স্ত্রী পাওয়ার দোয়া',
      'মৃত বাবার জন্য দোয়া',
      'কাজে মন বসে না',
      'পড়া মনে রাখার দোয়া',
      'রিজিক বৃদ্ধির আমল',
      'জুমার দিনের ফজিলত',
      'নামাজের পর কী পড়ব',
      'দোয়া কবুলের সময়',
      'ঘুমানোর আগের দোয়া',
      'বদনজর থেকে সুরক্ষা',
      'kaj easy howar doa',
      'tension er dua',
      'rizik baranor amal',
      'namajer por doa',
    ];
    for (const q of queries) {
      const results = searchDuas(snap, { query: q }, 'verified_demo');
      expect(results.length).toBeGreaterThan(0);
    }

    const evilEyeIds = searchDuas(snap, { query: 'বদনজর থেকে সুরক্ষা' }, 'verified_demo').map((d) => d.id);
    expect(['dua-protection-morning-evening', 'dua-three-quls-protection', 'dua-children-protection']).toContain(
      evilEyeIds[0]
    );
  });
});

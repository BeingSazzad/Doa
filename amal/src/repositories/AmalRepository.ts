import { isReviewStatusVisible, type ContentVisibilityMode } from '../content';
import { CURATED_RELATED_MAP, TOPIC_ORDER_INDEX } from '../content/curationMap';
import type {
  AudioAsset,
  Category,
  DeedCollectionTag,
  Dua,
  Evidence,
  FastingRule,
  Interest,
  IslamicEvent,
} from '../types/domain';
import { getDatePartsInTimeZone } from '../utils/bengali';
import { getBangladeshHijriDate } from '../utils/hijri';
import { expandQueryTokens, normalizeSearchText, tokenMatchesHaystack } from '../utils/search';
import type { DatabaseSnapshot } from '../database/AmalDatabase';

export interface DuaSearchFilters {
  query?: string;
  categoryId?: string;
  deedTag?: DeedCollectionTag;
  onlyQuranic?: boolean;
  onlyHadith?: boolean;
  onlyFavorites?: boolean;
  onlyWithAudio?: boolean;
  onlyDailyAmal?: boolean;
  onlyVirtuousDeeds?: boolean;
}

export interface RankedDuaResult {
  dua: Dua;
  matchKind: 'sunnah_direct' | 'general_relevant';
}

export function getVisibleDuas(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo'
): Dua[] {
  return snapshot.duas.filter((d) => isReviewStatusVisible(d.reviewStatus, mode));
}

export function getDuaById(
  snapshot: DatabaseSnapshot,
  id: string,
  mode: ContentVisibilityMode = 'verified_demo'
): Dua | null {
  const dua = snapshot.duas.find((d) => d.id === id);
  if (!dua) return null;
  return isReviewStatusVisible(dua.reviewStatus, mode) ? dua : null;
}

export function searchDuasRanked(
  snapshot: DatabaseSnapshot,
  filters: DuaSearchFilters,
  mode: ContentVisibilityMode = 'verified_demo'
): RankedDuaResult[] {
  const favoriteIds = new Set(snapshot.favorites.map((f) => f.duaId));
  const evidenceMap = new Map(snapshot.evidences.map((e) => [e.id, e]));
  const tokens = filters.query ? expandQueryTokens(filters.query) : [];
  const rawQueryNorm = filters.query ? normalizeSearchText(filters.query) : '';

  const scored: { dua: Dua; score: number; matchKind: 'sunnah_direct' | 'general_relevant' }[] = [];

  for (const dua of getVisibleDuas(snapshot, mode)) {
    if (filters.categoryId && !dua.categoryIds.includes(filters.categoryId)) continue;
    if (filters.deedTag && !(dua.deedTags ?? []).includes(filters.deedTag)) continue;
    if (filters.onlyVirtuousDeeds && (dua.deedTags ?? []).length === 0) continue;
    if (filters.onlyQuranic && !dua.isQuranic) continue;
    if (filters.onlyHadith) {
      const hasHadith = dua.evidenceIds.some((evId) => evidenceMap.get(evId)?.sourceType === 'hadith');
      if (!hasHadith) continue;
    }
    if (filters.onlyFavorites && !favoriteIds.has(dua.id)) continue;
    if (filters.onlyWithAudio && !dua.audioId) continue;
    if (filters.onlyDailyAmal && !dua.isDailyAmal) continue;

    if (tokens.length === 0 && rawQueryNorm.length === 0) {
      scored.push({
        dua,
        score: 1,
        matchKind: dua.prescribedTimingBn || dua.prescribedCount ? 'sunnah_direct' : 'general_relevant',
      });
      continue;
    }

    const titleAndKeywords = `${dua.titleBn} ${dua.titleEn} ${dua.searchKeywords.join(' ')}`.toLowerCase();
    const fullHaystack = [
      titleAndKeywords,
      dua.arabicNormalized,
      dua.pronunciationBn,
      dua.meaningBn,
      dua.howToBn ?? '',
      dua.virtuesBn ?? '',
      dua.contextBn,
    ]
      .join(' ')
      .toLowerCase();

    const effectiveTokens = tokens.length > 0 ? tokens : rawQueryNorm.split(' ').filter(Boolean);
    const matchesAll = effectiveTokens.every(
      (tok) => tokenMatchesHaystack(tok, fullHaystack) || dua.arabicNormalized.includes(tok)
    );
    if (!matchesAll) continue;

    const directHits = effectiveTokens.filter((tok) => tokenMatchesHaystack(tok, titleAndKeywords)).length;
    const rawExactHits = effectiveTokens.filter((tok) => titleAndKeywords.includes(tok)).length;
    const isDirect =
      directHits === effectiveTokens.length &&
      Boolean(dua.prescribedTimingBn || dua.prescribedCount || dua.isQuranic || directHits > 0);

    scored.push({
      dua,
      score: rawExactHits * 5 + directHits * 3 + (dua.prescribedTimingBn ? 1 : 0),
      matchKind: directHits >= Math.max(1, Math.ceil(effectiveTokens.length / 2)) && isDirect
        ? 'sunnah_direct'
        : 'general_relevant',
    });
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (filters.categoryId) {
        const aPrimary = a.dua.categoryIds[0] === filters.categoryId ? 0 : 1;
        const bPrimary = b.dua.categoryIds[0] === filters.categoryId ? 0 : 1;
        if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      }
      const aOrder = TOPIC_ORDER_INDEX.get(a.dua.id) ?? 9999;
      const bOrder = TOPIC_ORDER_INDEX.get(b.dua.id) ?? 9999;
      return aOrder - bOrder;
    })
    .map(({ dua, matchKind }) => ({ dua, matchKind }));
}

export function searchDuas(
  snapshot: DatabaseSnapshot,
  filters: DuaSearchFilters,
  mode: ContentVisibilityMode = 'verified_demo'
): Dua[] {
  return searchDuasRanked(snapshot, filters, mode).map((r) => r.dua);
}

export function getPersonalizedDuas(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo'
): Dua[] {
  const selected = snapshot.userPreferences.selectedInterests;
  const visible = getVisibleDuas(snapshot, mode);
  if (selected.length === 0) return visible.slice(0, 5);

  const selectedSet = new Set(selected);
  const scored = visible
    .map((dua) => {
      const overlapCount = dua.interestIds.filter((id) => selectedSet.has(id)).length;
      return { dua, overlapCount };
    })
    .filter((x) => x.overlapCount > 0)
    .sort((a, b) => b.overlapCount - a.overlapCount);

  return scored.map((x) => x.dua);
}

export function getEvidencesForIds(
  snapshot: DatabaseSnapshot,
  evidenceIds: string[]
): Evidence[] {
  const map = new Map(snapshot.evidences.map((e) => [e.id, e]));
  return evidenceIds.map((id) => map.get(id)).filter((e): e is Evidence => Boolean(e));
}

export function getAudioAssetForDua(
  snapshot: DatabaseSnapshot,
  dua: Dua
): AudioAsset | null {
  if (!dua.audioId) return null;
  const asset = snapshot.audioAssets.find((a) => a.id === dua.audioId);
  if (!asset || !asset.isVerifiedRecording) return null;
  return asset;
}

export function getVisibleFastingRules(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo'
): FastingRule[] {
  return snapshot.fastingRules.filter((r) => isReviewStatusVisible(r.reviewStatus, mode));
}

export function getVisibleIslamicEvents(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo'
): IslamicEvent[] {
  return snapshot.islamicEvents.filter((e) => isReviewStatusVisible(e.reviewStatus, mode));
}

export function getCategoriesWithCounts(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo'
): (Category & { duaCount: number })[] {
  const visible = getVisibleDuas(snapshot, mode);
  return [...snapshot.categories]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((cat) => ({
      ...cat,
      duaCount: visible.filter((d) => d.categoryIds.includes(cat.id)).length,
    }));
}

export function getAllInterests(snapshot: DatabaseSnapshot): Interest[] {
  return snapshot.interests;
}

export interface ContextualDeedsHighlight {
  headingBn: string;
  deeds: Dua[];
}

/**
 * Selects up to 2 genuinely relevant verified virtuous deeds based on the user's
 * current GMT+6 weekday, time of day, and Bangladesh Hijri calendar period.
 */
export function getContextualDeedsForTime(
  snapshot: DatabaseSnapshot,
  mode: ContentVisibilityMode = 'verified_demo',
  now: Date = new Date()
): ContextualDeedsHighlight | null {
  const prefs = snapshot.userPreferences;
  const parts = getDatePartsInTimeZone(now, prefs.timezone);
  const isoDate = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
  const weekday = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0, 0).getDay();
  const hour = parts.hour;
  const hijri = getBangladeshHijriDate(isoDate, snapshot.calendarOverrides, prefs.country);

  const visible = getVisibleDuas(snapshot, mode);
  const byId = new Map(visible.map((d) => [d.id, d]));

  // Friday morning/midday until Maghrib (~18:00): authentic Jumu'ah practices
  if (weekday === 5 && hour < 18) {
    const fridayDeeds = [
      byId.get('amal-jumuah-early-bath'),
      byId.get('amal-durud-salawat'),
      byId.get('amal-jumuah-kahf'),
    ].filter((d): d is Dua => Boolean(d));
    if (fridayDeeds.length > 0) {
      return { headingBn: 'জুমার দিনের আমল', deeds: fridayDeeds.slice(0, 2) };
    }
  }

  // Ramadan / 1-10 Dhul Hijjah special period
  if (hijri.month === 9 || (hijri.month === 12 && hijri.day <= 10)) {
    const specialDeeds = [byId.get('amal-tahajjud-last-third'), byId.get('amal-quran-learn-teach-letter')].filter(
      (d): d is Dua => Boolean(d)
    );
    if (specialDeeds.length > 0) {
      return {
        headingBn: hijri.month === 9 ? 'রমজানের বিশেষ আমল' : 'জিলহজের দশ দিনের আমল',
        deeds: specialDeeds,
      };
    }
  }

  // Night / Before Sleep window (20:30 to 23:59)
  if (hour >= 21) {
    const sleepDeeds = [
      byId.get('amal-sleep-baqarah-last-two'),
      byId.get('dua-three-quls-protection'),
    ].filter((d): d is Dua => Boolean(d));
    if (sleepDeeds.length > 0) {
      return { headingBn: 'রাতের ও ঘুমের আমল', deeds: sleepDeeds };
    }
  }

  // Last third of night / early pre-Fajr (03:00 to 05:00)
  if (hour >= 3 && hour < 5) {
    const tahajjud = [byId.get('amal-tahajjud-last-third')].filter((d): d is Dua => Boolean(d));
    if (tahajjud.length > 0) {
      return { headingBn: 'শেষ রাতের আমল', deeds: tahajjud };
    }
  }

  // Default concise daytime contextual opportunity (post-Salah / high-reward dhikr)
  const dayDeeds = [
    byId.get('amal-dhikr-heavy-scale'),
    byId.get('amal-after-salah-istighfar-salam'),
  ].filter((d): d is Dua => Boolean(d));
  return {
    headingBn: 'আজকের ফজিলতপূর্ণ আমল',
    deeds: dayDeeds,
  };
}

/**
 * Ranks and returns up to `limit` semantically related duas/deeds by explicit links,
 * shared deed tags, shared interests, and shared categories.
 */
export function getRelatedDuas(
  snapshot: DatabaseSnapshot,
  dua: Dua,
  mode: ContentVisibilityMode = 'verified_demo',
  limit = 4
): Dua[] {
  const curatedOrder = CURATED_RELATED_MAP[dua.id] ?? [];
  const curatedIndex = new Map(curatedOrder.map((id, i) => [id, i]));
  const explicitSet = new Set(dua.relatedContentIds ?? []);
  const tagSet = new Set(dua.deedTags ?? []);
  const interestSet = new Set(dua.interestIds);
  const categorySet = new Set(dua.categoryIds);

  const broadTags = new Set<DeedCollectionTag>(['daily', 'salah']);

  const scored = getVisibleDuas(snapshot, mode)
    .filter((candidate) => candidate.id !== dua.id)
    .map((candidate) => {
      let score = 0;
      const cIdx = curatedIndex.get(candidate.id);
      if (cIdx !== undefined) {
        score += 300 - cIdx;
      }
      if (explicitSet.has(candidate.id)) score += 100;
      if (candidate.relatedContentIds?.includes(dua.id)) score += 60;
      for (const tag of candidate.deedTags ?? []) {
        if (tagSet.has(tag)) {
          score += broadTags.has(tag) ? 3 : 20;
        }
      }
      for (const intId of candidate.interestIds) {
        if (interestSet.has(intId)) score += 10;
      }
      for (const catId of candidate.categoryIds) {
        if (categorySet.has(catId)) score += 6;
      }
      if (candidate.categoryIds[0] === dua.categoryIds[0]) score += 4;
      return { candidate, score };
    })
    .filter((item) => item.score >= 15)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (TOPIC_ORDER_INDEX.get(a.candidate.id) ?? 9999) - (TOPIC_ORDER_INDEX.get(b.candidate.id) ?? 9999);
    });

  return scored.slice(0, limit).map((item) => item.candidate);
}

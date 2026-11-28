import { isReviewStatusVisible, type ContentVisibilityMode } from '../content';
import type {
  AudioAsset,
  Category,
  Dua,
  Evidence,
  FastingRule,
  Interest,
  IslamicEvent,
} from '../types/domain';
import { expandQueryTokens, normalizeSearchText, tokenMatchesHaystack } from '../utils/search';
import type { DatabaseSnapshot } from '../database/AmalDatabase';

export interface DuaSearchFilters {
  query?: string;
  categoryId?: string;
  onlyQuranic?: boolean;
  onlyHadith?: boolean;
  onlyFavorites?: boolean;
  onlyWithAudio?: boolean;
  onlyDailyAmal?: boolean;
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

  const scored: Array<{ dua: Dua; score: number; matchKind: 'sunnah_direct' | 'general_relevant' }> = [];

  for (const dua of getVisibleDuas(snapshot, mode)) {
    if (filters.categoryId && !dua.categoryIds.includes(filters.categoryId)) continue;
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
    const isDirect =
      directHits === effectiveTokens.length &&
      Boolean(dua.prescribedTimingBn || dua.prescribedCount || dua.isQuranic || directHits > 0);

    scored.push({
      dua,
      score: directHits * 3 + (dua.prescribedTimingBn ? 1 : 0),
      matchKind: directHits >= Math.max(1, Math.ceil(effectiveTokens.length / 2)) && isDirect
        ? 'sunnah_direct'
        : 'general_relevant',
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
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
): Array<Category & { duaCount: number }> {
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

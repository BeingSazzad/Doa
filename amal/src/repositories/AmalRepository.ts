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
import { normalizeSearchText } from '../utils/search';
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

export function searchDuas(
  snapshot: DatabaseSnapshot,
  filters: DuaSearchFilters,
  mode: ContentVisibilityMode = 'verified_demo'
): Dua[] {
  const favoriteIds = new Set(snapshot.favorites.map((f) => f.duaId));
  const evidenceMap = new Map(snapshot.evidences.map((e) => [e.id, e]));
  const queryNorm = filters.query ? normalizeSearchText(filters.query) : '';

  return getVisibleDuas(snapshot, mode).filter((dua) => {
    if (filters.categoryId && !dua.categoryIds.includes(filters.categoryId)) {
      return false;
    }
    if (filters.onlyQuranic && !dua.isQuranic) {
      return false;
    }
    if (filters.onlyHadith) {
      const hasHadithEvidence = dua.evidenceIds.some(
        (evId) => evidenceMap.get(evId)?.sourceType === 'hadith'
      );
      if (!hasHadithEvidence) return false;
    }
    if (filters.onlyFavorites && !favoriteIds.has(dua.id)) {
      return false;
    }
    if (filters.onlyWithAudio && !dua.audioId) {
      return false;
    }
    if (filters.onlyDailyAmal && !dua.isDailyAmal) {
      return false;
    }

    if (queryNorm.length > 0) {
      const haystack = [
        dua.titleBn,
        dua.titleEn,
        dua.arabicNormalized,
        dua.pronunciationBn,
        dua.meaningBn,
        dua.contextBn,
        ...dua.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();

      const tokens = queryNorm.split(' ').filter(Boolean);
      const matchesAll = tokens.every(
        (tok) => haystack.includes(tok) || dua.arabicNormalized.includes(tok)
      );
      if (!matchesAll) return false;
    }

    return true;
  });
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

/**
 * Strips Arabic tashkeel/diacritics and normalizes Alef/Ya variants
 * so Arabic search works with or without harakat.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\u0640/g, '')
    .trim()
    .toLowerCase();
}

export function normalizeSearchText(text: string): string {
  return normalizeArabic(text)
    .replace(/[?!.,،؛।'"()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const STOP_WORDS = new Set([
  'আমার', 'আমি', 'জন্য', 'করার', 'হচ্ছে', 'করছে', 'কি', 'কী', 'পড়ব', 'পড়ার', 'পাওয়ার', 'কোন', 'থেকে', 'দোয়া', 'আমল',
  'amar', 'ami', 'er', 'jonno', 'jonyo', 'ar', 'ki', 'doa', 'dua', 'howar', 'korar', 'korbo', 'for', 'the', 'of', 'is', 'to', 'a', 'my',
]);

const SYNONYM_MAP: Record<string, string[]> = {
  // Mental peace / Anxiety / Tension
  'টেনশন': ['দুশ্চিন্তা', 'উদ্বেগ', 'anxiety', 'stress'],
  'tension': ['দুশ্চিন্তা', 'anxiety', 'stress'],
  'চিন্তা': ['দুশ্চিন্তা', 'anxiety'],
  'ভয়': ['দুশ্চিন্তা', 'সুরক্ষা', 'anxiety', 'protection'],
  'হতাশা': ['দুশ্চিন্তা', 'anxiety', 'sadness'],
  // Career / Work ease
  'kaj': ['কাজ', 'career', 'চাকরি', 'সহজ'],
  'কাজ': ['career', 'ব্যবসা', 'চাকরি', 'সহজ'],
  'easy': ['সহজ', 'clarity', 'ease'],
  'সহজ': ['ease', 'clarity', 'কাজ'],
  'চাকরি': ['career', 'রিজিক', 'কাজ', 'business'],
  'job': ['চাকরি', 'career', 'রিজিক'],
  'ব্যবসা': ['business', 'রিজিক', 'হালাল'],
  'business': ['ব্যবসা', 'রিজিক'],
  // Health / Pain / Headache
  'মাথা': ['ব্যথা', 'রোগ', 'সুস্থতা', 'শিফা', 'pain', 'healing'],
  'ব্যথা': ['রোগ', 'সুস্থতা', 'শিফা', 'pain', 'healing'],
  'headache': ['ব্যথা', 'pain', 'shifa', 'healing'],
  'pain': ['ব্যথা', 'রোগ', 'শিফা', 'healing'],
  'অসুস্থ': ['রোগ', 'সুস্থতা', 'শিফা', 'illness', 'healing'],
  'রোগ': ['অসুস্থতা', 'শিফা', 'সুস্থতা', 'healing'],
  // Family / Deceased parents / Marriage / Spouse
  'মৃত': ['বাবা', 'মা', 'পিতা', 'মাতা', 'ক্ষমা', 'রহমত', 'parents'],
  'বাবা': ['পিতা', 'মাতা', 'parents'],
  'বাবার': ['পিতা', 'বাবা', 'parents'],
  'মা': ['মাতা', 'পিতা', 'parents'],
  'মায়ের': ['মাতা', 'মা', 'parents'],
  'স্ত্রী': ['জীবনসঙ্গী', 'পরিবার', 'বিয়ে', 'spouse', 'family'],
  'স্বামী': ['জীবনসঙ্গী', 'পরিবার', 'বিয়ে', 'spouse', 'family'],
  'বিয়ে': ['পরিবার', 'জীবনসঙ্গী', 'marriage', 'spouse'],
  'নেক': ['সৎ', 'জীবনসঙ্গী', 'সন্তান', 'righteous'],
  'সন্তান': ['children', 'পরিবার'],
  // Education / Knowledge / Memory
  'পড়াশোনা': ['জ্ঞান', 'শিক্ষা', 'knowledge', 'study'],
  'exam': ['পরীক্ষা', 'জ্ঞান', 'কাজ', 'সহজ'],
  'পরীক্ষা': ['জ্ঞান', 'শিক্ষা', 'কাজ', 'সহজ'],
  'স্মরণশক্তি': ['জ্ঞান', 'শিক্ষা', 'কাজ', 'clarity'],
  'memory': ['জ্ঞান', 'clarity', 'knowledge'],
  // Protection / Ruqyah / Evil Eye / Jinn
  'রুকইয়াহ': ['সুরক্ষা', 'বদনজর', 'শিফা', 'protection', 'ruqyah'],
  'ruqyah': ['সুরক্ষা', 'রুকইয়াহ', 'protection'],
  'কুল': ['সুরক্ষা', 'রুকইয়াহ', 'three quls'],
  'বদনজর': ['সুরক্ষা', 'রুকইয়াহ', 'evil eye'],
  'জিন': ['সুরক্ষা', 'শয়তান', 'রুকইয়াহ'],
  // Debt / Rizq / Forgiveness / Sleep / Travel
  'ঋণ': ['debt', 'রিজিক', 'হালাল'],
  'debt': ['ঋণ', 'রিজিক'],
  'রিজিক': ['rizq', 'হালাল', 'বরকত'],
  'rizq': ['রিজিক', 'হালাল'],
  'ক্ষমা': ['ইস্তিগফার', 'গুনাহ', 'forgiveness', 'tawbah'],
  'গুনাহ': ['ক্ষমা', 'ইস্তিগফার', 'forgiveness'],
  'ঘুম': ['sleep', 'ঘুমানো'],
  'সফর': ['travel', 'যাত্রা'],
};

export function expandQueryTokens(rawQuery: string): string[] {
  const norm = normalizeSearchText(rawQuery);
  if (!norm) return [];
  const rawTokens = norm.split(' ').filter(Boolean);
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const tokens = meaningful.length > 0 ? meaningful : rawTokens;
  return tokens;
}

export function tokenMatchesHaystack(token: string, haystack: string): boolean {
  if (haystack.includes(token)) return true;
  const alts = SYNONYM_MAP[token];
  if (alts && alts.some((alt) => haystack.includes(alt.toLowerCase()))) return true;
  // Light prefix tolerance for Banglish / inflected Bengali words (4+ chars)
  if (token.length >= 4) {
    const stem = token.slice(0, token.length - 1);
    if (haystack.includes(stem)) return true;
  }
  return false;
}

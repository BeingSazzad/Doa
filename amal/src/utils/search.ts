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
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

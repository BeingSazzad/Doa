import type { AudioAsset } from '../types/domain';

/**
 * Verified Quranic recitation assets from EveryAyah (Mishary Rashid Alafasy, 128kbps).
 * Only full-ayah entries whose written Arabic matches the single-ayah MP3 word-for-word
 * from start to finish carry a verified recording; excerpted ayahs and Hadith duas
 * intentionally use audioId = null so text and audio never mismatch.
 */
export const AUDIO_ASSETS: AudioAsset[] = [
  {
    id: 'audio-quran-3-8',
    duaId: 'dua-steadfast-iman',
    reciterNameBn: 'শাইখ মিশারি রশিদ আল-আফাসি',
    remoteUrl: 'https://everyayah.com/data/Alafasy_128kbps/003008.mp3',
    bundledAssetKey: null,
    durationMs: 0,
    licenseNote: 'EveryAyah public Quranic recitation archive (Surah Ali Imran 3:8 — complete verse)',
    isVerifiedRecording: true,
    checksum: null,
  },
  {
    id: 'audio-quran-2-255',
    duaId: 'dua-ayat-ul-kursi',
    reciterNameBn: 'শাইখ মিশারি রশিদ আল-আফাসি',
    remoteUrl: 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3',
    bundledAssetKey: null,
    durationMs: 0,
    licenseNote: 'EveryAyah public Quranic recitation archive (Surah Al-Baqarah 2:255 — Ayat al-Kursi)',
    isVerifiedRecording: true,
    checksum: null,
  },
];

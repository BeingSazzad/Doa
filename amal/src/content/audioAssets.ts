import type { AudioAsset } from '../types/domain';

const HISN_CDN = 'https://cdn.jsdelivr.net/gh/sheikhhanif/Hisnul_Muslim_Database@master/audio';
const EVERYAYAH_ALAFASY = 'https://everyayah.com/data/Alafasy_128kbps';

function quranAsset(
  id: string,
  duaId: string,
  verseCodes: string[],
  licenseNote: string,
  durationMs = 0
): AudioAsset {
  return {
    id,
    duaId,
    reciterNameBn: 'শাইখ মিশারি রশিদ আল-আফাসি',
    remoteUrl: `${EVERYAYAH_ALAFASY}/${verseCodes[0]}.mp3`,
    ...(verseCodes.length > 1
      ? { remoteUrls: verseCodes.map((c) => `${EVERYAYAH_ALAFASY}/${c}.mp3`) }
      : {}),
    bundledAssetKey: null,
    durationMs,
    licenseNote: `EveryAyah public Quranic recitation archive (${licenseNote})`,
    isVerifiedRecording: true,
    checksum: null,
  };
}

function hisnAsset(
  id: string,
  duaId: string,
  files: string[],
  durationMs: number,
  note: string
): AudioAsset {
  return {
    id,
    duaId,
    reciterNameBn: 'হিসনুল মুসলিম অডিও (আরবি)',
    remoteUrl: `${HISN_CDN}/${files[0]}`,
    ...(files.length > 1 ? { remoteUrls: files.map((f) => `${HISN_CDN}/${f}`) } : {}),
    bundledAssetKey: null,
    durationMs,
    licenseNote: `Hisn al-Muslim verified audio archive (${note})`,
    isVerifiedRecording: true,
    checksum: null,
  };
}

/**
 * Verified Quranic and Masnoon Dua audio assets streamed cleanly on demand (0 KB APK bloat).
 * Every entry is strictly matched word-for-word to its written Arabic text.
 */
export const AUDIO_ASSETS: AudioAsset[] = [
  // Pure Quranic Recitations (EveryAyah — Mishary Rashid Alafasy 128kbps)
  quranAsset('audio-quran-3-8', 'dua-steadfast-iman', ['003008'], 'Surah Ali Imran 3:8 — complete verse'),
  quranAsset('audio-quran-2-255', 'dua-ayat-ul-kursi', ['002255'], 'Surah Al-Baqarah 2:255 — Ayat al-Kursi'),
  quranAsset('audio-quran-18-1', 'amal-jumuah-kahf', ['018001'], 'Surah Al-Kahf 18:1 — opening verse'),
  quranAsset(
    'audio-quran-2-285-286',
    'amal-sleep-baqarah-last-two',
    ['002285', '002286'],
    'Surah Al-Baqarah 2:285-286 — last two verses'
  ),
  quranAsset(
    'audio-quran-14-40-41',
    'dua-ibrahim-salah-parents',
    ['014040', '014041'],
    'Surah Ibrahim 14:40-41 — complete verses'
  ),
  quranAsset(
    'audio-quran-three-quls',
    'dua-three-quls-protection',
    [
      '112000', '112001', '112002', '112003', '112004',
      '113000', '113001', '113002', '113003', '113004', '113005',
      '114000', '114001', '114002', '114003', '114004', '114005', '114006',
    ],
    'Surah Al-Ikhlas 112:1-4, Al-Falaq 113:1-5, An-Nas 114:1-6 — complete surahs with Basmala'
  ),

  // Verified Hisn al-Muslim Prophetic & Quranic Supplications
  hisnAsset('audio-hisn-1', 'dua-after-waking', ['1hm.mp3'], 8600, 'Hisn #1 — Waking up'),
  hisnAsset('audio-hisn-5', 'dua-clothes-forgiveness', ['5hm.mp3'], 7000, 'Hisn #2 — Wearing clothes'),
  hisnAsset('audio-hisn-13-14', 'dua-wudu-after', ['13hm.mp3', '14hm.mp3'], 14400, 'Hisn #9 — After Wudu'),
  hisnAsset('audio-hisn-16', 'dua-leaving-home', ['16hm.mp3'], 7100, 'Hisn #10 — Leaving home'),
  hisnAsset('audio-hisn-53', 'dua-durood-ibrahim', ['53hm.mp3'], 26100, 'Hisn #23 — Durood Ibrahim'),
  hisnAsset('audio-hisn-55', 'dua-four-things-protection', ['55hm.mp3'], 13200, 'Hisn #24.1 — Before Salam protection'),
  hisnAsset('audio-hisn-57', 'dua-istighfar-zalamtu', ['57hm.mp3'], 16000, 'Hisn #24.3 — Abu Bakr (RA) dua'),
  hisnAsset('audio-hisn-59', 'dua-after-salah-aini', ['59hm.mp3'], 6900, 'Hisn #24.5 — Allahumma ainni'),
  hisnAsset('audio-hisn-61', 'dua-jannah-jahannam', ['61hm.mp3'], 7200, 'Hisn #24.7 — Asking Paradise & refuge from Fire'),
  hisnAsset('audio-hisn-66', 'amal-after-salah-istighfar-salam', ['66hm.mp3'], 15200, 'Hisn #25.1 — Post-Salah Istighfar & Salam'),
  hisnAsset('audio-hisn-73', 'dua-morning-rizq-ilm', ['73hm.mp3'], 8600, 'Hisn #25.8 — Rizq & Ilm after Fajr'),
  hisnAsset('audio-hisn-74', 'dua-istikhara', ['74hm.mp3'], 50100, 'Hisn #26 — Salat al-Istikhara'),
  hisnAsset('audio-hisn-79', 'dua-sayyidul-istighfar', ['79hm.mp3'], 25400, 'Hisn #27.5 — Sayyidul Istighfar'),
  hisnAsset('audio-hisn-81', 'dua-gratitude-blessings', ['81hm.mp3'], 10900, 'Hisn #27.7 — Morning gratitude'),
  hisnAsset('audio-hisn-86', 'dua-protection-morning-evening', ['86hm.mp3'], 8300, 'Hisn #27.12 — Bismillahilladhi la yadurru'),
  hisnAsset('audio-hisn-91', 'dua-subhanallahi-bihamdihi', ['91hm.mp3'], 3300, 'Hisn #27.17 — SubhanAllahi wa bihamdihi'),
  hisnAsset('audio-hisn-94', 'amal-dhikr-juwairiyah-morning', ['94hm.mp3'], 9500, 'Hisn #27.20 — SubhanAllahi wa bihamdihi adada khalqihi'),
  hisnAsset('audio-hisn-105', 'dua-before-sleep', ['105hm.mp3'], 4800, 'Hisn #28.7 — Bismika Allahumma amutu'),
  hisnAsset('audio-hisn-106', 'dua-after-salah-tasbih', ['106hm.mp3'], 5700, 'Hisn #28.8 — SubhanAllah, Alhamdulillah, Allahu Akbar'),
  hisnAsset('audio-hisn-111', 'dua-sleep-aslamtu', ['111hm.mp3'], 26300, 'Hisn #28.13 — Allahumma aslamtu nafsi'),
  hisnAsset('audio-hisn-116', 'dua-witr-qunoot', ['116hm.mp3'], 28600, 'Hisn #32 — Qunoot al-Witr'),
  hisnAsset('audio-hisn-121', 'dua-debt-anxiety-bukhari', ['121hm.mp3'], 13000, 'Hisn #34.2 — Anxiety and debt'),
  hisnAsset('audio-hisn-124', 'dua-yunus', ['124hm.mp3'], 10500, 'Hisn #35.3 — Dua of Yunus (AS)'),
  hisnAsset('audio-hisn-128', 'dua-hasbunallah', ['128hm.mp3'], 4400, 'Hisn #37.3 — Hasbunallahu wa nimal wakeel'),
  hisnAsset('audio-hisn-136', 'dua-halal-rizq-debt', ['136hm.mp3'], 8900, 'Hisn #41.1 — Sufficiency with halal rizq'),
  hisnAsset('audio-hisn-146', 'dua-children-protection', ['146hm.mp3'], 8600, 'Hisn #48 — Protection for children'),
  hisnAsset('audio-hisn-148', 'dua-visit-sick-abu-dawud', ['148hm.mp3'], 4600, 'Hisn #49.2 — Visiting the sick'),
  hisnAsset('audio-hisn-172', 'dua-rain-benefit', ['172hm.mp3'], 2800, 'Hisn #64 — Rain dua'),
  hisnAsset('audio-hisn-176', 'dua-iftar', ['176hm.mp3'], 5600, 'Hisn #67 — Breaking fast'),
  hisnAsset('audio-hisn-180', 'dua-after-food', ['180hm.mp3'], 8200, 'Hisn #70 — After finishing a meal'),
  hisnAsset('audio-hisn-193', 'dua-anger-protection', ['193hm.mp3'], 2800, 'Hisn #76 — Refuge when angry'),
  hisnAsset('audio-hisn-196', 'dua-kaffaratul-majlis', ['196hm.mp3'], 8500, 'Hisn #85 — Kaffaratul Majlis'),
  hisnAsset('audio-hisn-203', 'dua-shirk-protection-abu-musa', ['203hm.mp3'], 8500, 'Hisn #92 — Refuge from Shirk'),
  hisnAsset('audio-hisn-216', 'dua-evening-kalimat', ['216hm.mp3'], 5200, 'Hisn #99 — Refuge in perfect words'),
  hisnAsset('audio-hisn-235', 'dua-rabbana-atina', ['235hm.mp3'], 9100, 'Hisn #126 — Rabbana atina fid-dunya'),
  hisnAsset('audio-hisn-237', 'amal-dhikr-tahlil-100', ['237hm.mp3'], 9500, 'Hisn #127 — La ilaha illallahu wahdahu'),
  hisnAsset('audio-hisn-243', 'dua-pain-muslim', ['243hm.mp3'], 6900, 'Hisn #121 — Pain and illness supplication'),
];

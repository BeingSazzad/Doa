/**
 * Canonical topical sequence and curated semantic pairs so category lists,
 * browse views, and "সংশ্লিষ্ট দোয়া ও আমল" stay logically grouped together.
 */
export const CANONICAL_TOPIC_ORDER: readonly string[] = [
  // ১. ঘুম ও জাগা
  'dua-after-waking',
  'dua-before-sleep',
  'dua-sleep-aslamtu',
  'amal-sleep-tasbih-fatima',
  'amal-sleep-baqarah-last-two',
  'amal-nightmare-sunnah',

  // ২. ওযু, আজান ও মসজিদ
  'amal-adhan-reply-dua',
  'dua-wudu-after',
  'amal-wudu-hardship-mosque',
  'dua-mosque-enter-leave',

  // ৩. খাবার ও কৃতজ্ঞতা
  'dua-eating-start',
  'dua-after-food',
  'dua-iftar',
  'dua-gratitude-blessings',

  // ৪. বাড়ি, সফর ও প্রকৃতি
  'dua-leaving-home',
  'dua-travel',
  'dua-evening-kalimat',
  'dua-rain-benefit',

  // ৫. নামাজ, সালাম-পরবর্তী ও বিশেষ সালাত
  'amal-congregation-fajr-isha',
  'amal-rawatib-12-fajr-sunnah',
  'amal-after-salah-istighfar-salam',
  'amal-after-salah-ayat-kursi',
  'dua-after-salah-tasbih',
  'dua-after-salah-aini',
  'dua-four-things-protection',
  'dua-istighfar-zalamtu',
  'dua-durood-ibrahim',
  'amal-durud-salawat',
  'dua-tahajjud-opening',
  'amal-tahajjud-last-third',
  'amal-duha-prayer',
  'dua-witr-qunoot',
  'dua-istikhara',
  'amal-sujud-dua-frequent',

  // ৬. জুমার দিন
  'amal-jumuah-early-bath',
  'amal-jumuah-walking-conditions',
  'amal-jumuah-kahf',
  'amal-jumuah-dua-hour',

  // ৭. জিকির ও কুরআন
  'dua-subhanallahi-bihamdihi',
  'amal-dhikr-heavy-scale',
  'amal-dhikr-subhanallah-100',
  'amal-dhikr-tahlil-100',
  'amal-dhikr-la-hawla',
  'amal-quran-learn-teach-letter',
  'amal-quran-surahs-intercession',

  // ৮. সুরক্ষা ও রুকইয়াহ
  'dua-three-quls-protection',
  'dua-ayat-ul-kursi',
  'dua-protection-morning-evening',
  'dua-afwa-afiyah-morning-evening',

  // ৯. সুস্থতা ও শিফা
  'dua-shifa-bukhari',
  'dua-pain-muslim',
  'dua-ayyub-illness',
  'dua-visit-sick-abu-dawud',

  // ১০. দুশ্চিন্তা ও মানসিক প্রশান্তি
  'dua-yunus',
  'dua-distress-ya-hayyu',
  'dua-distress-azimul-halim',
  'dua-hasbunallah',
  'dua-anger-protection',

  // ১১. রিজিক, কাজ ও জ্ঞান
  'dua-morning-rizq-ilm',
  'dua-halal-rizq-debt',
  'dua-poverty-kufr-protection',
  'dua-debt-anxiety-bukhari',
  'dua-musa-khairin-faqir',
  'dua-musa-clarity',
  'dua-knowledge-increase',
  'dua-useful-knowledge-tirmidhi',

  // ১২. ক্ষমা, তওবা ও চরিত্র
  'dua-sayyidul-istighfar',
  'dua-adam-repentance',
  'dua-laylatul-qadr',
  'dua-steadfast-iman',
  'dua-huda-tuqa-muslim',
  'dua-akhlaq-purification',

  // ১৩. পরিবার, সমাজ ও মানবসেবা
  'dua-family-qurratu-ayun',
  'dua-parents-mercy',
  'dua-ibrahim-salah-parents',
  'dua-children-protection',
  'dua-janazah-deceased',
  'amal-parents-silatur-rahim',
  'amal-orphan-widow-needy',
  'amal-social-relieve-forgive-character',

  // ১৪. আখিরাত ও সদকায়ে জারিয়া
  'dua-rabbana-atina',
  'dua-aslih-li-dini',
  'dua-jannah-jahannam',
  'amal-build-mosque',
  'amal-sadaqah-jariyah',
];

export const TOPIC_ORDER_INDEX: Map<string, number> = new Map(
  CANONICAL_TOPIC_ORDER.map((id, idx) => [id, idx])
);

export const CURATED_RELATED_MAP: Record<string, string[]> = {
  'dua-before-sleep': ['dua-sleep-aslamtu', 'amal-sleep-tasbih-fatima', 'amal-sleep-baqarah-last-two', 'dua-after-waking'],
  'dua-sleep-aslamtu': ['dua-before-sleep', 'amal-sleep-tasbih-fatima', 'dua-three-quls-protection', 'amal-nightmare-sunnah'],
  'dua-after-waking': ['dua-before-sleep', 'dua-gratitude-blessings', 'dua-morning-rizq-ilm', 'dua-sayyidul-istighfar'],
  'dua-eating-start': ['dua-after-food', 'dua-iftar', 'dua-gratitude-blessings', 'dua-morning-rizq-ilm'],
  'dua-after-food': ['dua-eating-start', 'dua-iftar', 'dua-gratitude-blessings', 'dua-after-salah-aini'],
  'dua-iftar': ['dua-eating-start', 'dua-after-food', 'dua-sayyidul-istighfar', 'dua-rabbana-atina'],
  'dua-leaving-home': ['dua-travel', 'dua-evening-kalimat', 'dua-protection-morning-evening', 'dua-mosque-enter-leave'],
  'dua-travel': ['dua-leaving-home', 'dua-evening-kalimat', 'dua-protection-morning-evening', 'dua-rain-benefit'],
  'dua-rain-benefit': ['dua-evening-kalimat', 'dua-protection-morning-evening', 'dua-gratitude-blessings', 'dua-hasbunallah'],
  'dua-yunus': ['dua-distress-ya-hayyu', 'dua-hasbunallah', 'dua-debt-anxiety-bukhari', 'dua-ayyub-illness'],
  'dua-distress-ya-hayyu': ['dua-yunus', 'dua-hasbunallah', 'dua-debt-anxiety-bukhari', 'dua-anger-protection'],
  'dua-hasbunallah': ['dua-yunus', 'dua-distress-ya-hayyu', 'dua-anger-protection', 'dua-protection-morning-evening'],
  'dua-anger-protection': ['dua-hasbunallah', 'dua-akhlaq-purification', 'dua-distress-ya-hayyu', 'dua-protection-morning-evening'],
  'dua-adam-repentance': ['dua-sayyidul-istighfar', 'dua-laylatul-qadr', 'dua-istighfar-zalamtu', 'dua-rabbana-atina'],
  'dua-sayyidul-istighfar': ['dua-laylatul-qadr', 'dua-adam-repentance', 'dua-istighfar-zalamtu', 'amal-dhikr-tahlil-100'],
  'dua-laylatul-qadr': ['dua-sayyidul-istighfar', 'dua-adam-repentance', 'dua-tahajjud-opening', 'amal-tahajjud-last-third'],
  'dua-poverty-kufr-protection': ['dua-halal-rizq-debt', 'dua-debt-anxiety-bukhari', 'dua-morning-rizq-ilm', 'dua-four-things-protection'],
  'dua-halal-rizq-debt': ['dua-debt-anxiety-bukhari', 'dua-poverty-kufr-protection', 'dua-morning-rizq-ilm', 'dua-musa-khairin-faqir'],
  'dua-jannah-jahannam': ['dua-four-things-protection', 'dua-rabbana-atina', 'dua-aslih-li-dini', 'amal-after-salah-ayat-kursi'],
  'dua-four-things-protection': ['dua-jannah-jahannam', 'dua-durood-ibrahim', 'amal-after-salah-istighfar-salam', 'dua-after-salah-aini'],
  'dua-durood-ibrahim': ['amal-durud-salawat', 'dua-four-things-protection', 'amal-jumuah-early-bath', 'amal-jumuah-dua-hour'],
  'dua-witr-qunoot': ['dua-after-salah-aini', 'dua-four-things-protection', 'dua-tahajjud-opening', 'amal-after-salah-istighfar-salam'],
  'dua-istikhara': ['dua-musa-clarity', 'dua-hasbunallah', 'dua-huda-tuqa-muslim', 'dua-rabbana-atina'],
  'dua-children-protection': ['dua-family-qurratu-ayun', 'dua-three-quls-protection', 'dua-protection-morning-evening', 'dua-ibrahim-salah-parents'],
  'dua-shifa-bukhari': ['dua-pain-muslim', 'dua-ayyub-illness', 'dua-visit-sick-abu-dawud', 'dua-three-quls-protection'],
  'dua-pain-muslim': ['dua-shifa-bukhari', 'dua-ayyub-illness', 'dua-visit-sick-abu-dawud', 'dua-protection-morning-evening'],
  'dua-knowledge-increase': ['dua-useful-knowledge-tirmidhi', 'dua-morning-rizq-ilm', 'dua-musa-clarity', 'amal-quran-learn-teach-letter'],
  'dua-afwa-afiyah-morning-evening': ['dua-protection-morning-evening', 'dua-sayyidul-istighfar', 'dua-gratitude-blessings', 'dua-three-quls-protection'],
  'dua-distress-azimul-halim': ['dua-yunus', 'dua-distress-ya-hayyu', 'dua-hasbunallah', 'dua-debt-anxiety-bukhari'],
  'dua-ibrahim-salah-parents': ['dua-parents-mercy', 'dua-family-qurratu-ayun', 'dua-rabbana-atina', 'amal-sadaqah-jariyah'],
};

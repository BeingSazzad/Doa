import type { Interest } from '../types/domain';

export interface LifestyleProfile {
  id: string;
  slug: string;
  nameBn: string;
  subtitleBn: string;
  interestIds: string[];
  duaIds: string[];
}

export const INTERESTS: Interest[] = [
  { id: 'int-rizq', slug: 'rizq', nameBn: 'রিজিক ও বরকত', nameEn: 'Rizq & Barakah', descriptionBn: 'হালাল রিজিক ও জীবনে বরকতের জন্য সহীহ দোয়া' },
  { id: 'int-career', slug: 'career', nameBn: 'চাকরি ও ব্যবসা', nameEn: 'Career & Business', descriptionBn: 'উপকারী কর্ম ও হালাল উপার্জনের দোয়া' },
  { id: 'int-forgiveness', slug: 'forgiveness', nameBn: 'গুনাহ মাফ ও তওবা', nameEn: 'Forgiveness & Tawbah', descriptionBn: 'ইস্তিগফার ও আল্লাহর কাছে ক্ষমা প্রার্থনার দোয়া' },
  { id: 'int-family', slug: 'family', nameBn: 'বিয়ে ও পরিবার', nameEn: 'Marriage & Family', descriptionBn: 'নেক পরিবার, পিতা-মাতা ও সন্তানের কল্যাণে দোয়া' },
  { id: 'int-debt', slug: 'debt', nameBn: 'ঋণমুক্তি', nameEn: 'Debt Relief', descriptionBn: 'ঋণের বোঝা ও দুশ্চিন্তা থেকে আশ্রয়ের দোয়া' },
  { id: 'int-peace', slug: 'peace', nameBn: 'মানসিক প্রশান্তি', nameEn: 'Peace of Mind', descriptionBn: 'হতাশা, ভয় ও অস্থিরতা দূর করার দোয়া ও জিকির' },
  { id: 'int-health', slug: 'health', nameBn: 'সুস্থতা ও শিফা', nameEn: 'Health & Shifa', descriptionBn: 'রোগমুক্তি ও শারীরিক সুস্থতার জন্য প্রমাণিত দোয়া' },
  { id: 'int-knowledge', slug: 'knowledge', nameBn: 'জ্ঞান ও শিক্ষা', nameEn: 'Knowledge & Education', descriptionBn: 'উপকারী ইলম ও কাজ সহজ হওয়ার দোয়া' },
  { id: 'int-protection', slug: 'protection', nameBn: 'বিপদ থেকে সুরক্ষা', nameEn: 'Protection from Harm', descriptionBn: 'সকাল-সন্ধ্যা ও বদনজর থেকে সুরক্ষার দোয়া' },
  { id: 'int-iman', slug: 'iman', nameBn: 'ঈমান ও আত্মশুদ্ধি', nameEn: 'Faith & Purification', descriptionBn: 'ঈমানের দৃঢ়তা ও অন্তরের পরিশুদ্ধির দোয়া' },
  { id: 'int-akhirah', slug: 'akhirah', nameBn: 'আখিরাতের কল্যাণ', nameEn: 'Welfare of Akhirah', descriptionBn: 'দুনিয়া-আখিরাতের কল্যাণ ও জান্নাতের দোয়া' },
];

export const LIFESTYLE_PROFILES: LifestyleProfile[] = [
  {
    id: 'life-employee',
    slug: 'employee',
    nameBn: 'চাকরিজীবী',
    subtitleBn: 'কর্মস্থলের চাপ, হালাল উপার্জন ও পথের নিরাপত্তা',
    interestIds: ['int-career', 'int-rizq', 'int-peace'],
    duaIds: ['dua-morning-rizq-ilm', 'dua-musa-clarity', 'dua-debt-anxiety-bukhari', 'dua-leaving-home'],
  },
  {
    id: 'life-student',
    slug: 'student',
    nameBn: 'শিক্ষার্থী',
    subtitleBn: 'মনোযোগ, উপকারী জ্ঞান ও পরীক্ষার প্রস্তুতি',
    interestIds: ['int-knowledge', 'int-career'],
    duaIds: ['dua-useful-knowledge-tirmidhi', 'dua-knowledge-increase', 'dua-musa-clarity', 'dua-morning-rizq-ilm'],
  },
  {
    id: 'life-homemaker',
    slug: 'homemaker',
    nameBn: 'গৃহিণী',
    subtitleBn: 'ঘর-সংসারের শান্তি, সন্তান ও দৈনন্দিন সুরক্ষা',
    interestIds: ['int-family', 'int-protection', 'int-peace'],
    duaIds: ['dua-family-qurratu-ayun', 'dua-children-protection', 'dua-protection-morning-evening', 'dua-after-food'],
  },
  {
    id: 'life-business',
    slug: 'business',
    nameBn: 'ব্যবসায়ী',
    subtitleBn: 'হালাল বরকত, ঋণ থেকে মুক্তি ও আমানতদারিতা',
    interestIds: ['int-rizq', 'int-debt', 'int-career'],
    duaIds: ['dua-halal-rizq-debt', 'dua-debt-anxiety-bukhari', 'dua-morning-rizq-ilm', 'dua-eating-start'],
  },
  {
    id: 'life-jobseeker',
    slug: 'jobseeker',
    nameBn: 'চাকরিপ্রার্থী',
    subtitleBn: 'উত্তম কাজের তাওফিক, ধৈর্য ও মানসিক দৃঢ়তা',
    interestIds: ['int-career', 'int-peace', 'int-rizq'],
    duaIds: ['dua-musa-khairin-faqir', 'dua-musa-clarity', 'dua-distress-ya-hayyu', 'dua-yunus'],
  },
  {
    id: 'life-unmarried',
    slug: 'unmarried',
    nameBn: 'অবিবাহিত',
    subtitleBn: 'পবিত্রতা, নেক জীবনসঙ্গী ও আত্মশুদ্ধি',
    interestIds: ['int-family', 'int-iman'],
    duaIds: ['dua-huda-tuqa-muslim', 'dua-musa-khairin-faqir', 'dua-family-qurratu-ayun', 'dua-steadfast-iman'],
  },
  {
    id: 'life-parents',
    slug: 'parents',
    nameBn: 'বাবা-মা',
    subtitleBn: 'সন্তানের হিদায়াত, বদনজর থেকে সুরক্ষা ও পরিবারের কল্যাণ',
    interestIds: ['int-family', 'int-protection'],
    duaIds: ['dua-family-qurratu-ayun', 'dua-children-protection', 'dua-parents-mercy', 'dua-janazah-deceased'],
  },
  {
    id: 'life-elderly',
    slug: 'elderly',
    nameBn: 'বয়স্ক ব্যক্তি',
    subtitleBn: 'সুস্থতা, তওবা-ইস্তিগফার ও আখিরাতের কল্যাণ',
    interestIds: ['int-health', 'int-forgiveness', 'int-akhirah'],
    duaIds: ['dua-shifa-bukhari', 'dua-visit-sick-abu-dawud', 'dua-istighfar-zalamtu', 'dua-aslih-li-dini'],
  },
];

export const CURATED_COLLECTIONS: LifestyleProfile[] = [
  {
    id: 'cur-morning',
    slug: 'morning-amal',
    nameBn: 'সকালের আমল',
    subtitleBn: 'দিন শুরুর মাসনুন জিকির, সুরক্ষা ও বরকতের দোয়া',
    interestIds: ['int-rizq', 'int-protection'],
    duaIds: ['dua-after-waking', 'dua-morning-rizq-ilm', 'dua-subhanallahi-bihamdihi', 'dua-gratitude-blessings', 'dua-sayyidul-istighfar'],
  },
  {
    id: 'cur-evening',
    slug: 'evening-amal',
    nameBn: 'সন্ধ্যার আমল',
    subtitleBn: 'সন্ধ্যাকালীন সুরক্ষা, কৃতজ্ঞতা ও প্রশান্তির দোয়া',
    interestIds: ['int-protection', 'int-peace'],
    duaIds: ['dua-three-quls-protection', 'dua-protection-morning-evening', 'dua-subhanallahi-bihamdihi', 'dua-poverty-kufr-protection', 'dua-sayyidul-istighfar'],
  },
  {
    id: 'cur-sleep',
    slug: 'sleep-amal',
    nameBn: 'ঘুমের আগের আমল',
    subtitleBn: 'আয়াতুল কুরসি, তিন কুল, তাসবিহ ও শয্যা গ্রহণের দোয়া',
    interestIds: ['int-protection', 'int-peace'],
    duaIds: ['dua-ayat-ul-kursi', 'dua-three-quls-protection', 'dua-before-sleep', 'dua-sleep-aslamtu', 'amal-sleep-baqarah-last-two', 'amal-sleep-tasbih-fatima'],
  },
  {
    id: 'cur-after-salah',
    slug: 'after-salah-amal',
    nameBn: 'নামাজের পরের আমল',
    subtitleBn: 'ফরজ নামাজ শেষে সালামের পর প্রমাণিত তাসবিহ ও দোয়া',
    interestIds: ['int-iman', 'int-forgiveness'],
    duaIds: ['amal-after-salah-istighfar-salam', 'dua-ayat-ul-kursi', 'dua-after-salah-tasbih', 'dua-after-salah-aini', 'dua-four-things-protection'],
  },
  {
    id: 'cur-rizq',
    slug: 'rizq-barakah-amal',
    nameBn: 'রিজিক ও বরকতের আমল',
    subtitleBn: 'হালাল জীবিকা, ঋণমুক্তি ও দারিদ্র্য থেকে আশ্রয়',
    interestIds: ['int-rizq', 'int-debt'],
    duaIds: ['dua-halal-rizq-debt', 'dua-debt-anxiety-bukhari', 'dua-morning-rizq-ilm', 'dua-poverty-kufr-protection', 'dua-musa-khairin-faqir'],
  },
  {
    id: 'cur-tawbah',
    slug: 'tawbah-istighfar',
    nameBn: 'ক্ষমা ও তওবা',
    subtitleBn: 'গুনাহ মাফ, আত্মশুদ্ধি ও অন্তরের পরিশুদ্ধতা',
    interestIds: ['int-forgiveness', 'int-iman'],
    duaIds: ['dua-sayyidul-istighfar', 'dua-adam-repentance', 'dua-laylatul-qadr', 'dua-istighfar-zalamtu', 'dua-akhlaq-purification'],
  },
  {
    id: 'cur-protection',
    slug: 'daily-protection',
    nameBn: 'দৈনিক সুরক্ষার আমল',
    subtitleBn: 'নিরাপদ চলাফেরা, ঘর ও বিপদ-আপদ থেকে হেফাজত',
    interestIds: ['int-protection'],
    duaIds: ['dua-ayat-ul-kursi', 'dua-three-quls-protection', 'dua-leaving-home', 'dua-travel', 'dua-evening-kalimat'],
  },
  {
    id: 'cur-tahajjud',
    slug: 'tahajjud-duas',
    nameBn: 'তাহাজ্জুদের দোয়া',
    subtitleBn: 'রাতের শেষ তৃতীয়াংশে কিয়াম ও মুনাজাত',
    interestIds: ['int-iman', 'int-akhirah'],
    duaIds: ['dua-tahajjud-opening', 'amal-tahajjud-last-third', 'amal-sujud-dua-frequent', 'dua-laylatul-qadr', 'dua-jannah-jahannam'],
  },
  {
    id: 'cur-rabbana',
    slug: 'quran-rabbana-duas',
    nameBn: 'কুরআনের রব্বানা দোয়া',
    subtitleBn: 'পবিত্র কুরআনে বর্ণিত প্রসিদ্ধ রব্বানা দোয়াসমূহ',
    interestIds: ['int-iman', 'int-akhirah'],
    duaIds: ['dua-rabbana-atina', 'dua-steadfast-iman', 'dua-adam-repentance', 'dua-ibrahim-salah-parents', 'dua-family-qurratu-ayun'],
  },
  {
    id: 'cur-prophets',
    slug: 'prophets-duas',
    nameBn: 'নবীদের দোয়া',
    subtitleBn: 'ইউনুস, মূসা, আইয়ুব, ইব্রাহীম ও আদম (আ.)-এর দোয়া',
    interestIds: ['int-iman', 'int-peace'],
    duaIds: ['dua-yunus', 'dua-musa-clarity', 'dua-musa-khairin-faqir', 'dua-ayyub-illness', 'dua-ibrahim-salah-parents', 'dua-adam-repentance'],
  },
  {
    id: 'cur-shifa',
    slug: 'shifa-healing',
    nameBn: 'শিফার দোয়া',
    subtitleBn: 'শারীরিক অসুস্থতা, ব্যথা ও রোগী দেখার সুন্নাহ দোয়া',
    interestIds: ['int-health'],
    duaIds: ['dua-shifa-bukhari', 'dua-pain-muslim', 'dua-ayyub-illness', 'dua-visit-sick-abu-dawud'],
  },
  {
    id: 'cur-distress',
    slug: 'hardship-crisis',
    nameBn: 'বিপদের সময় দোয়া',
    subtitleBn: 'অস্থিরতা, তাওয়াক্কুল, রাগ নিয়ন্ত্রণ ও সঙ্কটমোচন',
    interestIds: ['int-peace', 'int-protection'],
    duaIds: ['dua-yunus', 'dua-distress-ya-hayyu', 'dua-hasbunallah', 'dua-debt-anxiety-bukhari', 'dua-anger-protection'],
  },
];

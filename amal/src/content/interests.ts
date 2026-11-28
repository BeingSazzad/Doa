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

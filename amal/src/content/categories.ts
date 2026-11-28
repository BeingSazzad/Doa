import type { Category } from '../types/domain';

export const CATEGORIES: Category[] = [
  { id: 'cat-daily', slug: 'daily-life', nameBn: 'দৈনন্দিন জীবন', nameEn: 'Daily Life', iconName: 'Home', sortOrder: 1 },
  { id: 'cat-worship', slug: 'salah-worship', nameBn: 'নামাজ ও ইবাদত', nameEn: 'Salah & Worship', iconName: 'Clock', sortOrder: 2 },
  { id: 'cat-healing', slug: 'health-healing', nameBn: 'সুস্থতা ও শিফা', nameEn: 'Health & Healing', iconName: 'HeartPulse', sortOrder: 3 },
  { id: 'cat-mental-peace', slug: 'mental-wellbeing', nameBn: 'মানসিক প্রশান্তি', nameEn: 'Mental Wellbeing', iconName: 'HeartHandshake', sortOrder: 4 },
  { id: 'cat-rizq-career', slug: 'rizq-career', nameBn: 'রিজিক ও কর্মজীবন', nameEn: 'Rizq & Career', iconName: 'Briefcase', sortOrder: 5 },
  { id: 'cat-education', slug: 'education-knowledge', nameBn: 'শিক্ষা ও জ্ঞান', nameEn: 'Education & Knowledge', iconName: 'BookOpen', sortOrder: 6 },
  { id: 'cat-family', slug: 'family-loved-ones', nameBn: 'পরিবার ও প্রিয়জন', nameEn: 'Family & Loved Ones', iconName: 'Users', sortOrder: 7 },
  { id: 'cat-protection', slug: 'protection-ruqyah', nameBn: 'সুরক্ষা ও রুকইয়াহ', nameEn: 'Protection & Ruqyah', iconName: 'ShieldCheck', sortOrder: 8 },
  { id: 'cat-forgiveness', slug: 'forgiveness-purification', nameBn: 'ক্ষমা ও আত্মশুদ্ধি', nameEn: 'Forgiveness & Purification', iconName: 'Sparkles', sortOrder: 9 },
  { id: 'cat-akhirah', slug: 'dunya-akhirah', nameBn: 'দুনিয়া ও আখিরাত', nameEn: 'Dunya & Akhirah', iconName: 'Star', sortOrder: 10 },
];

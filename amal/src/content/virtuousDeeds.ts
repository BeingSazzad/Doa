import type { Dua } from '../types/domain';
import { normalizeArabic } from '../utils/search';

const NOW = '2026-11-28T06:00:00.000Z';
const CONTENT_VERSION = '1.1.0-deeds';

function makeDeed(
  input: Omit<
    Dua,
    | 'arabicNormalized'
    | 'reviewStatus'
    | 'isDemoDataset'
    | 'contentVersion'
    | 'createdAt'
    | 'updatedAt'
  > & { reviewStatus?: Dua['reviewStatus'] }
): Dua {
  return {
    ...input,
    arabicNormalized: input.arabicText ? normalizeArabic(input.arabicText) : '',
    reviewStatus: input.reviewStatus ?? 'pending_scholar_review',
    isDemoDataset: true,
    contentVersion: CONTENT_VERSION,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const VIRTUOUS_DEEDS: Dua[] = [
  // ============================================================================
  // A. জুমার দিনের আমল (Friday Deeds)
  // ============================================================================
  makeDeed({
    id: 'amal-jumuah-early-bath',
    slug: 'jumuah-ghusl-early-khutbah',
    contentType: 'action',
    titleBn: 'জুমার দিনের প্রস্তুতি ও খুতবা',
    titleEn: 'Friday Ghusl, Fragrance, Early Arrival & Attentive Khutbah',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'জুমার দিনে ফরজ গোসলের মতো গোসল করা, সাধ্যমতো পরিষ্কার-পরিচ্ছন্ন হওয়া, তেল বা সুগন্ধি ব্যবহার করা, কাউকে ডিঙিয়ে বা আলাদা করে না বসে নফল সালাত পড়া এবং ইমামের খুতবায় নীরব থাকা।',
    howToBn:
      '১. জুমায় যাওয়ার আগে ভালোভাবে গোসল ও পরিচ্ছন্নতা অর্জন করুন।\n২. পরিষ্কার পোশাক পরুন এবং ঘরে থাকা সুগন্ধি ব্যবহার করুন (পুরুষদের জন্য)।\n৩. ইমাম মিম্বরে ওঠার আগেই যত আগে সম্ভব মসজিদে পৌঁছান।\n৪. কারো কাঁধ ডিঙিয়ে বা দুজনের মাঝখানে ফাঁকা করে বসবেন না; খালি জায়গায় বসে সুন্নাহ-নফল নামাজ পড়ুন।\n৫. খুতবা শুরু হলে কথা না বলে সম্পূর্ণ মনোযোগ দিয়ে শুনুন।',
    searchKeywords: [
      'jumuah',
      'friday',
      'ghusl',
      'khutbah',
      'জুমা',
      'শুক্রবার',
      'গোসল',
      'আগে মসজিদে',
      'খুতবা',
      'বেশি সওয়াব',
    ],
    categoryIds: ['cat-worship', 'cat-forgiveness'],
    interestIds: ['int-forgiveness', 'int-iman'],
    deedTags: ['friday', 'salah'],
    relatedContentIds: ['amal-jumuah-walking-conditions', 'amal-jumuah-dua-hour', 'amal-durud-salawat'],
    contextBn:
      'বুখারী ৮৮১-এ ইমাম মিম্বরে ওঠার পূর্বের ৫টি সময়-স্তর (প্রথম স্তরে উট কোরবানি থেকে পর্যায়ক্রমে গরু, মেষ, মুরগি ও ডিম সদকার সমতুল্য সওয়াব) বর্ণিত হয়েছে; হাদীসে ঘড়ির কোনো নির্দিষ্ট ঘণ্টা নির্ধারিত নয়।',
    prescribedTimingBn: 'প্রতি শুক্রবার (জুমার নামাজের পূর্বে)',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সহীহ বুখারী ৮৮১ অনুযায়ী ইমামের আগে পর্যায়ক্রমিক সময়-স্তরে মসজিদে গেলে উট থেকে ডিম কোরবানির সমতুল্য সওয়াব এবং বুখারী ৮৮৩ অনুযায়ী সব শর্তসহ খুতবা শুনলে দুই জুমার মধ্যবর্তী (সগীরা) গুনাহ ক্ষমা করা হয়।',
    conditionsBn:
      'গুনাহ মাফের ক্ষেত্রে কবিরা গুনাহ থেকে খাঁটি তওবা ও মানুষের হক আদায় থাকা এবং খুতবার সময় অনর্থক কথা ও অন্যকে বিরক্ত করা থেকে বিরত থাকা জরুরি। জুমার ফরজ আদায়ের ওপরই এটি প্রযোজ্য।',
    scholarlyNoteBn:
      'প্রথম থেকে পঞ্চম "সাআহ"-এর জন্য ঘড়ির কাঁটা অনুযায়ী নির্দিষ্ট সময় (যেমন সকাল ৯টা বা ১০টা) নির্ধারণ হাদীসে নেই; বরং ইমামের খুতবায় আসার পূর্বের সময়কে পর্যায়ক্রমে ভাগ করা বোঝানো হয়েছে।',
    evidenceIds: ['ev-bukhari-883', 'ev-bukhari-881'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-jumuah-walking-conditions',
    slug: 'jumuah-walking-every-step-year-reward',
    contentType: 'action',
    titleBn: 'জুমার দিনে হেঁটে মসজিদে যাওয়া',
    titleEn: 'Walking Early to Jumuah With All Hadith Conditions',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'আউস ইবনে আউস (রা.) বর্ণিত হাদীসে জুমার দিন ছয়টি শর্ত পূর্ণ করে মসজিদে গমন করলে প্রতি কদমে এক বছরের রোজা ও তাহাজ্জুদের সওয়াবের সুসংবাদ রয়েছে।',
    howToBn:
      'হাদীসে উল্লিখিত সব শর্ত একত্রে পালন করতে হবে:\n১. পরিপূর্ণরূপে গোসল করা।\n২. সকাল সকাল বের হয়ে দ্রুত মসজিদে পৌঁছানো।\n৩. বাহনে না চড়ে পায়ে হেঁটে যাওয়া।\n৪. ইমামের কাছাকাছি বসা।\n৫. মনোযোগ দিয়ে খুতবা শোনা।\n৬. খুতবা ও মসজিদে অবস্থানের সময় কোনো অনর্থক কথা বা কাজ না করা।',
    searchKeywords: [
      'friday walking',
      'jumuah step',
      'শুক্রবার আগে মসজিদে',
      'জুমা পায়ে হেঁটে',
      'বেশি সওয়াবের আমল',
    ],
    categoryIds: ['cat-worship'],
    interestIds: ['int-akhirah', 'int-iman'],
    deedTags: ['friday', 'salah'],
    relatedContentIds: ['amal-jumuah-early-bath', 'amal-wudu-hardship-mosque'],
    contextBn:
      'এটি কেবল হেঁটে যাওয়ার আলাদা ফজিলত নয়; বরং হাদীসে বর্ণিত গোসল, সকাল-সকাল গমন, পায়ে হাঁটা, ইমামের নৈকট্য, মনোযোগী শ্রবণ ও অনর্থক কাজ বর্জন—সকল শর্তের সমষ্টির সাথে যুক্ত।',
    prescribedTimingBn: 'প্রতি শুক্রবার জুমার নামাজে গমনের সময়',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সুনান আবী দাউদ ৩৪৫ অনুযায়ী উপরিউক্ত সব শর্ত পূরণকারীর প্রতিটি কদমের বিনিময়ে এক বছরের নফল রোজা ও রাতের কিয়ামের (তাহাজ্জুদ) সওয়াব লেখা হয়।',
    conditionsBn:
      '১) গোসল করা, ২) সকাল সকাল বের হওয়া, ৩) বাহনে না চড়ে পায়ে হাঁটা, ৪) ইমামের কাছাকাছি বসা, ৫) মনোযোগ দিয়ে খুতবা শোনা এবং ৬) কোনো অনর্থক কথা বা কাজ না করা—এই শর্তগুলো বাদ দিয়ে শুধু হাঁটার ওপর এ ফজিলত বলা যাবে না।',
    scholarlyNoteBn: 'শাইখ আল-আলবানী ও দারুসসালাম উভয়েই সুনান আবী দাউদ ৩৪৫-কে সহীহ বলেছেন।',
    evidenceIds: ['ev-abudawud-345'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-jumuah-dua-hour',
    slug: 'jumuah-special-hour-of-dua',
    contentType: 'action',
    titleBn: 'জুমার দিনে দোয়া কবুলের সময়',
    titleEn: 'Special Hour of Accepted Dua on Friday',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'জুমার দিনে একটি সংক্ষিপ্ত সময় আছে, যখন কোনো মুসলিম নামাজরত বা নামাজের অপেক্ষায় থেকে আল্লাহর কাছে কল্যাণ চাইলে তিনি তা কবুল করেন।',
    howToBn:
      '১. আসরের পর থেকে মাগরিবের পূর্ব পর্যন্ত মসজিদে বা জায়নামাজে বসে জিকির ও একনিষ্ঠ দোয়ায় মগ্ন থাকুন।\n২. ইমামের খুতবার মাঝে বসা থেকে জুমার সালাম ফেরানো পর্যন্ত সময়েও মনে মনে দোয়া করুন।\n৩. দুনিয়া ও আখিরাতের কল্যাণ চেয়ে দৃঢ় বিশ্বাসের সাথে দোয়া করুন।',
    searchKeywords: ['friday dua', 'জুমার দোয়া', 'দোয়া কবুলের সময়', 'friday amal'],
    categoryIds: ['cat-worship', 'cat-akhirah'],
    interestIds: ['int-peace', 'int-iman'],
    deedTags: ['friday', 'special_time'],
    relatedContentIds: ['amal-durud-salawat', 'dua-rabbana-atina'],
    contextBn:
      'সহীহ বুখারী ৯৩৫ ও মুসলিম ৮৫২-এ এই মুহূর্তটিকে অত্যন্ত সংক্ষিপ্ত বলা হয়েছে। সুনানের অন্যান্য বর্ণনা ও সাহাবায়ে কিরামের মত অনুযায়ী আসরের পর থেকে সূর্যাস্তের পূর্ব এবং খুতবা-নামাজের মধ্যবর্তী সময় সর্বাধিক সম্ভাবনাময়।',
    prescribedTimingBn: 'প্রতি শুক্রবার (বিশেষত আসরের পর থেকে মাগরিবের আগে ও খুতবা-সালাতের মাঝে)',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn: 'এই মুহূর্তে কোনো মুসলিম নামাজে দাঁড়িয়ে আল্লাহর কাছে যা চান, আল্লাহ তা দান করেন (সহীহ বুখারী ৯৩৫)।',
    conditionsBn: 'হারাম বা আত্মীয়তার সম্পর্ক ছিন্নের দোয়া না করা এবং পূর্ণ মনোযোগ ও হালাল উপার্জনসহ দোয়া করা।',
    scholarlyNoteBn:
      'নির্দিষ্ট একটি মিনিট এককভাবে চূড়ান্ত নয়; তাই জুমার খুতবা ও নামাজের সময় এবং বিশেষত আসর থেকে মাগরিবের আগের সময়ে দোয়ায় মগ্ন থাকা উত্তম।',
    evidenceIds: ['ev-bukhari-935'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-jumuah-kahf',
    slug: 'jumuah-recite-surah-al-kahf',
    contentType: 'quran_amal',
    titleBn: 'জুমার দিনে সূরা কাহফ পাঠ',
    titleEn: 'Reciting Surah Al-Kahf on Friday',
    arabicText: 'الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجَا ۜ',
    pronunciationBn:
      'আলহামদু লিল্লাহিল্লাযি আনযালা আলা আবদিহিল কিতাবা ওয়া লাম ইয়াজআল লাহু ইওয়াজা (সূরা আল-কাহফের প্রারম্ভিক আয়াত; আমলের সময় সম্পূর্ণ সূরা আল-কাহফ পাঠ করতে হবে)।',
    meaningBn:
      'জুমার রাতে বা দিনে সম্পূর্ণ সূরা আল-কাহফ তিলাওয়াত করা একটি মর্যাদাপূর্ণ সুন্নাহ আমল।',
    howToBn:
      'বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্তের (মাগরিবের) আগে পর্যন্ত যেকোনো সুবিধাজনক সময়ে পূর্ণ সূরা আল-কাহফ (১৮ নং সূরা, ১১০ আয়াত) পাঠ করুন।',
    searchKeywords: ['kahf', 'surah kahf', 'friday', 'সূরা কাহফ', 'জুমার আমল', 'কুরআন'],
    categoryIds: ['cat-worship', 'cat-protection'],
    interestIds: ['int-iman', 'int-protection'],
    deedTags: ['friday', 'quran'],
    relatedContentIds: ['amal-quran-surahs-intercession', 'amal-jumuah-early-bath'],
    contextBn:
      'আবু সাঈদ আল-খুদরী (রা.) থেকে বর্ণিত; হাকেম, বাইহাকী ও দারেমীতে এটি এসেছে।',
    prescribedTimingBn: 'বৃহস্পতিবার সূর্যাস্তের পর থেকে শুক্রবার সূর্যাস্ত পর্যন্ত',
    prescribedCount: 1,
    prescribedCountNoteBn: 'পূর্ণ সূরা ১ বার।',
    virtuesBn:
      'জুমার দিনে সূরা আল-কাহফ পাঠ করলে দুই জুমার মধ্যবর্তী সময়ের জন্য তার উদ্দেশ্যে নূর (আলো) আলোকিত করা হয়।',
    conditionsBn: 'অর্থ ও নির্দেশনা হৃদয়ঙ্গম করে তিলাওয়াত করা।',
    scholarlyNoteBn:
      'মুহাদ্দিসদের মধ্যে এটি মারফু নাকি সাহাবীর মাওকুফ বর্ণনা—তা নিয়ে আলোচনা থাকলেও ইবনে হাজার আসকালানী (রহ.) একে এ বিষয়ে তুলনামূলক নির্ভরযোগ্য সনদ (হাসান) এবং আলবানী (রহ.) সহীহুল জামে ৬৪৭০-এ সহীহ বলেছেন।',
    evidenceIds: ['ev-hakim-kahf'],
    audioId: null,
    isQuranic: true,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-durud-salawat',
    slug: 'sending-salawat-durud-prophet',
    contentType: 'dhikr',
    titleBn: 'নবী ﷺ-এর প্রতি দরূদ পাঠ',
    titleEn: 'Sending Salawat (Durud) Upon the Prophet (SAW)',
    arabicText: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    pronunciationBn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইবরাহিমা ওয়া আলা আলি ইবরাহিমা, ইন্নাকা হামীদুম মাজীদ। (অথবা সংক্ষেপে: আল্লাহুম্মা সাল্লি ওয়া সাল্লিম আলা নাবিয়্যিনা মুহাম্মাদ)',
    meaningBn:
      'হে আল্লাহ, আপনি মুহাম্মদ ﷺ ও তাঁর পরিবারবর্গের প্রতি রহমত বর্ষণ করুন, যেমন আপনি ইবরাহিম (আ.) ও তাঁর পরিবারবর্গের প্রতি রহমত বর্ষণ করেছেন; নিশ্চয়ই আপনি প্রশংসিত ও মহিমান্বিত।',
    howToBn:
      'প্রতিদিন চলতে-ফিরতে এবং বিশেষত বৃহস্পতিবার সন্ধ্যা থেকে শুক্রবার জুমা জুড়ে বেশি বেশি দরূদ শরীফ পাঠ করুন।',
    searchKeywords: ['durud', 'salawat', 'friday', 'দরুদ', 'দরূদ', 'জুমার আমল', 'tasbih'],
    categoryIds: ['cat-worship', 'cat-forgiveness'],
    interestIds: ['int-iman', 'int-akhirah'],
    deedTags: ['friday', 'dhikr', 'daily'],
    relatedContentIds: ['amal-jumuah-early-bath', 'amal-adhan-reply-dua'],
    contextBn:
      'দৈনন্দিন ফজিলতপূর্ণ জিকির এবং জুমার দিনের বিশেষ নির্দেশিত আমল।',
    prescribedTimingBn: 'যেকোনো সময় এবং বিশেষত জুমার দিনে বেশি করে',
    prescribedCount: null,
    prescribedCountNoteBn: 'নির্দিষ্ট বাধ্যতামূলক সংখ্যা নেই; সামর্থ্য অনুযায়ী বেশি বেশি পড়া সুন্নাহ।',
    virtuesBn:
      'সহীহ মুসলিম ৪০৮: নবী ﷺ-এর প্রতি ১ বার দরূদ পাঠ করলে আল্লাহ তার ওপর ১০ বার রহমত নাযিল করেন। আবু দাউদ ১০৪৭ অনুযায়ী জুমার দিন বেশি করে দরূদ পাঠের বিশেষ তাগিদ রয়েছে।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-408', 'ev-abudawud-1047'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),

  // ============================================================================
  // B. নামাজ ও মসজিদের আমল (Salah & Mosque Deeds)
  // ============================================================================
  makeDeed({
    id: 'amal-wudu-hardship-mosque',
    slug: 'thorough-wudu-and-walking-to-mosque',
    contentType: 'action',
    titleBn: 'পূর্ণাঙ্গ অজু ও মসজিদে গমন',
    titleEn: 'Complete Wudu in Hardship, Walking to Mosque & Waiting for Prayer',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'শীত বা ক্লান্তির মতো কষ্ট সত্ত্বেও অঙ্গ-প্রত্যঙ্গ ভালোভাবে ধুয়ে পূর্ণাঙ্গ অজু করা, বাড়ি থেকে অজু করে ফরজ নামাজের উদ্দেশ্যে হেঁটে মসজিদে যাওয়া এবং এক নামাজের পর আরেক নামাজের অপেক্ষায় থাকা।',
    howToBn:
      '১. তাড়াহুড়ো না করে সুন্নাহ মোতাবেক অজুর প্রতিটি অঙ্গ পূর্ণভাবে ধৌত করুন (শীত বা কষ্ট হলেও)।\n২. বাড়ি থেকেই অজু করে ফরজ সালাতের নিয়তে শান্তভাবে পায়ে হেঁটে মসজিদে যান।\n৩. নামাজ শেষে কিছু সময় জিকির ও পরবর্তী ওয়াক্তের প্রতি আন্তরিক অপেক্ষা বজায় রাখুন।',
    searchKeywords: ['wudu', 'mosque', 'walking', 'অজু', 'ওযু', 'মসজিদ', 'হেঁটে যাওয়া', 'নামাজ'],
    categoryIds: ['cat-worship', 'cat-daily'],
    interestIds: ['int-forgiveness', 'int-iman'],
    deedTags: ['salah', 'daily'],
    relatedContentIds: ['dua-wudu-after', 'dua-mosque-enter-leave', 'amal-congregation-fajr-isha'],
    contextBn:
      'সহীহ মুসলিম ২৪৪, ২৫১ ও ৬৬৬-এ অজুর পবিত্রতা, মসজিদে যাওয়ার প্রতিটি পদক্ষেপ এবং নামাজের অপেক্ষার সম্মিলিত ফজিলত বর্ণিত হয়েছে।',
    prescribedTimingBn: 'প্রতিটি নামাজের ওয়াক্তে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'পূর্ণাঙ্গ অজুতে অঙ্গের সগীরা গুনাহ পানির ফোঁটার সাথে ঝরে যায় (মুসলিম ২৪৪); মসজিদে যাওয়া ও নামাজের অপেক্ষা গুনাহ মোচন ও মর্যাদা বৃদ্ধি করে এবং তা "রিবাত" বা সীমান্ত পাহারার সওয়াবের ন্যায় (মুসলিম ২৫১, ৬৬৬)।',
    conditionsBn: 'অজু বাড়িতে করে ফরজ নামাজের উদ্দেশ্যে বের হওয়া এবং সগীরা গুনাহের ওপর তওবাসহ এ আমল করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-251', 'ev-muslim-244', 'ev-muslim-666'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-adhan-reply-dua',
    slug: 'answering-adhan-and-wasilah-dua',
    contentType: 'dua',
    titleBn: 'আজানের জবাব ও পরের দোয়া',
    titleEn: 'Answering the Adhan & Dua After Adhan',
    arabicText:
      'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    pronunciationBn:
      'আল্লাহুম্মা রব্বা হাযিহিদ দাওয়াতিত তাম্মাতি ওয়াস-সালাতিল কাইমাহ, আতি মুহাম্মাদানিল ওয়াসিলাতা ওয়াল ফাদিলাহ, ওয়াবআছহু মাকামাম মাহমুদানিল্লাযি ওয়াআদতাহ।',
    meaningBn:
      'হে আল্লাহ! এই পরিপূর্ণ আহ্বান এবং প্রতিষ্ঠিত সালাতের রব, মুহাম্মদ ﷺ-কে আল-ওয়াসিলা (জান্নাতের সর্বোচ্চ মর্যাদা) ও শ্রেষ্ঠত্ব দান করুন এবং তাঁকে সেই প্রশংসিত স্থানে পৌঁছে দিন যার ওয়াদা আপনি তাঁকে দিয়েছেন।',
    howToBn:
      '১. মুয়াজ্জিন যা বলেন ঠিক তাই মুখে মুখে বলুন; কেবল "হাইয়্যা আলাস সালাহ" ও "হাইয়্যা আলাল ফালাহ"-র জবাবে "লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ" বলুন।\n২. আজান শেষে নবী ﷺ-এর প্রতি দরূদ পড়ুন।\n৩. এরপর উপরোক্ত দোয়াটি পাঠ করুন এবং আজান ও ইকামতের মাঝে নিজের জন্য দোয়া করুন।',
    searchKeywords: ['adhan', 'azhan', 'wasilah', 'আজান', 'আযান', 'নামাজ', 'দোয়া কবুল'],
    categoryIds: ['cat-worship', 'cat-daily'],
    interestIds: ['int-iman', 'int-akhirah'],
    deedTags: ['salah', 'daily', 'special_time'],
    relatedContentIds: ['amal-durud-salawat', 'amal-tahajjud-last-third'],
    contextBn:
      'প্রতিদিন পাঁচ ওয়াক্ত আজানের সময় অল্প সময়ে আদায়যোগ্য অত্যন্ত মর্যাদাপূর্ণ সুন্নাহ।',
    prescribedTimingBn: 'প্রতিটি নামাজের আজান শুনে ও আজান শেষ হওয়ার পর',
    prescribedCount: 1,
    prescribedCountNoteBn: 'আজানের পর ১ বার।',
    virtuesBn:
      'সহীহ মুসলিম ৩৮৪ ও বুখারী ৬১৪ অনুযায়ী আন্তরিকভাবে আজানের জবাব ও এই দোয়া পাঠকারীর জন্য কিয়ামতের দিন নবী ﷺ-এর শাফায়াত প্রাপ্য হবে।',
    conditionsBn: 'অন্তর দিয়ে শ্রদ্ধাভরে জবাব দেওয়া ও দোয়া পড়া।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-614', 'ev-muslim-384'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-congregation-fajr-isha',
    slug: 'congregational-prayer-fajr-and-isha',
    contentType: 'action',
    titleBn: 'জামাতে ফজর ও এশা আদায়',
    titleEn: 'Praying in Congregation (Especially Fajr & Isha)',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'সক্ষম পুরুষদের জন্য মসজিদে জামাতে পাঁচ ওয়াক্ত ফরজ নামাজ আদায় করা এবং বিশেষভাবে এশা ও ফজরের জামাতে শরিক হওয়া।',
    howToBn:
      '১. আজান শোনার পর কাজকর্ম গুছিয়ে মসজিদে জামাতে শরিক হওয়ার চেষ্টা করুন।\n২. রাতে সময়মতো ঘুমিয়ে এশা ও ফজরের জামাত রক্ষা করুন।',
    searchKeywords: ['jamaat', 'congregation', 'fajr', 'isha', 'জামাত', 'ফজর', 'এশা', 'নামাজ'],
    categoryIds: ['cat-worship'],
    interestIds: ['int-iman', 'int-akhirah'],
    deedTags: ['salah', 'daily'],
    relatedContentIds: ['amal-wudu-hardship-mosque', 'amal-rawatib-12-fajr-sunnah'],
    contextBn: 'ইসলামে জামাতে নামাজ আদায়ের প্রতি সর্বাধিক গুরুত্ব দেওয়া হয়েছে।',
    prescribedTimingBn: 'পাঁচ ওয়াক্ত ফরজ নামাজে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সহীহ বুখারী ৬৪৫: জামাতে নামাজ একাকী নামাজের চেয়ে ২৭ গুণ মর্যাদাপূর্ণ। সহীহ মুসলিম ৬৫৬: জামাতে এশা পড়লে অর্ধেক রাত এবং জামাতে ফজর পড়লে সারা রাত দাঁড়িয়ে ইবাদতের সওয়াব পাওয়া যায়।',
    conditionsBn: 'নামাজের সময়মতো শুদ্ধভাবে ওয়াজিব-সুন্নাহ আদায় করে জামাতে অংশ নেওয়া।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-645', 'ev-muslim-656'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-rawatib-12-fajr-sunnah',
    slug: 'twelve-rawatib-and-fajr-sunnah',
    contentType: 'action',
    titleBn: 'ফজরের সুন্নত ও রাওয়াতিব',
    titleEn: 'Two Sunnah Rakats Before Fajr & 12 Daily Rawatib Sunnah Prayers',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'প্রতিদিন পাঁচ ওয়াক্ত ফরজ নামাজের আগে-পরে নির্ধারিত ১২ রাকাত সুন্নাতে মুয়াক্কাদাহ/রাওয়াতিব নিয়মিত আদায় করা।',
    howToBn:
      'সহীহ মুসলিম (৭২৮) ও তিরমিযীর বিবরণ অনুযায়ী ১২ রাকাত হলো:\n• ফজরের ফরজের আগে: ২ রাকাত।\n• যোহরের ফরজের আগে: ৪ রাকাত এবং পরে: ২ রাকাত।\n• মাগরিবের ফরজের পরে: ২ রাকাত।\n• এশার ফরজের পরে: ২ রাকাত।',
    searchKeywords: ['sunnah', 'rawatib', 'fajr sunnah', 'জান্নাতে ঘর', '১২ রাকাত', 'ফজর সুন্নত', 'নামাজ'],
    categoryIds: ['cat-worship'],
    interestIds: ['int-akhirah', 'int-iman'],
    deedTags: ['salah', 'daily'],
    relatedContentIds: ['amal-congregation-fajr-isha', 'amal-duha-prayer'],
    contextBn:
      'ফরজের পর এই সুন্নাহগুলো ফরজ নামাজের ত্রুটি পূর্ণ করে এবং জান্নাতে ঘরের সুসংবাদ রয়েছে।',
    prescribedTimingBn: 'প্রতিদিন ফজর, যোহর, মাগরিব ও এশার ফরজ নামাজের আগে ও পরে',
    prescribedCount: 12,
    prescribedCountNoteBn: 'দৈনিক মোট ১২ রাকাত।',
    virtuesBn:
      'সহীহ মুসলিম ৭২৫ অনুযায়ী ফজরের পূর্বে ২ রাকাত সুন্নত দুনিয়া ও তার মধ্যকার সব কিছুর চেয়ে উত্তম। সহীহ মুসলিম ৭২৮ অনুযায়ী দৈনিক ১২ রাকাত সুন্নত আদায় করলে জান্নাতে একটি ঘর নির্মাণ করা হয়।',
    conditionsBn: 'ফরজ নামাজের পাশাপাশি নিয়মিত এ সুন্নাহগুলো আদায় করা (মুসাফির অবস্থায় ফজর ছাড়া অন্য রাওয়াতিব ছাড়ের রুখসত রয়েছে)।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-725', 'ev-muslim-728'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-duha-prayer',
    slug: 'duha-chasht-prayer',
    contentType: 'action',
    titleBn: 'চাশতের নফল নামাজ',
    titleEn: 'Salat al-Duha (Forenoon Voluntary Prayer)',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'সূর্য ওঠার পর থেকে যোহরের ওয়াক্তের পূর্ব পর্যন্ত কমপক্ষে ২ রাকাত (বা ৪, ৬, ৮ রাকাত) নফল নামাজ আদায় করা।',
    howToBn:
      '১. সূর্যোদয়ের আনুমানিক ১৫–২০ মিনিট পর থেকে যোহরের প্রায় ১০–১৫ মিনিট আগে পর্যন্ত ওযু করে ২ রাকাত করে নামাজ পড়ুন।\n২. রোদ তীব্র হয়ে উঠলে (যোহরের আগে) আদায় করা আরও উত্তম।',
    searchKeywords: ['duha', 'chasht', 'ইশরাক', 'চাশত', 'দুহা', 'নামাজ'],
    categoryIds: ['cat-worship', 'cat-rizq-career'],
    interestIds: ['int-rizq', 'int-iman'],
    deedTags: ['salah', 'daily'],
    relatedContentIds: ['amal-rawatib-12-fajr-sunnah', 'amal-social-relieve-forgive-character'],
    contextBn:
      'প্রতিদিন শরীরের ৩৬০টি জোড়ার শোকর আদায়ে যে সদকা জরুরি, ২ রাকাত সালাতুত দুহা তার পক্ষ থেকে যথেষ্ট হয়।',
    prescribedTimingBn: 'সূর্যোদয়ের ~২০ মিনিট পর থেকে যোহরের ওয়াক্তের আগে পর্যন্ত',
    prescribedCount: 2,
    prescribedCountNoteBn: 'কমপক্ষে ২ রাকাত (সামর্থ্য অনুযায়ী ৪ থেকে ৮ রাকাত পর্যন্ত পড়া যায়)।',
    virtuesBn:
      'সহীহ মুসলিম ৭২০ অনুযায়ী শরীরের প্রতিটি জোড়ার প্রতিদিনের সদকা হিসেবে ২ রাকাত সালাতুত দুহা যথেষ্ট হয়ে যায়।',
    conditionsBn: 'মাকরূহ ওয়াক্ত (ঠিক সূর্যোদয় ও ঠিক দ্বিপ্রহর যাওয়াল) পরিহার করে আদায় করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-720'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-sujud-dua-frequent',
    slug: 'dua-in-sujud-and-frequent-prostrations',
    contentType: 'action',
    titleBn: 'সিজদায় দোয়া ও নফল সিজদা',
    titleEn: 'Making Dua in Sujud & Increasing Voluntary Prostrations',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'নামাজের সিজদায় তাসবিহ পাঠের পর আল্লাহর কাছে বেশি বেশি দোয়া করা এবং নফল নামাজ ও সিজদার মাধ্যমে আল্লাহর নৈকট্য অর্জন করা।',
    howToBn:
      '১. সিজদায় গিয়ে কমপক্ষে "সুবহানা রব্বিয়াল আ’লা" পড়ুন।\n২. নফল (ও আলেমদের একটি অংশের মতে ফরজ) নামাজের সিজদায় কুরআন-হাদীসের আরবি দোয়া পাঠ করুন।\n৩. দৈনিক নফল নামাজ বাড়ানোর মাধ্যমে সিজদার সংখ্যা বাড়ান (তবে কুরআন তিলাওয়াত ছাড়া নিছক একক সিজদা নয়, বরং নামাজের মাধ্যমে সিজদা করাই সুন্নাহ)।',
    searchKeywords: ['sujud', 'sijdah', 'dua', 'সিজদা', 'সেজদা', 'নামাজ'],
    categoryIds: ['cat-worship'],
    interestIds: ['int-iman', 'int-peace'],
    deedTags: ['salah', 'special_time'],
    relatedContentIds: ['amal-tahajjud-last-third', 'amal-rawatib-12-fajr-sunnah'],
    contextBn: 'বান্দা সিজদার অবস্থায় তার রবের সবচেয়ে নিকটবর্তী থাকে।',
    prescribedTimingBn: 'নামাজের সিজদায় ও নফল সালাতে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সহীহ মুসলিম ৪৮২ অনুযায়ী সিজদায় বান্দা আল্লাহর সবচেয়ে কাছে থাকে এবং দোয়া কবুলের উপযুক্ত হয়। সহীহ মুসলিম ৪৮৮ অনুযায়ী প্রতিটি সিজদায় আল্লাহ এক ধাপ মর্যাদা বাড়ান ও একটি গুনাহ মাফ করেন।',
    conditionsBn: 'নামাজের ভেতর আরবি ভাষায় দোয়া করা এবং হানাফি ফিকহ অনুযায়ী নফল নামাজের সিজদায় দোয়া করা বেশি নিরাপদ।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-482', 'ev-muslim-488'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-build-mosque',
    slug: 'building-and-supporting-mosques',
    contentType: 'social_deed',
    titleBn: 'মসজিদ নির্মাণে সহযোগিতা',
    titleEn: 'Building or Contributing to a Mosque for Allah’s Sake',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'একমাত্র আল্লাহর সন্তুষ্টির উদ্দেশ্যে মসজিদ নির্মাণ করা বা সাধ্যমতো অর্থ, শ্রম ও উপকরণ দিয়ে মসজিদ নির্মাণে অংশগ্রহণ করা।',
    howToBn:
      'লোক দেখানো বা খ্যাতির নিয়ত ছাড়া হালাল উপার্জন থেকে কোনো মসজিদের নির্মাণ, সম্প্রসারণ, ওযুখানা বা প্রয়োজনীয় সরঞ্জামে সাধ্যমতো দান করুন।',
    searchKeywords: ['mosque', 'masjid', 'মসজিদ নির্মাণ', 'সদকায়ে জারিয়া', 'জান্নাতে ঘর'],
    categoryIds: ['cat-akhirah', 'cat-worship'],
    interestIds: ['int-akhirah', 'int-rizq'],
    deedTags: ['ongoing_sadaqah', 'charity_social', 'salah'],
    relatedContentIds: ['amal-sadaqah-jariyah'],
    contextBn: 'এটি অন্যতম প্রধান সদকায়ে জারিয়া, যার উপকার দীর্ঘদিন মানুষ ভোগ করে।',
    prescribedTimingBn: 'যেকোনো সময় সামর্থ্য অনুযায়ী',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সহীহ বুখারী ৪৫০ অনুযায়ী যে ব্যক্তি আল্লাহর সন্তুষ্টি অর্জনের উদ্দেশ্যে একটি মসজিদ নির্মাণ করে, আল্লাহ তার জন্য জান্নাতে অনুরূপ ঘর নির্মাণ করে দেন।',
    conditionsBn: 'একমাত্র আল্লাহর সন্তুষ্টির নিয়ত (ইখলাস) ও হালাল সম্পদ ব্যয় করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-450'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // C. অল্প সময়ে ফজিলতপূর্ণ জিকির (High-Reward Concise Dhikr)
  // ============================================================================
  makeDeed({
    id: 'amal-dhikr-heavy-scale',
    slug: 'kalimatan-heavy-on-scale',
    contentType: 'dhikr',
    titleBn: 'মিজানে ভারী দুটি সহজ জিকির',
    titleEn: 'Two Words Light on the Tongue, Heavy on the Scale',
    arabicText: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    pronunciationBn: 'সুবহানাল্লাহি ওয়া বিহামদিহি, সুবহানাল্লাহিল আজীম।',
    meaningBn:
      'আল্লাহ পবিত্র ও তাঁর প্রশংসা সহকারেই তাঁর পবিত্রতা ঘোষণা করছি; মহান আল্লাহ অতি পবিত্র।',
    howToBn:
      'ওযু বা বে-ওযু অবস্থায় চলতে-ফিরতে, কাজের ফাঁকে বা তাসবিহ হিসেবে নিয়মিত মুখে ও অন্তরের উপস্থিতিসহ পাঠ করুন।',
    searchKeywords: [
      'mizan',
      'heavy',
      'subhanallahil azim',
      'মিজানে ভারী জিকির',
      'সুবহানাল্লাহ',
      'অল্প সময়ে বেশি নেকি',
      'তাসবিহ',
    ],
    categoryIds: ['cat-worship', 'cat-mental-peace'],
    interestIds: ['int-iman', 'int-peace'],
    deedTags: ['dhikr', 'daily'],
    relatedContentIds: ['dua-subhanallahi-bihamdihi', 'amal-dhikr-subhanallah-100'],
    contextBn:
      'সহীহ বুখারীর সর্বশেষ হাদীস (৬৪০৬/৭৫৬৩) অনুযায়ী এটি জবান সহজ, আমলনামার পাল্লায় ভারী ও রহমানের নিকট অত্যন্ত প্রিয়।',
    prescribedTimingBn: 'যেকোনো সময়',
    prescribedCount: null,
    prescribedCountNoteBn: 'কোনো নির্দিষ্ট সংখ্যা নির্ধারিত নেই; সাধ্যমতো বেশি করে পড়া যায়।',
    virtuesBn:
      'সহীহ বুখারী ৬৪০৬ অনুযায়ী এই দুটি বাক্য মুখে উচ্চারণে অত্যন্ত সহজ, আমলের মিজানে অত্যন্ত ভারী এবং পরম করুণাময় আল্লাহর কাছে অতীব প্রিয়।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-6406'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-dhikr-tahlil-100',
    slug: 'daily-100-la-ilaha-illallah-wahdahu',
    contentType: 'dhikr',
    titleBn: 'দৈনিক ১০০ বার তাওহীদ জিকির',
    titleEn: 'Daily 100x Comprehensive Tahlil Dhikr',
    arabicText:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    pronunciationBn:
      'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারিকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু ওয়া হুওয়া আলা কুল্লি শাইইন কাদির।',
    meaningBn:
      'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই, তিনি একক, তাঁর কোনো শরীক নেই। রাজত্ব তাঁরই এবং সকল প্রশংসা তাঁরই; আর তিনি সব কিছুর ওপর সর্বশক্তিমান।',
    howToBn:
      'দিনের শুরুতে (বা দিনের মধ্যে যেকোনো সময়) মনোযোগসহ ১০০ বার পাঠ করুন। চাইলে একবারে অথবা ভাগ করে ১০০ পূর্ণ করতে পারেন।',
    searchKeywords: [
      'tahlil',
      '100',
      'la ilaha illallah',
      '১০০ বার',
      'তাওহীদ',
      'শয়তান থেকে সুরক্ষা',
      'তাসবিহ',
      'অল্প সময়ে বেশি নেকি',
    ],
    categoryIds: ['cat-worship', 'cat-protection', 'cat-forgiveness'],
    interestIds: ['int-protection', 'int-forgiveness', 'int-iman'],
    deedTags: ['dhikr', 'daily'],
    relatedContentIds: ['dua-after-salah-tasbih', 'dua-sayyidul-istighfar'],
    contextBn: 'তাওহীদের স্বীকৃতি ও সারাদিনের সুরক্ষার অন্যতম শ্রেষ্ঠ দৈনিক জিকির।',
    prescribedTimingBn: 'প্রতিদিন (একবারে বা দিনে ভাগ করে)',
    prescribedCount: 100,
    prescribedCountNoteBn: 'দিনে ১০০ বার পাঠ হাদীসে নির্ধারিত।',
    virtuesBn:
      'সহীহ বুখারী ৬৪০৩ অনুযায়ী দিনে ১০০ বার পাঠ করলে ১০টি দাস মুক্তির সওয়াব, ১০০টি নেকি লেখা, ১০০টি গুনাহ মোচন এবং সন্ধ্যা পর্যন্ত শয়তানের অনিষ্ট থেকে সুরক্ষা পাওয়া যায়।',
    conditionsBn: 'তাওহীদের অর্থের প্রতি দৃঢ় বিশ্বাস ও আন্তরিকতার সাথে পাঠ করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-6403'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-dhikr-subhanallah-100',
    slug: 'daily-100-subhanallah-thousand-virtues',
    contentType: 'dhikr',
    titleBn: 'দৈনিক ১০০ বার সুবহানাল্লাহ',
    titleEn: 'Reciting SubhanAllah 100 Times Daily',
    arabicText: 'سُبْحَانَ اللَّهِ',
    pronunciationBn: 'সুবহানাল্লাহ।',
    meaningBn: 'আল্লাহ সকল ত্রুটি-বিচ্যুতি থেকে পবিত্র ও মহান।',
    howToBn:
      'অবসর সময়ে বা তাসবিহ স্ক্রিনের সাহায্যে প্রতিদিন অন্তরের প্রশান্তি নিয়ে ১০০ বার সুবহানাল্লাহ পাঠ করুন।',
    searchKeywords: ['subhanallah', '1000', 'সুবহানাল্লাহ', '১০০ বার', 'তাসবিহ', 'জিকির'],
    categoryIds: ['cat-worship', 'cat-forgiveness'],
    interestIds: ['int-forgiveness', 'int-peace'],
    deedTags: ['dhikr', 'daily'],
    relatedContentIds: ['amal-dhikr-heavy-scale', 'dua-subhanallahi-bihamdihi'],
    contextBn: 'অল্প সময়ে সহস্র নেকি অর্জন বা গুনাহ মোচনের সহীহ হাদীসভিত্তিক আমল।',
    prescribedTimingBn: 'প্রতিদিন যেকোনো সময়',
    prescribedCount: 100,
    prescribedCountNoteBn: 'হাদীসে ১০০ বার পাঠের কথা উল্লেখ রয়েছে।',
    virtuesBn:
      'সহীহ মুসলিম ২৬৯৮ অনুযায়ী কেউ ১০০ বার তাসবিহ (সুবহানাল্লাহ) পাঠ করলে তার জন্য ১০০০ নেকি লেখা হয় অথবা তার ১০০০ গুনাহ মোচন করা হয়।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-2698'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-dhikr-la-hawla',
    slug: 'la-hawla-wa-la-quwwata-illa-billah',
    contentType: 'dhikr',
    titleBn: 'জান্নাতের ভাণ্ডার জিকির',
    titleEn: 'Treasure of Paradise: La Hawla wa La Quwwata Illa Billah',
    arabicText: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    pronunciationBn: 'লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।',
    meaningBn: 'আল্লাহর সাহায্য ছাড়া (পাপ থেকে) ফিরে আসার কোনো ক্ষমতা এবং (সৎকাজ করার) কোনো শক্তি নেই।',
    howToBn:
      'কাজের চাপ, ক্লান্তি, দুর্বলতা অনুভব করলে বা চলার পথে নিঃশব্দে আল্লাহর ওপর ভরসা রেখে এ জিকির পাঠ করুন।',
    searchKeywords: ['la hawla', 'kanz', 'treasure', 'লা হাওলা', 'জান্নাতের ভাণ্ডার', 'জিকির', 'শক্তি'],
    categoryIds: ['cat-mental-peace', 'cat-rizq-career'],
    interestIds: ['int-peace', 'int-iman'],
    deedTags: ['dhikr', 'daily'],
    relatedContentIds: ['amal-dhikr-heavy-scale'],
    contextBn: 'আবু মূসা আল-আশআরী (রা.)-কে নবী ﷺ এটি জান্নাতের ভাণ্ডারসমূহের একটি হিসেবে শিক্ষা দিয়েছিলেন।',
    prescribedTimingBn: 'যেকোনো সময়',
    prescribedCount: null,
    prescribedCountNoteBn: 'কোনো নির্দিষ্ট সংখ্যা নির্ধারিত নেই।',
    virtuesBn:
      'সহীহ বুখারী ৬৪০৯ অনুযায়ী এটি জান্নাতের ধনভাণ্ডারসমূহের মধ্য থেকে একটি মহামূল্যবান ভাণ্ডার।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-6409'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // D. ফরজ নামাজের পরের আমল (Post-Salah — Separate Authentic Narrations)
  // ============================================================================
  makeDeed({
    id: 'amal-after-salah-istighfar-salam',
    slug: 'after-salah-three-istighfar-and-antassalam',
    contentType: 'dua',
    titleBn: 'সালামের পর ইস্তিগফার ও দোয়া',
    titleEn: 'Three Istighfar & Allahumma Antas-Salam After Obligatory Prayer',
    arabicText:
      'أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ',
    pronunciationBn:
      'আস্তাগফিরুল্লাহ (৩ বার), এরপর: আল্লাহুম্মা আন্তাস সালাম, ওয়া মিনকাস সালাম, তাবারাকতা ইয়া যাল জালালি ওয়াল ইকরাম।',
    meaningBn:
      'আমি আল্লাহর কাছে ক্ষমা প্রার্থনা করছি (৩ বার)। হে আল্লাহ, আপনিই শান্তিময় এবং আপনার নিকট থেকেই শান্তি আসে; হে মহিমাময় ও মহানুভব, আপনি বরকতময়।',
    howToBn:
      'ফরজ নামাজে সালাম ফেরানোর সাথে সাথে প্রথমে ৩ বার "আস্তাগফিরুল্লাহ" বলুন এবং তারপর "আল্লাহুম্মা আন্তাস সালাম..." দোয়াটি পাঠ করুন।',
    searchKeywords: [
      'after salah',
      'namajer por',
      'istighfar',
      'namajer por ki porbo',
      'নামাজের পরের আমল',
      'সালামের পর',
    ],
    categoryIds: ['cat-worship', 'cat-forgiveness'],
    interestIds: ['int-forgiveness', 'int-iman'],
    deedTags: ['after_salah', 'salah', 'daily'],
    relatedContentIds: ['dua-after-salah-tasbih', 'amal-after-salah-ayat-kursi', 'dua-after-salah-aini'],
    contextBn:
      'সাওবান (রা.) বর্ণনা করেন, রাসূলুল্লাহ ﷺ নামাজ থেকে ফিরে (সালাম ফিরিয়ে) নিয়মিত এই জিকির করতেন। প্রতিটি ফরজ নামাজ পরের হাদীসগুলো আলাদা বর্ণনা—মনগড়া ধারাবাহিকতা ছাড়াই স্বতন্ত্রভাবে অনুসরণ করা যায়।',
    prescribedTimingBn: 'প্রতিটি ফরজ নামাজের সালাম ফেরানোর পরপরই',
    prescribedCount: 3,
    prescribedCountNoteBn: 'প্রথমে ৩ বার আস্তাগফিরুল্লাহ এবং ১ বার আল্লাহুম্মা আন্তাস সালাম...',
    virtuesBn: 'নামাজের ভেতরের অনিচ্ছাকৃত ত্রুটি থেকে ক্ষমা প্রার্থনা ও নবী ﷺ-এর নিয়মিত সুন্নাহ অনুসরণ।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-591'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-after-salah-ayat-kursi',
    slug: 'after-salah-ayat-ul-kursi',
    contentType: 'quran_amal',
    titleBn: 'নামাজের পর আয়াতুল কুরসি',
    titleEn: 'Reciting Ayat al-Kursi After Every Obligatory Prayer',
    arabicText:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    pronunciationBn:
      'আল্লাহু লা ইলাহা ইল্লা হুওয়াল হাইয়্যুল কাইয়্যুম, লা তাখুযুহু সিনাতুন ওয়া লা নাওম। লাহু মা ফিস সামাওয়াতি ওয়া মা ফিল আরদ। মান যাল্লাযী ইয়াশফাউ ইনদাহু ইল্লা বিইযনিহি। ইয়া’লামু মা বাইনা আইদীহিম ওয়া মা খালফাহুম, ওয়া লা ইউহীতুনা বিশাইইম মিন ইলমিহি ইল্লা বিমা শা-আ। ওয়াসিআ কুরসিয়্যুহুস সামাওয়াতি ওয়াল আরদা, ওয়া লা ইয়াউদুহু হিফযুহুমা; ওয়া হুওয়াল আলিয়্যুল আযীম।',
    meaningBn:
      'আল্লাহ—তিনি ছাড়া কোনো সত্য উপাস্য নেই। তিনি চিরঞ্জীব, সর্বনিয়ন্ত্রক। তন্দ্রা বা নিদ্রা তাঁকে স্পর্শ করে না। আসমানসমূহে ও জমিনে যা কিছু আছে সবই তাঁর। কে আছে এমন যে তাঁর অনুমতি ছাড়া তাঁর কাছে সুপারিশ করবে? তাদের সামনে ও পেছনে যা কিছু আছে সবই তিনি জানেন। আর তাঁর জ্ঞানের কোনো কিছুই তারা আয়ত্ত করতে পারে না, তবে তিনি যা ইচ্ছা করেন তা ছাড়া। তাঁর কুরসী আসমানসমূহ ও জমিনকে পরিবেষ্টন করে আছে এবং এ দুয়ের সংরক্ষণ তাঁকে ক্লান্ত করে না; আর তিনি সর্বোচ্চ, মহামহিম।',
    howToBn: 'প্রতিটি ফরজ নামাজের সালাম ফেরানো ও জিকিরের পর একবার আয়াতুল কুরসি পাঠ করুন।',
    searchKeywords: ['ayat kursi', 'after salah', 'জান্নাত', 'নামাজের পর', 'আয়াতুল কুরসি', 'namajer por'],
    categoryIds: ['cat-worship', 'cat-protection'],
    interestIds: ['int-akhirah', 'int-protection'],
    deedTags: ['after_salah', 'salah', 'quran'],
    relatedContentIds: ['dua-ayat-ul-kursi', 'amal-after-salah-istighfar-salam', 'dua-after-salah-tasbih'],
    contextBn:
      'আবু উমামা (রা.) থেকে বর্ণিত; নাসাঈ-এর আস-সুনানুল কুবরা ও ইবনে হিব্বানে সংকলিত।',
    prescribedTimingBn: 'প্রতিটি ফরজ নামাজের পর',
    prescribedCount: 1,
    prescribedCountNoteBn: 'প্রতি ওয়াক্ত ফরজের পর ১ বার।',
    virtuesBn:
      'নাসাঈ (৯৮৪৮): যে ব্যক্তি প্রত্যেক ফরজ সালাতের পর আয়াতুল কুরসি পাঠ করবে, মৃত্যু ব্যতীত আর কোনো কিছু তাকে জান্নাতে প্রবেশে বাধা দেবে না।',
    conditionsBn: 'ইসলামের মৌলিক ফরজ-ওয়াজিব ও তাওহীদের ওপর অবিচল থেকে নিয়মিত আমল করা।',
    scholarlyNoteBn:
      'এ হাদীসটি বুখারী-মুসলিমে নয় বরং নাসাঈ ও ইবনে হিব্বানে বর্ণিত; শাইখ আল-আলবানী (সহীহুল জামে ৬৪৬৪) ও ইবনে আবদুল হাদী এটিকে সহীহ বলেছেন, যদিও কিছু আলেম এর সনদ নিয়ে আলোচনা করেছেন।',
    evidenceIds: ['ev-nasai-kursi'],
    audioId: null,
    isQuranic: true,
    isDailyAmal: false,
  }),

  // ============================================================================
  // E. ঘুমানোর আগের আমল (Before Sleep)
  // ============================================================================
  makeDeed({
    id: 'amal-sleep-baqarah-last-two',
    slug: 'last-two-ayahs-surah-baqarah-night',
    contentType: 'quran_amal',
    titleBn: 'রাতে বাকারার শেষ ২ আয়াত',
    titleEn: 'Reciting Last Two Verses of Surah Al-Baqarah at Night',
    arabicText:
      'آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    pronunciationBn:
      'আমানার রাসূলু বিমা উনযিলা ইলাইহি মির রব্বিহি ওয়াল মু’মিনুন; কুল্লুন আমানা বিল্লাহি ওয়া মালাইকাতিহি ওয়া কুতুবিহি ওয়া রুসুলিহি লা নুফাররিকু বাইনা আহাদিম মির রুসুলিহ; ওয়া কালু সামি’না ওয়া আতা’না, গুফরানাকা রব্বানা ওয়া ইলাইকাল মাসীর।\n\nলা ইউকাল্লিফুল্লাহু নাফসান ইল্লা উসআহা; লাহা মা কাসাবাত ওয়া আলাইহা মাকতাসাবাত; রব্বানা লা তুআখিযনা ইন নাসিনা আও আখতা’না; রব্বানা ওয়া লা তাহমিল আলাইনা ইসরান কামা হামালতাহু আলাল্লাযিনা মিন কাবলিনা; রব্বানা ওয়া লা তুহাম্মিলনা মা লা তাকাতা লানা বিহি, ওয়া’ফু আন্না ওয়াগফির লানা ওয়ারহামনা; আন্তা মাওলানা ফানসুরনা আলাল কাওমিল কাফিরীন।',
    meaningBn:
      'রাসূল ঈমান এনেছেন তাঁর প্রতি তাঁর রবের পক্ষ থেকে যা নাযিল হয়েছে তার ওপর এবং মুমিনগণও। প্রত্যেকেই ঈমান এনেছে আল্লাহর প্রতি, তাঁর ফেরেশতাগণ, তাঁর কিতাবসমূহ এবং তাঁর রাসূলগণের প্রতি; (তারা বলে) “আমরা তাঁর রাসূলগণের কারো মধ্যে কোনো তারতম্য করি না।” আর তারা বলে, “আমরা শুনলাম এবং মেনে নিলাম। হে আমাদের রব, আপনার ক্ষমা প্রার্থনা করছি এবং আপনার দিকেই প্রত্যাবর্তন।”\n\nআল্লাহ কোনো ব্যক্তিকে তার সামর্থ্যের বাইরে কোনো দায়িত্ব চাপান না। সে যা ভালো উপার্জন করেছে তা তারই এবং যা মন্দ উপার্জন করেছে তার প্রতিফলও তারই ওপর। হে আমাদের রব, আমরা যদি ভুলে যাই বা ভুল করি তবে আমাদের পাকড়াও করবেন না। হে আমাদের রব, আমাদের পূর্ববর্তীদের ওপর যেমন গুরুভার অর্পণ করেছিলেন আমাদের ওপর তেমন বোঝা অর্পণ করবেন না। হে আমাদের রব, আমাদের ওপর এমন বোঝা চাপাবেন না যা বহনের শক্তি আমাদের নেই। আর আমাদের পাপ মোচন করুন, আমাদের ক্ষমা করুন এবং আমাদের প্রতি দয়া করুন। আপনিই আমাদের অভিভাবক; অতএব কাফির সম্প্রদায়ের বিরুদ্ধে আমাদের সাহায্য করুন।',
    howToBn: 'রাতের বেলা ঘুমানোর আগে অথবা রাতের যেকোনো সময় পূর্ণ মনোযোগ দিয়ে শেষ দুই আয়াত তিলাওয়াত করুন।',
    searchKeywords: ['baqarah', 'last two', 'sleep', 'night', 'ঘুমানোর আগের আমল', 'বাকারার শেষ দুই আয়াত', 'কুরআন'],
    categoryIds: ['cat-protection', 'cat-daily'],
    interestIds: ['int-protection', 'int-iman'],
    deedTags: ['before_sleep', 'quran', 'daily'],
    relatedContentIds: ['dua-three-quls-protection', 'dua-ayat-ul-kursi', 'amal-sleep-tasbih-fatima'],
    contextBn:
      'এটি সাধারণভাবে "রাতের বেলা" পড়ার আমল হিসেবে সহীহ বুখারী ৫০০৯ ও মুসলিম ৮০৭-এ বর্ণিত; ঘুমানোর আগে পড়াও এর অন্তর্ভুক্ত।',
    prescribedTimingBn: 'রাতের বেলা (ঘুমানোর পূর্বে অথবা রাতে যেকোনো সময়)',
    prescribedCount: 1,
    prescribedCountNoteBn: 'রাতে ১ বার পাঠ।',
    virtuesBn:
      'সহীহ বুখারী ৫০০৯ অনুযায়ী যে ব্যক্তি রাতে সূরা আল-বাকারার শেষ দুই আয়াত পাঠ করবে, তা তার জন্য (সুরক্ষা বা তাহাজ্জুদের সওয়াব হিসেবে—আলেমদের ব্যাখ্যা অনুযায়ী) যথেষ্ট হবে।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-quran-2-285-286', 'ev-bukhari-5009'],
    audioId: null,
    isQuranic: true,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-sleep-tasbih-fatima',
    slug: 'before-sleep-tasbih-fatimah',
    contentType: 'dhikr',
    titleBn: 'ঘুমানোর আগের তাসবিহে ফাতিমী',
    titleEn: 'Before-Sleep Tasbih of Fatimah (33, 33, 34)',
    arabicText: 'سُبْحَانَ اللَّهِ (٣٣) • الْحَمْدُ لِلَّهِ (٣٣) • اللَّهُ أَكْبَرُ (٣٤)',
    pronunciationBn: 'সুবহানাল্লাহ ৩৩ বার, আলহামদুলিল্লাহ ৩৩ বার এবং আল্লাহু আকবার ৩৪ বার।',
    meaningBn: 'আল্লাহ পবিত্র (৩৩ বার), সকল প্রশংসা আল্লাহর (৩৩ বার), এবং আল্লাহ সর্বশ্রেষ্ঠ (৩৪ বার)।',
    howToBn: 'রাতে বিছানায় শোয়ার পর ঘুমানোর পূর্বে এই ১০০ বারের জিকির আদায় করুন।',
    searchKeywords: ['tasbih fatima', 'sleep', '৩৩', '৩৪', 'ঘুমানোর আগে', 'তাসবিহ'],
    categoryIds: ['cat-daily', 'cat-worship'],
    interestIds: ['int-peace', 'int-iman'],
    deedTags: ['before_sleep', 'dhikr', 'daily'],
    relatedContentIds: ['dua-sleep-aslamtu', 'amal-sleep-baqarah-last-two'],
    contextBn:
      'আলী (রা.) ও ফাতিমা (রা.) কাজের কষ্টের জন্য খাদেম চাইলে নবী ﷺ তাঁদেরকে বিছানায় যাওয়ার সময় এ জিকির শিখিয়েছিলেন যা একজন খাদেমের চেয়েও উত্তম।',
    prescribedTimingBn: 'রাতে বিছানায় শোয়ার সময়',
    prescribedCount: 100,
    prescribedCountNoteBn: 'সুবহানাল্লাহ ৩৩, আলহামদুলিল্লাহ ৩৩ ও আল্লাহু আকবার ৩৪ (বুখারী ৬৩১৮-এ ৩৩ বারের বর্ণনাও আছে)।',
    virtuesBn:
      'সহীহ মুসলিম ২৭২৭ ও বুখারী ৬৩১৮: বিছানায় গিয়ে এ তাসবিহ পাঠ করা একজন সাহায্যকারীর চেয়েও উত্তম ও কল্যাণকর।',
    conditionsBn: null,
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-2727'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-nightmare-sunnah',
    slug: 'what-to-do-on-bad-dream',
    contentType: 'action',
    titleBn: 'দুঃস্বপ্ন দেখলে সুন্নাহ আমল',
    titleEn: 'Sunnah Action After a Disturbing Dream',
    arabicText: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ وَمِنْ شَرِّ مَا رَأَيْتُ',
    pronunciationBn: 'আউজু বিল্লাহি মিনাশ শাইতানি ওয়া মিন শাররি মা রাআইতু। (বাম দিকে ৩ বার ফুঁ সহ পড়া)',
    meaningBn: 'আমি শয়তান থেকে এবং যা দেখেছি তার অনিষ্ট থেকে আল্লাহর আশ্রয় চাই।',
    howToBn:
      '১. ঘুম ভেঙে গেলে বাম দিকে ৩ বার হালকা থুথুর মতো ফুঁ দিন।\n২. ৩ বার শয়তান ও ওই স্বপ্নের অনিষ্ট থেকে আল্লাহর আশ্রয় চান।\n৩. যে কাতে শুয়ে ছিলেন তা পরিবর্তন করে অন্য কাতে ফিরুন।\n৪. কারো কাছে সেই খারাপ স্বপ্নের কথা বলবেন না।\n৫. সম্ভব হলে উঠে দুই রাকাত নফল নামাজ আদায় করুন।',
    searchKeywords: ['nightmare', 'bad dream', 'দুঃস্বপ্ন', 'খারাপ স্বপ্ন', 'ঘুম'],
    categoryIds: ['cat-protection', 'cat-mental-peace'],
    interestIds: ['int-protection', 'int-peace'],
    deedTags: ['before_sleep', 'daily'],
    relatedContentIds: ['dua-sleep-aslamtu', 'dua-ayat-ul-kursi'],
    contextBn: 'সহীহ মুসলিম ২২৬১ অনুযায়ী অপছন্দনীয় স্বপ্ন শয়তানের পক্ষ থেকে আসে এবং এগুলো করলে তার কোনো ক্ষতি হয় না।',
    prescribedTimingBn: 'খারাপ স্বপ্ন দেখে ঘুম ভাঙলে',
    prescribedCount: 3,
    prescribedCountNoteBn: '৩ বার বাম দিকে হালকা ফুঁ ও আশ্রয় প্রার্থনা।',
    virtuesBn: 'সহীহ মুসলিম ২২৬১ অনুযায়ী সুন্নাহ পদ্ধতি অনুসরণ করলে সেই খারাপ স্বপ্ন তার কোনো ক্ষতি করতে পারবে না।',
    conditionsBn: 'স্বপ্নটি অন্য কাউকে না বলা এবং তা নিয়ে দুশ্চিন্তাগ্রস্ত না হওয়া।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-2261'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // F. কুরআন তিলাওয়াতের ফজিলত (Quran Virtues)
  // ============================================================================
  makeDeed({
    id: 'amal-quran-learn-teach-letter',
    slug: 'learning-teaching-and-reciting-quran',
    contentType: 'action',
    titleBn: 'কুরআন শিক্ষা ও তিলাওয়াত',
    titleEn: 'Learning, Teaching, and Reciting the Quran',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'বিশুদ্ধভাবে কুরআন তিলাওয়াত শেখা, অন্যকে শেখানো এবং প্রতিদিন নিয়মিত কুরআন পাঠ করা—কষ্ট করে পড়লেও দ্বিগুণ সওয়াব রয়েছে।',
    howToBn:
      '১. প্রতিদিন অন্তত কয়েক আয়াত বা এক পৃষ্ঠা তিলাওয়াতের নিয়মিত অভ্যাস গড়ে তুলুন।\n২. সহীহভাবে তিলাওয়াত ও অর্থ বুঝতে চেষ্টা করুন; উচ্চারণে কষ্ট হলেও হতাশ না হয়ে পড়ে যান।\n৩. পরিবার ও সন্তানকে কুরআন শিখতে উৎসাহিত করুন ও নিজেও অন্যকে শেখান।',
    searchKeywords: ['quran', 'tilawat', 'learn quran', 'কুরআন তিলাওয়াত', 'কুরআন শেখা', 'হরফে নেকি'],
    categoryIds: ['cat-education', 'cat-worship'],
    interestIds: ['int-knowledge', 'int-iman', 'int-akhirah'],
    deedTags: ['quran', 'daily'],
    relatedContentIds: ['amal-quran-surahs-intercession', 'amal-sadaqah-jariyah'],
    contextBn: 'সহীহ বুখারী ৫০২৭, তিরমিযী ২৯১০ ও সহীহ মুসলিম ৭৯৮-এর সমন্বিত কুরআন চর্চার ফজিলত।',
    prescribedTimingBn: 'প্রতিদিন সুবিধাজনক সময়ে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• বুখারী ৫০২৭: তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি যে কুরআন শেখে ও শেখায়।\n• তিরমিযী ২৯১০: কুরআনের প্রতিটি হরফে ১টি নেকি ও তা ১০ গুণ পর্যন্ত বৃদ্ধি পায়।\n• মুসলিম ৭৯৮: দক্ষ পাঠক সম্মানিত ফেরেশতাদের সাথে এবং আটকে আটকে কষ্ট করে পাঠকারীর জন্য দুটি সওয়াব (পাঠের ও কষ্টের)।',
    conditionsBn: 'ইখলাসের সাথে সহীহ তিলাওয়াতের চেষ্টা অব্যাহত রাখা এবং কুরআনের নির্দেশ অনুযায়ী আমল করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-5027', 'ev-tirmidhi-2910', 'ev-muslim-798'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: true,
  }),
  makeDeed({
    id: 'amal-quran-surahs-intercession',
    slug: 'virtues-of-fatiha-baqarah-ikhlas-kahf-and-intercession',
    contentType: 'action',
    titleBn: 'বিশেষ সূরা ও কুরআন তিলাওয়াত',
    titleEn: 'Virtues of Al-Fatiha, Al-Baqarah, Al-Ikhlas, Al-Kahf & Quranic Intercession',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'ঘরে সূরা আল-বাকারা তিলাওয়াত, সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-কাহফের প্রথম ১০ আয়াত মুখস্থ রাখা ও নিয়মিত কুরআন পাঠ কিয়ামতের দিন সুপারিশকারী হবে।',
    howToBn:
      '১. ঘরকে জিকির-তিলাওয়াতে জীবন্ত রাখুন—নিয়মিত সূরা আল-বাকারা ও সূরা আলে-ইমরান তিলাওয়াত করুন।\n২. সূরা আল-কাহফের প্রথম ১০ আয়াত মুখস্থ করুন।\n৩. সালাতে ও বিভিন্ন সময়ে সূরা আল-ফাতিহা ও সূরা আল-ইখলাস মনোযোগ দিয়ে পাঠ করুন।',
    searchKeywords: ['surah ikhlas', 'surah baqarah', 'fatiha', 'সূরা ফাতিহা', 'সূরা বাকারা', 'সূরা ইখলাস', 'কুরআনের সুপারিশ'],
    categoryIds: ['cat-protection', 'cat-akhirah'],
    interestIds: ['int-protection', 'int-iman', 'int-akhirah'],
    deedTags: ['quran', 'daily'],
    relatedContentIds: ['amal-quran-learn-teach-letter', 'amal-jumuah-kahf', 'dua-three-quls-protection'],
    contextBn:
      'সহীহ মুসলিম ৭৮০, ৮০৪, ৮০৯ এবং বুখারী ৪৪৭৪ ও ৫০১৩ থেকে সংকলিত।',
    prescribedTimingBn: 'প্রতিদিন ও নিয়মিত ঘরে তিলাওয়াত',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• মুসলিম ৮০৪: কুরআন কিয়ামতের দিন তার পাঠকারীদের জন্য সুপারিশকারী হয়ে আসবে, বিশেষত সূরা আল-বাকারা ও আলে ইমরান।\n• মুসলিম ৭৮০: যে ঘরে সূরা আল-বাকারা পাঠ করা হয় সেখান থেকে শয়তান পালিয়ে যায়।\n• মুসলিম ৮০৯: সূরা কাহফের প্রথম ১০ আয়াত মুখস্থ করলে দাজ্জালের ফিতনা থেকে সুরক্ষা।\n• বুখারী ৪৪৭৪ ও ৫০১৩: সূরা ফাতিহা কুরআনের সর্বশ্রেষ্ঠ সূরা ও সূরা ইখলাস এক-তৃতীয়াংশ কুরআনের সমতুল্য।',
    conditionsBn:
      'সূরা আল-ইখলাস এক-তৃতীয়াংশ কুরআনের সমতুল্য হওয়ার অর্থ এই নয় যে শুধু এটি পড়লে পূর্ণ কুরআন খতম বা তিলাওয়াতের অন্যান্য উপকারিতা ও ফরজ দায়িত্ব আদায় হয়ে যাবে।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-804', 'ev-muslim-780', 'ev-muslim-809', 'ev-bukhari-4474', 'ev-bukhari-5013'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // H. মানুষের উপকার ও উত্তম আচরণ (Social Responsibility & Character)
  // ============================================================================
  makeDeed({
    id: 'amal-parents-silatur-rahim',
    slug: 'honoring-parents-family-ties-spending',
    contentType: 'social_deed',
    titleBn: 'মা-বাবা ও আত্মীয়তার হক',
    titleEn: 'Good Treatment to Parents, Keeping Kinship Ties & Providing for Family',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'মা-বাবার খেদমত ও সম্মান বজায় রাখা, আত্মীয়-স্বজনের সাথে যোগাযোগ ও খোঁজখবর রাখা এবং সওয়াবের নিয়তে নিজের পরিবারের ভরণপোষণ বহন করা।',
    howToBn:
      '১. প্রতিদিন মা-বাবার খোঁজ নিন, কোমল ভাষায় কথা বলুন এবং তাঁদের প্রয়োজন পূরণে অগ্রণী থাকুন।\n২. অভিমান বা দূরত্ব থাকলেও আত্মীয়-স্বজনের সাথে সালাম, কল বা সাক্ষাতের মাধ্যমে সম্পর্ক রক্ষা করুন।\n৩. পরিবারের জন্য বাজার-খরচ বা ব্যয় করার সময় "আল্লাহর হুকুম পালন ও সওয়াব"-এর নিয়ত রাখুন।',
    searchKeywords: ['parents', 'family', 'silatur rahim', 'মা-বাবা', 'বাবা মা', 'আত্মীয়তা', 'পরিবার', 'সদকা'],
    categoryIds: ['cat-family', 'cat-rizq-career'],
    interestIds: ['int-family', 'int-rizq'],
    deedTags: ['charity_social', 'daily'],
    relatedContentIds: ['dua-parents-mercy', 'amal-sadaqah-jariyah'],
    contextBn: 'ইসলামে কেবল জিকির নয়, বাবা-মা ও পরিবারের অধিকার আদায়ও উচ্চ মর্যাদার ইবাদত।',
    prescribedTimingBn: 'সর্বদা ও দৈনন্দিন জীবনে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• বুখারী ৫৯৭১: উত্তম আচরণের সর্বোচ্চ হকদার মা (৩ বার উল্লেখ), এরপর বাবা।\n• বুখারী ৫৯৮৬: রিজিকের প্রশস্ততা ও হায়াতে বরকত লাভ করতে চাইলে আত্মীয়তার সম্পর্ক রক্ষা করা উচিত।\n• বুখারী ৫৫: সওয়াবের নিয়তে পরিবারের জন্য খরচ করাও সদকা হিসেবে গণ্য হয়।',
    conditionsBn: 'হালাল আয় থেকে ব্যয় ও আল্লাহর সন্তুষ্টির নিয়ত।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-5971', 'ev-bukhari-5986', 'ev-bukhari-55'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-orphan-widow-needy',
    slug: 'helping-orphans-widows-sick-and-thirsty',
    contentType: 'social_deed',
    titleBn: 'এতিম ও অসহায় মানুষের সেবা',
    titleEn: 'Caring for Orphans, Widows, the Sick & Providing Food/Water',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'এতিম শিশুর দায়িত্ব নেওয়া, বিধবা ও অসহায় মানুষের পাশে দাঁড়ানো, অসুস্থ মানুষকে দেখতে যাওয়া এবং ক্ষুধার্তকে খাবার ও তৃষ্ণার্ত মানুষ বা প্রাণীকে পানি পান করানো।',
    howToBn:
      '১. কোনো এতিম বা বিধবা পরিবারের ভরণপোষণ, শিক্ষা বা চিকিৎসায় নিয়মিত সহযোগিতা করুন।\n২. অসুস্থ আত্মীয়, প্রতিবেশী বা সহকর্মীকে দেখতে যান এবং দোয়া করুন।\n৩. অসহায় মানুষকে খাবার এবং তৃষ্ণার্ত মানুষ বা প্রাণীকে পানি পান করানোর ব্যবস্থা করুন।',
    searchKeywords: ['orphan', 'widow', 'sick', 'water', 'food', 'এতিম', 'বিধবা', 'অসুস্থ', 'পানি', 'খাবার', 'সদকা'],
    categoryIds: ['cat-family', 'cat-healing', 'cat-akhirah'],
    interestIds: ['int-akhirah', 'int-family'],
    deedTags: ['charity_social'],
    relatedContentIds: ['dua-visit-sick-abu-dawud', 'amal-social-relieve-forgive-character'],
    contextBn: 'সামাজিক দায়িত্ববোধ ও মানবিক সেবা ইসলামে ইবাদতের অন্তর্ভুক্ত।',
    prescribedTimingBn: 'সামর্থ্য ও সুযোগ অনুযায়ী সবসময়',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• বুখারী ৬০০৫: এতিমের তত্ত্বাবধায়ক ও নবী ﷺ জান্নাতে পাশাপাশি দুটি আঙুলের মতো নিকটবর্তী থাকবেন।\n• বুখারী ৬০০৭: বিধবা ও মিসকিনের জন্য প্রচেষ্টাকারী আল্লাহর পথে মুজাহিদ বা বিরামহীন রোজাদার-নামাজির সমতুল্য।\n• মুসলিম ২৫৬৮: অসুস্থকে দেখতে গেলে ফিরে আসা পর্যন্ত জান্নাতের ফলবাগানে থাকার সওয়াব।\n• বুখারী ২৪৬৬: প্রতিটি প্রাণীর প্রতি সদয় হয়ে পানি পান করালেও গুনাহ মাফ ও সওয়াব রয়েছে।',
    conditionsBn: 'সম্মান বজায় রেখে, খোঁটা না দিয়ে নিঃস্বার্থভাবে সাহায্য করা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-bukhari-6005', 'ev-bukhari-6007', 'ev-muslim-2568', 'ev-bukhari-2466'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
  makeDeed({
    id: 'amal-social-relieve-forgive-character',
    slug: 'relieving-hardship-secret-charity-forgive-smile-path',
    contentType: 'social_deed',
    titleBn: 'গোপন দান, হাসিমুখ ও পরোপকার',
    titleEn: 'Relieving Hardship, Secret Charity, Forgiveness, Good Word & Removing Harm',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'মানুষের কষ্ট ও ঋণের চাপ লাঘব করা, মুসলিমের দোষ গোপন রাখা, অন্যকে ক্ষমা করা, গোপনে দান করা, ভালো কথা ও হাসিমুখে সাক্ষাৎ করা, রাস্তা থেকে ক্ষতিকর বস্তু সরানো এবং ভালো কাজের পথ দেখানো।',
    howToBn:
      '১. ঋণগ্রস্ত বা বিপদগ্রস্ত কারো পাশে দাঁড়ান অথবা পাওনা আদায়ে সময় দিয়ে সহজ করুন।\n২. কারো দোষ প্রকাশ না করে গোপনে সংশোধন বা গোপন রাখুন; অন্যায় করলে সাধ্যমতো ক্ষমা করুন।\n৩. ডান হাত যা দেয় বাম হাত যেন না জানে—এভাবে গোপনে দান করুন।\n৪. প্রতিদিন ভালো কথা, সালাম, হাসিমুখ ও রাস্তার কাঁটা/আবর্জনা সরানোর মতো ছোট আমল করুন এবং অন্যকে নেক কাজের দিকনির্দেশনা দিন।',
    searchKeywords: [
      'charity',
      'forgive',
      'smile',
      'secret charity',
      'সদকা',
      'গোপন দান',
      'ক্ষমা',
      'হাসিমুখ',
      'ঋণ',
      'বিপদ দূর',
      'দোষ গোপন',
    ],
    categoryIds: ['cat-mental-peace', 'cat-forgiveness', 'cat-akhirah'],
    interestIds: ['int-peace', 'int-forgiveness', 'int-akhirah'],
    deedTags: ['charity_social', 'daily'],
    relatedContentIds: ['amal-orphan-widow-needy', 'amal-sadaqah-jariyah'],
    contextBn:
      'মানবিক আচরণ ও উত্তম চরিত্র সম্পর্কিত সহীহ মুসলিম ২৬৯৯, ২৫৮৮, ১০০৯, ১৮৯৩, বুখারী ১৪২৩ এবং তিরমিযী ১৯৫৬-এর সারসংক্ষেপ।',
    prescribedTimingBn: 'প্রতিদিনের সামাজিক জীবনে',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• মুসলিম ২৬৯৯: ভাইয়ের দুনিয়ার কষ্ট দূর করলে আল্লাহ কিয়ামতের কষ্ট দূর করবেন; দোষ গোপন রাখলে আল্লাহ দুনিয়া ও আখিরাতে তার দোষ গোপন রাখবেন।\n• মুসলিম ২৫৮৮: সদকায় সম্পদ কমে না ও ক্ষমা করলে আল্লাহ সম্মান বাড়ান।\n• বুখারী ১৪২৩: গোপনে দানকারী কিয়ামতে আরশের ছায়া পাবে।\n• মুসলিম ১০০৯ ও তিরমিযী ১৯৫৬: ভালো কথা, হাসিমুখ ও পথের কষ্টদায়ক বস্তু সরানো প্রতিদিনকার সদকা।\n• মুসলিম ১৮৯৩: ভালো কাজের পথ প্রদর্শনকারী আমলকারীর সমান সওয়াব পায়।',
    conditionsBn: 'অর্থ বা ক্ষমতার দম্ভ না করে বিনয় ও আল্লাহর সন্তুষ্টির নিয়তে করা।',
    scholarlyNoteBn: null,
    evidenceIds: [
      'ev-muslim-2699',
      'ev-muslim-2588',
      'ev-bukhari-1423',
      'ev-muslim-1009',
      'ev-tirmidhi-1956',
      'ev-muslim-1893',
    ],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // I. বিশেষ সময়ে ফজিলতপূর্ণ আমল (Special Virtuous Times)
  // ============================================================================
  makeDeed({
    id: 'amal-tahajjud-last-third',
    slug: 'last-third-night-tahajjud-special-times',
    contentType: 'action',
    titleBn: 'তাহাজ্জুদ ও দোয়ার বিশেষ সময়',
    titleEn: 'Last Third of Night, Tahajjud & Verified Special Worship Times',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'রাতের শেষ তৃতীয়াংশে ঘুম থেকে জেগে তাহাজ্জুদ ও দোয়া করা, আজান ও ইকামতের মাঝে দোয়া করা এবং রমজান, লাইলাতুল কদর ও জিলহজের প্রথম দশকের মতো মর্যাদাপূর্ণ সময়ে নেক আমল বাড়ানো।',
    howToBn:
      '১. এশার পর তাড়াতাড়ি ঘুমানোর চেষ্টা করুন; ফজরের আগে রাতের শেষ তৃতীয়াংশে উঠে অজু করে ২ রাকাত করে তাহাজ্জুদ পড়ুন ও মন খুলে দোয়া-ইস্তিগফার করুন।\n২. ফরজ নামাজের আগে আজান ও ইকামতের মধ্যবর্তী সময়ে দোয়া করুন।\n৩. রমজানের রাত, শেষ দশকের বেজোড় রাত (লাইলাতুল কদরের সন্ধানে) এবং ১–১০ জিলহজে সাধ্যমতো নামাজ, জিকির, তিলাওয়াত ও সদকা বৃদ্ধি করুন।',
    searchKeywords: ['tahajjud', 'last third', 'laylatul qadr', 'dhul hijjah', 'তাহাজ্জুদ', 'শেষ রাত', 'আজান ও ইকামত', 'জিলহজ'],
    categoryIds: ['cat-worship', 'cat-akhirah'],
    interestIds: ['int-iman', 'int-peace', 'int-akhirah'],
    deedTags: ['special_time', 'salah'],
    relatedContentIds: ['amal-adhan-reply-dua', 'amal-sujud-dua-frequent', 'amal-jumuah-dua-hour'],
    contextBn:
      'সহীহ বুখারী ১১৪৫, ১১৪২, ৯৬৯, ১৯০১, ২০০৯ ও সুনান আবী দাউদ ৫২১ অনুযায়ী প্রমাণিত বিশেষ সময়সমূহ।',
    prescribedTimingBn: 'রাতের শেষ তৃতীয়াংশ, আজান-ইকামতের মাঝামাঝি, রমজান ও ১–১০ জিলহজ',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      '• বুখারী ১১৪৫: রাতের শেষ তৃতীয়াংশে আল্লাহ তাআলা বান্দার দোয়া ও ক্ষমা প্রার্থনায় সাড়া দেন।\n• আবু দাউদ ৫২১: আজান ও ইকামতের মাঝে দোয়া ফিরিয়ে দেওয়া হয় না।\n• বুখারী ২০০৯ ও ১৯০১: ঈমান ও সওয়াবের আশায় রমজানে ও লাইলাতুল কদরে কিয়ামে পূর্বের (সগীরা) গুনাহ ক্ষমা হয়।\n• বুখারী ৯৬৯: জিলহজের প্রথম দশ দিনের নেক আমল আল্লাহর নিকট সর্বাধিক প্রিয়।',
    conditionsBn: 'ফরজ নামাজ (বিশেষত ফজরের ফরজ) সময়মতো আদায় ঠিক রেখে নফল তাহাজ্জুদ পড়া।',
    scholarlyNoteBn: null,
    evidenceIds: [
      'ev-bukhari-1145',
      'ev-bukhari-1142',
      'ev-abudawud-521',
      'ev-bukhari-2009',
      'ev-bukhari-1901',
      'ev-bukhari-969',
    ],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),

  // ============================================================================
  // J. মৃত্যুর পরও সওয়াবের আমল (Ongoing Deeds After Death)
  // ============================================================================
  makeDeed({
    id: 'amal-sadaqah-jariyah',
    slug: 'ongoing-deeds-after-death-sadaqah-jariyah',
    contentType: 'social_deed',
    titleBn: 'সদকায়ে জারিয়ার ৩টি আমল',
    titleEn: 'Three Deeds That Continue After Death (Sadaqah Jariyah)',
    arabicText: '',
    pronunciationBn: '',
    meaningBn:
      'মানুষের মৃত্যুর পর সাধারণ আমলের দরজা বন্ধ হয়ে গেলেও তিনটি আমলের সওয়াব চলমান থাকে: সদকায়ে জারিয়া, উপকারী জ্ঞান এবং নেক সন্তানের দোয়া।',
    howToBn:
      '১. সদকায়ে জারিয়া: মসজিদ, নলকূপ বা পানির ব্যবস্থা, গাছ লাগানো, হাসপাতাল বা শিক্ষা প্রতিষ্ঠানে স্থায়ী কল্যাণমূলক কাজে অংশ নিন।\n২. উপকারী জ্ঞান: কুরআন, সহীহ দ্বীন বা মানুষের কল্যাণকর হালাল জ্ঞান শিখুন, শেখান বা বই/সঠিক তথ্য ছড়িয়ে দিন।\n৩. সন্তানকে দ্বীনি ও উত্তম চরিত্রে গড়ে তুলুন, যাতে সে জীবিত ও মৃত্যুর পর মা-বাবার জন্য দোয়া করে।',
    searchKeywords: [
      'sadaqah jariyah',
      'after death',
      'সদকায়ে জারিয়া',
      'মৃত্যুর পর সওয়াব',
      'উপকারী জ্ঞান',
      'নেক সন্তান',
    ],
    categoryIds: ['cat-akhirah', 'cat-family', 'cat-education'],
    interestIds: ['int-akhirah', 'int-knowledge', 'int-family'],
    deedTags: ['ongoing_sadaqah', 'charity_social'],
    relatedContentIds: ['amal-build-mosque', 'amal-quran-learn-teach-letter', 'dua-parents-mercy'],
    contextBn:
      'সহীহ মুসলিম ১৬৩১-এ আবু হুরায়রা (রা.) থেকে বর্ণিত অত্যন্ত প্রসিদ্ধ হাদীস। কেবল হাদীসে বর্ণিত মূল অর্থই এখানে উল্লেখ করা হয়েছে।',
    prescribedTimingBn: 'জীবদ্দশায় যেকোনো সময় পরিকল্পনা করে করা',
    prescribedCount: null,
    prescribedCountNoteBn: null,
    virtuesBn:
      'সহীহ মুসলিম ১৬৩১ অনুযায়ী মানুষ মারা গেলে তার আমল বন্ধ হয়ে যায়, তবে তিনটি জিনিসের সওয়াব অব্যাহত থাকে: ১) সদকায়ে জারিয়া (চলমান দান), ২) এমন জ্ঞান যা দ্বারা মানুষ উপকৃত হয়, এবং ৩) নেক সন্তান যে তার জন্য দোয়া করে।',
    conditionsBn: 'ইখলাস ও হালাল উপার্জন থেকে কল্যাণমূলক কাজ করা এবং দ্বীন সম্পর্কে যাচাইহীন বা ভুল তথ্য ছড়ানো থেকে বিরত থাকা।',
    scholarlyNoteBn: null,
    evidenceIds: ['ev-muslim-1631'],
    audioId: null,
    isQuranic: false,
    isDailyAmal: false,
  }),
];

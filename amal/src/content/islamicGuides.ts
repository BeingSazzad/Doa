export interface SalahGuideItem {
  id: string;
  salahNameBn: string;
  summaryBn: string;
  detailBn: string;
  evidenceNoteBn: string;
  linkedDuaIds: string[];
}

export interface HijriMonthGuideItem {
  monthNumber: number;
  monthNameBn: string;
  summaryBn: string;
  guidanceBn: string;
  scholarlyNoteBn: string;
  linkedFastingRuleId?: string | null;
  linkedDuaIds?: string[];
}

export const SALAH_GUIDES: SalahGuideItem[] = [
  {
    id: 'salah-fajr',
    salahNameBn: 'ফজর',
    summaryBn: 'সালামের পর আয়াতুল কুরসি, তিন কুল ও রিজিক-ইলমের দোয়া',
    detailBn:
      'ফজরের সালামের পর ১ বার আয়াতুল কুরসি পড়লে পরবর্তী নামাজ পর্যন্ত আল্লাহর হেফাজতে থাকেন এবং মৃত্যু হলে জান্নাতে প্রবেশে কেবল মৃত্যুই বাধা থাকে (নাসাঈ কুবরা ৯৮৪৮)। এরপর সূরা ইখলাস, ফালাক ও নাস (১ বার করে) এবং “আল্লাহুম্মা ইন্নি আসআলুকা ইলমান নাফিআ...” দোয়া পড়লে পবিত্র রিজিক ও কবুল আমলের দোয়া হয় (ইবনে মাজাহ ৯২৫)।',
    evidenceNoteBn: 'নাসাঈ কুবরা ৯৮৪৮ • আবু দাউদ ১৫২৩ • ইবনে মাজাহ ৯২৫',
    linkedDuaIds: [
      'amal-after-salah-ayat-kursi',
      'dua-three-quls-protection',
      'dua-morning-rizq-ilm',
      'dua-sayyidul-istighfar',
    ],
  },
  {
    id: 'salah-dhuhr',
    salahNameBn: 'যোহর',
    summaryBn: 'সালামের পর তাসবিহে ফাতিমী, আয়াতুল কুরসি ও শোকরের দোয়া',
    detailBn:
      'যোহরের ফরজ শেষ করে সালামের পর ৩ বার আস্তাগফিরুল্লাহ ও আল্লাহুম্মা আনতাস সালাম, ৩৩ বার সুবহানাল্লাহ, ৩৩ বার আলহামদুলিল্লাহ ও ৩৪ বার আল্লাহু আকবার পড়লে সাগরের ফেনাসম গুনাহ মাফ হয়ে যায় (সহীহ মুসলিম ৫৯৭)। সাথে ১ বার আয়াতুল কুরসি, “আল্লাহুম্মা আইন্নি আলা যিকরিকা...” (আবু দাউদ ১৫২২) এবং নবী ﷺ-এর প্রতি দরূদ পাঠ করা সওয়াবের আমল।',
    evidenceNoteBn: 'সহীহ মুসলিম ৫৯১, ৫৯৭ • আবু দাউদ ১৫২২',
    linkedDuaIds: [
      'amal-after-salah-istighfar-salam',
      'dua-after-salah-tasbih',
      'amal-after-salah-ayat-kursi',
      'dua-after-salah-aini',
    ],
  },
  {
    id: 'salah-asr',
    salahNameBn: 'আসর',
    summaryBn: 'তাসবিহ, সন্ধ্যার জিকির ও সায়্যিদুল ইস্তিগফার',
    detailBn:
      'আসরের সালাম-পরবর্তী তাসবিহ ও আয়াতুল কুরসির পাশাপাশি সূর্যাস্তের আগে সন্ধ্যার বিশেষ ফজিলতপূর্ণ আমল করা যায়: “সুবহানাল্লাহি ওয়া বিহামদিহি” ১০০ বার (গুনাহ ক্ষমা — মুসলিম ২৬৯২), সায়্যিদুল ইস্তিগফার (সন্ধ্যায় পড়ে রাতে মারা গেলে জান্নাতের সুসংবাদ — বুখারী ৬৩০৬) এবং দরূদ ও শোকরিয়ার দোয়া।',
    evidenceNoteBn: 'সহীহ বুখারী ৬৩০৬ • সহীহ মুসলিম ২৬৯২ • আবু দাউদ ৫০৭৩',
    linkedDuaIds: [
      'dua-sayyidul-istighfar',
      'dua-subhanallahi-bihamdihi',
      'dua-protection-morning-evening',
      'dua-gratitude-blessings',
    ],
  },
  {
    id: 'salah-maghrib',
    salahNameBn: 'মাগরিব',
    summaryBn: 'সন্ধ্যার সুরক্ষা তিলাওয়াত, তিন কুল ও আয়াতুল কুরসি',
    detailBn:
      'মাগরিবের সালামের পর আয়াতুল কুরসি, তাসবিহ এবং সূরা ইখলাস, ফালাক ও নাস পড়া (রাতের অনিষ্ট ও বদনজর থেকে সুরক্ষা — আবু দাউদ ১৫২৩)। পাশাপাশি সন্ধ্যাকালীন “আউযু বিকালিমাতিল্লাহিত তাম্মাতি মিন শাররি মা খালাক” ও দরূদ পাঠ করলে রাতের নিরাপত্তা ও সওয়াব লাভ হয়।',
    evidenceNoteBn: 'সুনান আবু দাউদ ১৫২৩, ৫০৮২ • সহীহ মুসলিম ২৭০৮',
    linkedDuaIds: [
      'dua-three-quls-protection',
      'amal-after-salah-ayat-kursi',
      'dua-evening-kalimat',
      'dua-poverty-kufr-protection',
    ],
  },
  {
    id: 'salah-isha',
    salahNameBn: 'ইশা',
    summaryBn: 'রাতের সুরক্ষায় বাকারার শেষ ২ আয়াত ও শোয়ার আগে তাসবিহ',
    detailBn:
      'ইশার সালাম-পরবর্তী আয়াতুল কুরসি ও তাসবিহ শেষে ঘুমানোর আগে সূরা বাকারার শেষ দুই আয়াত পড়লে সারা রাতের সুরক্ষা ও ইবাদতের জন্য যথেষ্ট হয় (সহীহ বুখারী ৫০০৯)। সাথে তাসবিহে ফাতিমী (৩৩-৩৩-৩৪ বার) ও দরূদে ইব্রাহিম পড়া বিশেষ সওয়াবের আমল।',
    evidenceNoteBn: 'সহীহ বুখারী ৫০০৯, ৬৩১৮ • সহীহ মুসলিম ২৭২৭',
    linkedDuaIds: [
      'amal-sleep-baqarah-last-two',
      'amal-sleep-tasbih-fatima',
      'dua-ayat-ul-kursi',
      'dua-before-sleep',
    ],
  },
  {
    id: 'salah-before-salam',
    salahNameBn: 'সিজদা ও শেষ বৈঠক',
    summaryBn: 'দরূদ পাঠ ও সালামের আগে ৪ ফিতনা থেকে আশ্রয়ের বিশেষ দোয়া',
    detailBn:
      'সিজদায় বান্দা আল্লাহর সবচেয়ে নিকটবর্তী থাকে (সহীহ মুসলিম ৪৮২)—তাই এখানে বেশি বেশি দোয়া করা উচিত। আর শেষ তাশাহহুদে দরূদে ইব্রাহিমের পর সালাম ফেরানোর আগে জাহান্নাম, কবর, জীবন-মৃত্যু ও দাজ্জালের ফিতনা থেকে আশ্রয়ের দোয়া ও “আল্লাহুম্মা ইন্নি আসআলুকাল জান্নাহ...” পড়া সুন্নাহ।',
    evidenceNoteBn: 'সহীহ মুসলিম ৪৮২, ৫৮৮ • সুনান আবু দাউদ ৭৯২',
    linkedDuaIds: [
      'dua-durood-ibrahim',
      'dua-four-things-protection',
      'dua-jannah-jahannam',
      'amal-sujud-dua-frequent',
    ],
  },
  {
    id: 'salah-tahajjud',
    salahNameBn: 'তাহাজ্জুদ',
    summaryBn: 'শেষ রাতে দোয়া কবুলের নিশ্চিত সময় ও নবী ﷺ-এর মুনাজাত',
    detailBn:
      'রাতের শেষ তৃতীয়াংশে আল্লাহ তাআলা প্রথম আসমানে অবতরণ করে আহ্বানকারীর দোয়া কবুল ও ক্ষমাপ্রার্থনা মঞ্জুর করেন (সহীহ বুখারী ১১৪৫)। এ সময় নবী ﷺ-এর বর্ণিত তাহাজ্জুদের দোয়া, সায়্যিদুল ইস্তিগফার ও একান্ত চাওয়াগুলো নিবেদন করলে বিশেষ সওয়াব ও কবুলিয়াত আশা করা যায়।',
    evidenceNoteBn: 'সহীহ বুখারী ১১২০, ১১৪৫',
    linkedDuaIds: [
      'dua-tahajjud-opening',
      'amal-tahajjud-last-third',
      'dua-laylatul-qadr',
      'dua-rabbana-atina',
    ],
  },
  {
    id: 'salah-duha',
    salahNameBn: 'চাশত (দুহা)',
    summaryBn: 'শরীরের ৩৬০ গ্রন্থির সদকা আদায়ের আমল',
    detailBn:
      'প্রতিদিন শরীরের ৩৬০টি জোড়ার পক্ষ থেকে সদকা আদায় ওয়াজিব হিসেবে গণ্য, আর মাত্র দুই রাকাত চাশতের (দুহা) নামাজ পুরো ৩৬০টি সদকার সমপরিমাণ সওয়াবের জন্য যথেষ্ট হয় (সহীহ মুসলিম ৭২০)।',
    evidenceNoteBn: 'সহীহ মুসলিম ৭২০',
    linkedDuaIds: ['amal-duha-prayer', 'dua-gratitude-blessings'],
  },
  {
    id: 'salah-witr',
    salahNameBn: 'বিতর',
    summaryBn: 'দোয়া কুনূত ও সালামের পর বিশেষ তাসবিহ',
    detailBn:
      'বিতর নামাজের শেষ রাকাতে হাসান (রা.)-কে শেখানো দোয়া কুনূত পাঠ এবং সালামের পর “সুবহানাল মালিকিল কুদ্দুস” ৩ বার (তৃতীয়বার দীর্ঘ স্বরে) পড়া সুন্নাহ।',
    evidenceNoteBn: 'সুনান আবু দাউদ ১৪২৫ • সুনান নাসাঈ ১৬৯৯',
    linkedDuaIds: ['dua-witr-qunoot', 'dua-after-salah-aini'],
  },
  {
    id: 'salah-istikhara',
    salahNameBn: 'ইস্তিখারা',
    summaryBn: 'সিদ্ধান্তে আল্লাহর পরামর্শ ও কল্যাণ প্রার্থনার বিশেষ দোয়া',
    detailBn:
      'বিয়ে, চাকরি, ব্যবসা বা যেকোনো বৈধ গুরুত্বপূর্ণ সিদ্ধান্তের আগে জাবের (রা.) বর্ণিত ইস্তিখারা দোয়া পড়লে আল্লাহ তাআলা কল্যাণকর পথ সহজ করে দেন।',
    evidenceNoteBn: 'সহীহ আল-বুখারী ১১৬২, ৬৩৮২',
    linkedDuaIds: ['dua-istikhara', 'dua-hasbunallah'],
  },
  {
    id: 'salah-jumuah',
    salahNameBn: 'জুমা',
    summaryBn: 'দরূদ পাঠ, সূরা কাহফ ও আসর-মাগরিব দোয়া কবুলের সময়',
    detailBn:
      'জুমার দিনে নবী ﷺ-এর প্রতি বেশি বেশি দরূদ পাঠ (দরূদে ইব্রাহিম), সূরা কাহফ তিলাওয়াত (দুই জুমার মধ্যবর্তী নূর), এবং আসরের পর সূর্যাস্তের আগ পর্যন্ত দোয়ায় মশগুল থাকলে বিশেষ সওয়াব ও দোয়া কবুলের আশা রয়েছে।',
    evidenceNoteBn: 'সহীহ বুখারী ৯৩৫ • সুনান আবু দাউদ ১০৪৭ • মুস্তাদরাকে হাকিম ৩৩৯২',
    linkedDuaIds: [
      'dua-durood-ibrahim',
      'amal-durud-salawat',
      'amal-jumuah-kahf',
      'amal-jumuah-dua-hour',
    ],
  },
  {
    id: 'salah-tawbah',
    salahNameBn: 'তওবার নামাজ',
    summaryBn: 'গুনাহ হয়ে গেলে ওযু করে নামাজ ও ইস্তিগফারে পূর্ণ ক্ষমা',
    detailBn:
      'কোনো গুনাহ হয়ে গেলে উত্তমভাবে ওযু করে দুই রাকাত নফল নামাজ পড়ে একনিষ্ঠ ক্ষমা প্রার্থনা করলে (যেমন সায়্যিদুল ইস্তিগফার বা আদম আ.-এর দোয়া) আল্লাহ তাআলা ক্ষমা করে দেন।',
    evidenceNoteBn: 'সুনান আবু দাউদ ১৫২১ • জামে তিরমিযী ৪০৬',
    linkedDuaIds: ['dua-sayyidul-istighfar', 'dua-adam-repentance', 'dua-laylatul-qadr'],
  },
];

export const HIJRI_MONTH_GUIDES: HijriMonthGuideItem[] = [
  {
    monthNumber: 1,
    monthNameBn: 'মুহাররম',
    summaryBn: 'হিজরি বর্ষের প্রথম মাস, আশুরা (১০ মুহাররম) ও নফল রোজা',
    guidanceBn: 'রমজানের পর সবচেয়ে উত্তম নফল রোজা হলো মুহাররম মাসের রোজা (সহীহ মুসলিম ১১৬৩)। ৯ ও ১০ মুহাররম মিলিয়ে আশুরার রোজা রাখা সুন্নাহ।',
    scholarlyNoteBn: 'চারটি সম্মানিত (হারাম) মাসের একটি। এ মাসে প্রচলিত শোক বা আনুষ্ঠানিকতার কোনো দলিল নেই।',
    linkedFastingRuleId: 'fast-ashura',
  },
  {
    monthNumber: 2,
    monthNameBn: 'সফর',
    summaryBn: 'সাধারণ প্রমাণিত আমল ও কুসংস্কার বর্জন',
    guidanceBn: 'সফর মাসে বিশেষ কোনো নফল নামাজ বা দোয়া নির্ধারিত নেই; সারা বছরের মতো ফরজ ইবাদত, পাঁচ ওয়াক্ত নামাজ ও সকাল-সন্ধ্যার দোয়া নিয়মিত পালন করবেন।',
    scholarlyNoteBn: '“সফর অশুভ মাস” বা “আখেরি চাহার শোম্বা” কেন্দ্রিক বিশেষ ইবাদতের কোনো সহীহ ভিত্তি নেই (সহীহ বুখারী ৫৭০৭ অনুযায়ী অশুভ লক্ষণ বলে কিছু নেই)।',
    linkedDuaIds: ['dua-rabbana-atina', 'dua-after-salah-tasbih'],
  },
  {
    monthNumber: 3,
    monthNameBn: 'রবিউল আউয়াল',
    summaryBn: 'নবী ﷺ-এর সুন্নাহ অনুসরণ, সিরাত পাঠ ও দরূদ',
    guidanceBn: 'জন্ম বা ওফাতের মাস উপলক্ষে নির্দিষ্ট কোনো বাধ্যতামূলক রোজা বা বিশেষ ওজিফা শরীয়তে নেই; সারা বছর রাসূলুল্লাহ ﷺ-এর সুন্নাহ অনুসরণ ও দরূদ পাঠই তাঁর প্রকৃত ভালোবাসার প্রকাশ।',
    scholarlyNoteBn: 'নবী ﷺ নিজেই প্রতি সোমবার নফল রোজা রাখতেন (সহীহ মুসলিম ১১৬২)।',
    linkedDuaIds: ['dua-durood-ibrahim', 'amal-durud-salawat'],
  },
  {
    monthNumber: 4,
    monthNameBn: 'রবিউস সানি',
    summaryBn: 'সাধারণ প্রমাণিত দৈনিক আমল',
    guidanceBn: 'এ মাসের জন্য আলাদা কোনো নির্দিষ্ট ওজিফা বা ইবাদত হাদীসে বর্ণিত হয়নি। ফরজ নামাজ, তিলাওয়াত, সোম-বৃহস্পতি ও আইয়ামে বীজের (১৩–১৫ তারিখ) রোজা সাধারণ সুন্নাহ অনুযায়ী চলবে।',
    scholarlyNoteBn: 'নির্ভরযোগ্য দলিল না থাকলে নিজ থেকে মাসের সাথে নির্দিষ্ট ইবাদত জুড়ে দেওয়া অনুচিত।',
    linkedFastingRuleId: 'fast-ayyam-al-bid',
  },
  {
    monthNumber: 5,
    monthNameBn: 'জমাদিউল আউয়াল',
    summaryBn: 'সাধারণ প্রমাণিত দৈনিক আমল',
    guidanceBn: 'এ মাসেও বিশেষ কোনো মাসভিত্তিক ওজিফা নেই। দৈনিক ইস্তিগফার, তাসবিহ ও নিয়মিত সুন্নাহ আমল বজায় রাখাই উত্তম আমল।',
    scholarlyNoteBn: 'প্রচলিত যেকোনো মাসভিত্তিক বানানো রসম থেকে বিরত থাকুন।',
    linkedDuaIds: ['dua-sayyidul-istighfar', 'amal-dhikr-heavy-scale'],
  },
  {
    monthNumber: 6,
    monthNameBn: 'জমাদিউস সানি',
    summaryBn: 'সাধারণ প্রমাণিত দৈনিক আমল',
    guidanceBn: 'সাধারণ নফল ইবাদত, পিতা-মাতার সেবা, হালাল রিজিক ও কুরআন তিলাওয়াত অব্যাহত রাখুন; মাসের জন্য পৃথক কোনো বিশেষ দোয়া প্রমাণিত নয়।',
    scholarlyNoteBn: 'ধারাবাহিক ছোট আমলই আল্লাহর কাছে বেশি প্রিয় (সহীহ বুখারী ৬৪৬৪)।',
    linkedDuaIds: ['amal-quran-learn-teach-letter', 'dua-morning-rizq-ilm'],
  },
  {
    monthNumber: 7,
    monthNameBn: 'রজব',
    summaryBn: 'সম্মানিত (হারাম) মাসের মর্যাদা ও সাধারণ ইবাদত',
    guidanceBn: 'রজব চারটি সম্মানিত মাসের অন্যতম। এ মাসে পাপকাজ ও জুলুম থেকে বিশেষভাবে বেঁচে থাকা উচিত।',
    scholarlyNoteBn: 'রজব মাস কেন্দ্রিক নির্দিষ্ট “সালাতুর রাগায়েব” বা ২৭ রজবে বিশেষ নফল রোজা-নামাজের সহীহ দলিল প্রমাণিত নয়।',
    linkedFastingRuleId: 'fast-ayyam-al-bid',
  },
  {
    monthNumber: 8,
    monthNameBn: 'শাবান',
    summaryBn: 'অধিক নফল রোজা ও রমজানের প্রস্তুতি',
    guidanceBn: 'আয়েশা (রা.) বলেন, রমজানের পর নবী ﷺ শাবান মাসে সবচেয়ে বেশি নফল রোজা রাখতেন (সহীহ বুখারী ১৯৭০)। এ মাস রমজানের মানসিক ও শারীরিক প্রস্তুতির সময়।',
    scholarlyNoteBn: '১৫ শাবান উপলক্ষে নির্দিষ্ট রাকাত ও লৌকিক আচার হাদীস দ্বারা প্রমাণিত নয়; সাধারণভাবে শাবানে নফল রোজা ও আইয়ামে বীজ পালন সুন্নাহ।',
    linkedFastingRuleId: 'fast-shaban',
  },
  {
    monthNumber: 9,
    monthNameBn: 'রমজান',
    summaryBn: 'ফরজ রোজা, কুরআন তিলাওয়াত, দান ও লাইলাতুল কদর',
    guidanceBn: 'পুরো মাস ফরজ সিয়াম, রাতে তারাবিহ/কিয়াম, কুরআন খতম, অধিক দান-সদকা এবং শেষ দশকের বিজোড় রাতে লাইলাতুল কদর অনুসন্ধান ও “আল্লাহুম্মা ইন্নাকা আফুউন...” দোয়া।',
    scholarlyNoteBn: 'হাদীসে স্পষ্টভাবে প্রমাণিত ফজিলতপূর্ণ মাস (সহীহ বুখারী ৩৮, ২০১৪)।',
    linkedDuaIds: ['dua-iftar', 'dua-laylatul-qadr'],
  },
  {
    monthNumber: 10,
    monthNameBn: 'শাওয়াল',
    summaryBn: 'ঈদুল ফিতর (১ শাওয়াল রোজা হারাম) ও ৬টি নফল রোজা',
    guidanceBn: '১ শাওয়াল ঈদুল ফিতরের দিন রোজা রাখা নিষিদ্ধ। এরপর শাওয়াল মাসে ৬টি নফল রোজা রাখলে সারা বছর রোজা রাখার সমান সওয়াব মেলে (সহীহ মুসলিম ১১৬৪)।',
    scholarlyNoteBn: '৬ রোজা একটানা বা বিরতি দিয়ে—উভয়ভাবেই শাওয়ালের ভেতর রাখা যায়।',
    linkedFastingRuleId: 'fast-shawwal-6',
  },
  {
    monthNumber: 11,
    monthNameBn: 'জিলকদ',
    summaryBn: 'সম্মানিত (হারাম) মাসের বিধান',
    guidanceBn: 'জিলকদ চারটি হারাম মাসের একটি এবং হজের মাসগুলোর প্রথম মাস। এ মাসে আলাদা কোনো নির্দিষ্ট ওজিফা নেই; গুনাহ বর্জন ও সাধারণ সুন্নাহ আমলে মনোযোগী থাকা উচিত।',
    scholarlyNoteBn: 'সাধারণ সুন্নাহ হিসেবে সোম-বৃহস্পতি ও আইয়ামে বীজের রোজা পালন করা যায়।',
    linkedFastingRuleId: 'fast-mon-thu',
  },
  {
    monthNumber: 12,
    monthNameBn: 'জিলহজ',
    summaryBn: 'প্রথম ১০ দিনের আমল, ইয়াওমে আরাফা, তাকবীর ও ঈদুল আজহা',
    guidanceBn: 'জিলহজের প্রথম ১০ দিনের নেক আমল আল্লাহর কাছে সর্বাধিক প্রিয় (সহীহ বুখারী ৯৬৯)। ৯ জিলহজ আরাফার রোজা (নন-হাজীদের জন্য) গুনাহ মাফের কারণ। ১০ থেকে ১৩ জিলহজ রোজা রাখা হারাম।',
    scholarlyNoteBn: 'ঈদুল আজহা ও আইয়ামে তাশরীকে (১০–১৩ জিলহজ) রোজা নিষিদ্ধ—খাওয়া ও তাকবীর-জিকিরের দিন (সহীহ মুসলিম ১১৪১)।',
    linkedFastingRuleId: 'fast-arafah',
  },
];

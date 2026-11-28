export type BangladeshDivisionId =
  | 'dhaka'
  | 'chattogram'
  | 'sylhet'
  | 'rajshahi'
  | 'khulna'
  | 'barishal'
  | 'rangpur'
  | 'mymensingh';

export interface BangladeshDivision {
  id: BangladeshDivisionId;
  nameBn: string;
  nameEn: string;
}

export interface CityLocation {
  id: string;
  divisionId: BangladeshDivisionId;
  divisionBn: string;
  country: 'BD';
  countryBn: string;
  city: string;
  cityBn: string;
  latitude: number;
  longitude: number;
  timezone: 'Asia/Dhaka';
}

export const BANGLADESH_DIVISIONS: BangladeshDivision[] = [
  { id: 'dhaka', nameBn: 'ঢাকা বিভাগ', nameEn: 'Dhaka' },
  { id: 'chattogram', nameBn: 'চট্টগ্রাম বিভাগ', nameEn: 'Chattogram' },
  { id: 'sylhet', nameBn: 'সিলেট বিভাগ', nameEn: 'Sylhet' },
  { id: 'rajshahi', nameBn: 'রাজশাহী বিভাগ', nameEn: 'Rajshahi' },
  { id: 'khulna', nameBn: 'খুলনা বিভাগ', nameEn: 'Khulna' },
  { id: 'barishal', nameBn: 'বরিশাল বিভাগ', nameEn: 'Barishal' },
  { id: 'rangpur', nameBn: 'রংপুর বিভাগ', nameEn: 'Rangpur' },
  { id: 'mymensingh', nameBn: 'ময়মনসিংহ বিভাগ', nameEn: 'Mymensingh' },
];

export const SUPPORTED_LOCATIONS: CityLocation[] = [
  // ঢাকা বিভাগ (১৩ জেলা)
  { id: 'bd-dhaka', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Dhaka', cityBn: 'ঢাকা', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka' },
  { id: 'bd-gazipur', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Gazipur', cityBn: 'গাজীপুর', latitude: 23.9999, longitude: 90.4203, timezone: 'Asia/Dhaka' },
  { id: 'bd-narayanganj', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Narayanganj', cityBn: 'নারায়ণগঞ্জ', latitude: 23.6238, longitude: 90.5000, timezone: 'Asia/Dhaka' },
  { id: 'bd-narsingdi', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Narsingdi', cityBn: 'নরসিংদী', latitude: 23.9229, longitude: 90.7177, timezone: 'Asia/Dhaka' },
  { id: 'bd-manikganj', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Manikganj', cityBn: 'মানিকগঞ্জ', latitude: 23.8617, longitude: 90.0003, timezone: 'Asia/Dhaka' },
  { id: 'bd-munshiganj', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Munshiganj', cityBn: 'মুন্সীগঞ্জ', latitude: 23.5422, longitude: 90.5305, timezone: 'Asia/Dhaka' },
  { id: 'bd-tangail', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Tangail', cityBn: 'টাঙ্গাইল', latitude: 24.2513, longitude: 89.9167, timezone: 'Asia/Dhaka' },
  { id: 'bd-kishoreganj', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Kishoreganj', cityBn: 'কিশোরগঞ্জ', latitude: 24.4449, longitude: 90.7766, timezone: 'Asia/Dhaka' },
  { id: 'bd-faridpur', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Faridpur', cityBn: 'ফরিদপুর', latitude: 23.6071, longitude: 89.8429, timezone: 'Asia/Dhaka' },
  { id: 'bd-gopalganj', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Gopalganj', cityBn: 'গোপালগঞ্জ', latitude: 23.0051, longitude: 89.8266, timezone: 'Asia/Dhaka' },
  { id: 'bd-madaripur', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Madaripur', cityBn: 'মাদারীপুর', latitude: 23.1641, longitude: 90.1897, timezone: 'Asia/Dhaka' },
  { id: 'bd-shariatpur', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Shariatpur', cityBn: 'শরীয়তপুর', latitude: 23.2423, longitude: 90.4348, timezone: 'Asia/Dhaka' },
  { id: 'bd-rajbari', divisionId: 'dhaka', divisionBn: 'ঢাকা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rajbari', cityBn: 'রাজবাড়ী', latitude: 23.7574, longitude: 89.6445, timezone: 'Asia/Dhaka' },

  // চট্টগ্রাম বিভাগ (১১ জেলা)
  { id: 'bd-chattogram', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Chattogram', cityBn: 'চট্টগ্রাম', latitude: 22.3569, longitude: 91.7832, timezone: 'Asia/Dhaka' },
  { id: 'bd-coxsbazar', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: "Cox's Bazar", cityBn: 'কক্সবাজার', latitude: 21.4397, longitude: 92.0096, timezone: 'Asia/Dhaka' },
  { id: 'bd-cumilla', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Cumilla', cityBn: 'কুমিল্লা', latitude: 23.4607, longitude: 91.1809, timezone: 'Asia/Dhaka' },
  { id: 'bd-brahmanbaria', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Brahmanbaria', cityBn: 'ব্রাহ্মণবাড়িয়া', latitude: 23.9571, longitude: 91.1119, timezone: 'Asia/Dhaka' },
  { id: 'bd-chandpur', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Chandpur', cityBn: 'চাঁদপুর', latitude: 23.2333, longitude: 90.6713, timezone: 'Asia/Dhaka' },
  { id: 'bd-feni', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Feni', cityBn: 'ফেনী', latitude: 23.0159, longitude: 91.3976, timezone: 'Asia/Dhaka' },
  { id: 'bd-lakshmipur', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Lakshmipur', cityBn: 'লক্ষ্মীপুর', latitude: 22.9447, longitude: 90.8282, timezone: 'Asia/Dhaka' },
  { id: 'bd-noakhali', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Noakhali', cityBn: 'নোয়াখালী', latitude: 22.8724, longitude: 91.0973, timezone: 'Asia/Dhaka' },
  { id: 'bd-rangamati', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rangamati', cityBn: 'রাঙ্গামাটি', latitude: 22.6533, longitude: 92.1789, timezone: 'Asia/Dhaka' },
  { id: 'bd-khagrachhari', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Khagrachhari', cityBn: 'খাগড়াছড়ি', latitude: 23.1193, longitude: 91.9847, timezone: 'Asia/Dhaka' },
  { id: 'bd-bandarban', divisionId: 'chattogram', divisionBn: 'চট্টগ্রাম বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Bandarban', cityBn: 'বান্দরবান', latitude: 22.1953, longitude: 92.2184, timezone: 'Asia/Dhaka' },

  // সিলেট বিভাগ (৪ জেলা)
  { id: 'bd-sylhet', divisionId: 'sylhet', divisionBn: 'সিলেট বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Sylhet', cityBn: 'সিলেট', latitude: 24.8949, longitude: 91.8687, timezone: 'Asia/Dhaka' },
  { id: 'bd-moulvibazar', divisionId: 'sylhet', divisionBn: 'সিলেট বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Moulvibazar', cityBn: 'মৌলভীবাজার', latitude: 24.4829, longitude: 91.7774, timezone: 'Asia/Dhaka' },
  { id: 'bd-habiganj', divisionId: 'sylhet', divisionBn: 'সিলেট বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Habiganj', cityBn: 'হবিগঞ্জ', latitude: 24.3749, longitude: 91.4155, timezone: 'Asia/Dhaka' },
  { id: 'bd-sunamganj', divisionId: 'sylhet', divisionBn: 'সিলেট বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Sunamganj', cityBn: 'সুনামগঞ্জ', latitude: 25.0658, longitude: 91.3950, timezone: 'Asia/Dhaka' },

  // রাজশাহী বিভাগ (৮ জেলা)
  { id: 'bd-rajshahi', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rajshahi', cityBn: 'রাজশাহী', latitude: 24.3745, longitude: 88.6042, timezone: 'Asia/Dhaka' },
  { id: 'bd-bogura', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Bogura', cityBn: 'বগুড়া', latitude: 24.8465, longitude: 89.3777, timezone: 'Asia/Dhaka' },
  { id: 'bd-pabna', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Pabna', cityBn: 'পাবনা', latitude: 24.0063, longitude: 89.2372, timezone: 'Asia/Dhaka' },
  { id: 'bd-sirajganj', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Sirajganj', cityBn: 'সিরাজগঞ্জ', latitude: 24.4534, longitude: 89.7007, timezone: 'Asia/Dhaka' },
  { id: 'bd-natore', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Natore', cityBn: 'নাটোর', latitude: 24.4206, longitude: 89.0003, timezone: 'Asia/Dhaka' },
  { id: 'bd-naogaon', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Naogaon', cityBn: 'নওগাঁ', latitude: 24.8118, longitude: 88.9465, timezone: 'Asia/Dhaka' },
  { id: 'bd-chapainawabganj', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Chapainawabganj', cityBn: 'চাঁপাইনবাবগঞ্জ', latitude: 24.5965, longitude: 88.2775, timezone: 'Asia/Dhaka' },
  { id: 'bd-joypurhat', divisionId: 'rajshahi', divisionBn: 'রাজশাহী বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Joypurhat', cityBn: 'জয়পুরহাট', latitude: 25.0968, longitude: 89.0227, timezone: 'Asia/Dhaka' },

  // খুলনা বিভাগ (১০ জেলা)
  { id: 'bd-khulna', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Khulna', cityBn: 'খুলনা', latitude: 22.8456, longitude: 89.5403, timezone: 'Asia/Dhaka' },
  { id: 'bd-jashore', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Jashore', cityBn: 'যশোর', latitude: 23.1634, longitude: 89.2182, timezone: 'Asia/Dhaka' },
  { id: 'bd-satkhira', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Satkhira', cityBn: 'সাতক্ষীরা', latitude: 22.7185, longitude: 89.0705, timezone: 'Asia/Dhaka' },
  { id: 'bd-bagerhat', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Bagerhat', cityBn: 'বাগেরহাট', latitude: 22.6516, longitude: 89.7859, timezone: 'Asia/Dhaka' },
  { id: 'bd-kushtia', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Kushtia', cityBn: 'কুষ্টিয়া', latitude: 23.9013, longitude: 89.1205, timezone: 'Asia/Dhaka' },
  { id: 'bd-jhenaidah', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Jhenaidah', cityBn: 'ঝিনাইদহ', latitude: 23.5450, longitude: 89.1726, timezone: 'Asia/Dhaka' },
  { id: 'bd-magura', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Magura', cityBn: 'মাগুরা', latitude: 23.4873, longitude: 89.4199, timezone: 'Asia/Dhaka' },
  { id: 'bd-narail', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Narail', cityBn: 'নড়াইল', latitude: 23.1725, longitude: 89.5127, timezone: 'Asia/Dhaka' },
  { id: 'bd-chuadanga', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Chuadanga', cityBn: 'চুয়াডাঙ্গা', latitude: 23.6402, longitude: 88.8418, timezone: 'Asia/Dhaka' },
  { id: 'bd-meherpur', divisionId: 'khulna', divisionBn: 'খুলনা বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Meherpur', cityBn: 'মেহেরপুর', latitude: 23.7622, longitude: 88.6318, timezone: 'Asia/Dhaka' },

  // বরিশাল বিভাগ (৬ জেলা)
  { id: 'bd-barishal', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Barishal', cityBn: 'বরিশাল', latitude: 22.7010, longitude: 90.3535, timezone: 'Asia/Dhaka' },
  { id: 'bd-patuakhali', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Patuakhali', cityBn: 'পটুয়াখালী', latitude: 22.3596, longitude: 90.3299, timezone: 'Asia/Dhaka' },
  { id: 'bd-bhola', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Bhola', cityBn: 'ভোলা', latitude: 22.6859, longitude: 90.6482, timezone: 'Asia/Dhaka' },
  { id: 'bd-barguna', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Barguna', cityBn: 'বরগুনা', latitude: 22.1592, longitude: 90.1265, timezone: 'Asia/Dhaka' },
  { id: 'bd-jhalokathi', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Jhalokathi', cityBn: 'ঝালকাঠি', latitude: 22.6406, longitude: 90.1987, timezone: 'Asia/Dhaka' },
  { id: 'bd-pirojpur', divisionId: 'barishal', divisionBn: 'বরিশাল বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Pirojpur', cityBn: 'পিরোজপুর', latitude: 22.5841, longitude: 89.9720, timezone: 'Asia/Dhaka' },

  // রংপুর বিভাগ (৮ জেলা)
  { id: 'bd-rangpur', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rangpur', cityBn: 'রংপুর', latitude: 25.7439, longitude: 89.2752, timezone: 'Asia/Dhaka' },
  { id: 'bd-dinajpur', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Dinajpur', cityBn: 'দিনাজপুর', latitude: 25.6217, longitude: 88.6355, timezone: 'Asia/Dhaka' },
  { id: 'bd-kurigram', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Kurigram', cityBn: 'কুড়িগ্রাম', latitude: 25.8054, longitude: 89.6362, timezone: 'Asia/Dhaka' },
  { id: 'bd-lalmonirhat', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Lalmonirhat', cityBn: 'লালমনিরহাট', latitude: 25.9923, longitude: 89.2847, timezone: 'Asia/Dhaka' },
  { id: 'bd-nilphamari', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Nilphamari', cityBn: 'নীলফামারী', latitude: 25.9318, longitude: 88.8560, timezone: 'Asia/Dhaka' },
  { id: 'bd-gaibandha', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Gaibandha', cityBn: 'গাইবান্ধা', latitude: 25.3288, longitude: 89.5281, timezone: 'Asia/Dhaka' },
  { id: 'bd-thakurgaon', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Thakurgaon', cityBn: 'ঠাকুরগাঁও', latitude: 26.0337, longitude: 88.4617, timezone: 'Asia/Dhaka' },
  { id: 'bd-panchagarh', divisionId: 'rangpur', divisionBn: 'রংপুর বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Panchagarh', cityBn: 'পঞ্চগড়', latitude: 26.3411, longitude: 88.5542, timezone: 'Asia/Dhaka' },

  // ময়মনসিংহ বিভাগ (৪ জেলা)
  { id: 'bd-mymensingh', divisionId: 'mymensingh', divisionBn: 'ময়মনসিংহ বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Mymensingh', cityBn: 'ময়মনসিংহ', latitude: 24.7471, longitude: 90.4203, timezone: 'Asia/Dhaka' },
  { id: 'bd-jamalpur', divisionId: 'mymensingh', divisionBn: 'ময়মনসিংহ বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Jamalpur', cityBn: 'জামালপুর', latitude: 24.9375, longitude: 89.9378, timezone: 'Asia/Dhaka' },
  { id: 'bd-sherpur', divisionId: 'mymensingh', divisionBn: 'ময়মনসিংহ বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Sherpur', cityBn: 'শেরপুর', latitude: 25.0205, longitude: 90.0153, timezone: 'Asia/Dhaka' },
  { id: 'bd-netrokona', divisionId: 'mymensingh', divisionBn: 'ময়মনসিংহ বিভাগ', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Netrokona', cityBn: 'নেত্রকোণা', latitude: 24.8709, longitude: 90.7279, timezone: 'Asia/Dhaka' },
];

export function getCityDisplayBn(cityEn: string): string {
  return SUPPORTED_LOCATIONS.find((l) => l.city === cityEn)?.cityBn ?? cityEn;
}

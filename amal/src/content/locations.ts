export interface CityLocation {
  id: string;
  country: string;
  countryBn: string;
  city: string;
  cityBn: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export const SUPPORTED_LOCATIONS: CityLocation[] = [
  { id: 'bd-dhaka', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Dhaka', cityBn: 'ঢাকা', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka' },
  { id: 'bd-chattogram', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Chattogram', cityBn: 'চট্টগ্রাম', latitude: 22.3569, longitude: 91.7832, timezone: 'Asia/Dhaka' },
  { id: 'bd-sylhet', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Sylhet', cityBn: 'সিলেট', latitude: 24.8949, longitude: 91.8687, timezone: 'Asia/Dhaka' },
  { id: 'bd-rajshahi', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rajshahi', cityBn: 'রাজশাহী', latitude: 24.3745, longitude: 88.6042, timezone: 'Asia/Dhaka' },
  { id: 'bd-khulna', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Khulna', cityBn: 'খুলনা', latitude: 22.8456, longitude: 89.5403, timezone: 'Asia/Dhaka' },
  { id: 'bd-barishal', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Barishal', cityBn: 'বরিশাল', latitude: 22.7010, longitude: 90.3535, timezone: 'Asia/Dhaka' },
  { id: 'bd-rangpur', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Rangpur', cityBn: 'রংপুর', latitude: 25.7439, longitude: 89.2752, timezone: 'Asia/Dhaka' },
  { id: 'bd-mymensingh', country: 'BD', countryBn: 'বাংলাদেশ', city: 'Mymensingh', cityBn: 'ময়মনসিংহ', latitude: 24.7471, longitude: 90.4203, timezone: 'Asia/Dhaka' },
  { id: 'sa-makkah', country: 'SA', countryBn: 'সৌদি আরব', city: 'Makkah', cityBn: 'মক্কা', latitude: 21.3891, longitude: 39.8579, timezone: 'Asia/Riyadh' },
  { id: 'gb-london', country: 'GB', countryBn: 'যুক্তরাজ্য', city: 'London', cityBn: 'লন্ডন', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { id: 'us-nyc', country: 'US', countryBn: 'যুক্তরাষ্ট্র', city: 'New York', cityBn: 'নিউ ইয়র্ক', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
];

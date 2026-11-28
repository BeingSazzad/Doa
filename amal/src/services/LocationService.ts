import { Platform } from 'react-native';
import { SUPPORTED_LOCATIONS, type CityLocation } from '../content/locations';

export interface LocationDetectResult {
  ok: boolean;
  district?: CityLocation;
  latitude?: number;
  longitude?: number;
  reason?: 'denied' | 'unavailable';
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Finds the nearest of the 64 Bangladesh districts using Haversine distance. */
export function findNearestBangladeshDistrict(
  latitude: number,
  longitude: number
): CityLocation {
  let nearest = SUPPORTED_LOCATIONS[0];
  let minDistanceKm = Number.POSITIVE_INFINITY;

  for (const loc of SUPPORTED_LOCATIONS) {
    const dLat = toRad(loc.latitude - latitude);
    const dLon = toRad(loc.longitude - longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(latitude)) *
        Math.cos(toRad(loc.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = 6371 * c;
    if (distanceKm < minDistanceKm) {
      minDistanceKm = distanceKm;
      nearest = loc;
    }
  }

  return nearest;
}

function getBrowserCoords(timeoutMs = 5000): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('geolocation_unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      (err) => {
        reject(err);
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 300000,
      }
    );
  });
}

/** Detects GPS coordinates on native (expo-location) or web and maps to the closest BD district. */
export async function detectCurrentBangladeshLocation(options?: {
  requestPermission?: boolean;
}): Promise<LocationDetectResult> {
  const shouldPrompt = options?.requestPermission ?? true;

  if (Platform.OS === 'web') {
    if (!shouldPrompt) {
      return { ok: false, reason: 'unavailable' };
    }
    try {
      const coords = await getBrowserCoords();
      const district = findNearestBangladeshDistrict(coords.latitude, coords.longitude);
      return {
        ok: true,
        district,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: number }).code
        : undefined;
      return {
        ok: false,
        reason: code === 1 ? 'denied' : 'unavailable',
      };
    }
  }

  try {
    const Location = await import('expo-location');
    let perm = await Location.getForegroundPermissionsAsync();
    if (perm.status !== 'granted') {
      if (!shouldPrompt) {
        return { ok: false, reason: 'denied' };
      }
      perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        return { ok: false, reason: 'denied' };
      }
    }

    let coords: { latitude: number; longitude: number } | null = null;
    try {
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      coords = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
    } catch {
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        coords = {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
      }
    }

    if (!coords) {
      return { ok: false, reason: 'unavailable' };
    }

    const district = findNearestBangladeshDistrict(coords.latitude, coords.longitude);
    return {
      ok: true,
      district,
      latitude: coords.latitude,
      longitude: coords.longitude,
    };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

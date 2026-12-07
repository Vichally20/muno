import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

export type Coords = { lat: number; lng: number };

/**
 * The phone's rough position, or null. Only asks the OS when `enabled` (the Location
 * services setting) is on, and never prompts: Settings asks for permission when the
 * user turns the switch on.
 */
export function useUserLocation(enabled: boolean): Coords | null {
  const [coords, setCoords] = useState<Coords | null>(null);
  useEffect(() => {
    if (!enabled) {
      setCoords(null);
      return;
    }
    let live = true;
    (async () => {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (!perm.granted) return;
        const pos =
          (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }).catch(() => null)) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        if (live && pos) setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      } catch {
        // No fix (indoors, simulator, browser blocked): keep the date order.
      }
    })();
    return () => {
      live = false;
    };
  }, [enabled]);
  return coords;
}

/** Great-circle distance in kilometres. */
export function distanceKm(a: Coords, b: Coords): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** "0.8 mi", "12 mi", "2,400 mi". */
export function formatDistance(km: number): string {
  const mi = km * 0.621371;
  if (mi < 10) return `${mi.toFixed(1)} mi`;
  return `${Math.round(mi).toLocaleString()} mi`;
}

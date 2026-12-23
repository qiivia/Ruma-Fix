export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function estimateEtaMinutes(distanceKm: number): number {
  return Math.max(10, Math.round(8 + distanceKm * 5.5));
}

export const DISTRICT_COORDS: Record<string, { city: string; lat: number; lng: number }> = {
  Waru: { city: "Sidoarjo", lat: -7.3568, lng: 112.7315 },
  Gedangan: { city: "Sidoarjo", lat: -7.381, lng: 112.728 },
  Sedati: { city: "Sidoarjo", lat: -7.376, lng: 112.758 },
  Taman: { city: "Sidoarjo", lat: -7.3595, lng: 112.7055 },
  "Sidoarjo Kota": { city: "Sidoarjo", lat: -7.4478, lng: 112.7183 },
  Gayungan: { city: "Surabaya", lat: -7.3195, lng: 112.7288 },
  Rungkut: { city: "Surabaya", lat: -7.326, lng: 112.762 },
  Wonocolo: { city: "Surabaya", lat: -7.3295, lng: 112.7395 },
};

export function resolveDistrictCoords(district?: string | null): {
  city: string;
  district: string;
  lat: number;
  lng: number;
} {
  if (district && DISTRICT_COORDS[district]) {
    return { district, ...DISTRICT_COORDS[district] };
  }
  return { district: "Waru", ...DISTRICT_COORDS.Waru };
}

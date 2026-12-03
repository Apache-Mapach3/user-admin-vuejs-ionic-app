const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/**
 * Calcula la distancia en kilómetros entre dos coordenadas con la fórmula
 * de Haversine. El resultado se redondea a un decimal.
 */
export function distanciaKm(
  a: { latitud: number; longitud: number },
  b: { latitud: number; longitud: number },
): number {
  const deltaLat = toRadians(b.latitud - a.latitud);
  const deltaLon = toRadians(b.longitud - a.longitud);
  const lat1 = toRadians(a.latitud);
  const lat2 = toRadians(b.latitud);

  const h = Math.sin(deltaLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

  return Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h)) * 10) / 10;
}

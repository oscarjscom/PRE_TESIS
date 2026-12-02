const RADIO_TIERRA_M = 6371000;

// Distancia entre dos puntos GPS en metros (fórmula de Haversine). Es
// geometría pura, sin llamar a ningún servicio externo ni modelo de IA.
export function distanciaMetros(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const a = sinLat * sinLat + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * sinLng * sinLng;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(a));
}

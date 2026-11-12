import { env } from "../config/env.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";

// Convierte lat/lng en distrito usando Nominatim (OpenStreetMap), gratuito.
// Sirve para verificar que el reporte ocurre dentro de la jurisdicción de la
// municipalidad (DISTRITO_OBJETIVO), sin depender del domicilio de quien reporta.
// Nominatim pide: un User-Agent identificable y no más de ~1 petición/segundo
// (aceptable para el volumen de una pre-tesis; en producción real se usaría
// un proveedor con SLA o un servicio propio con los límites de distritos).
export async function distritoDesdeCoordenadas(lat, lng) {
  let response;
  try {
    response = await fetch(
      `${NOMINATIM_URL}?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
      {
        headers: { "User-Agent": env.geocodingUserAgent },
        signal: AbortSignal.timeout(5000),
      },
    );
  } catch {
    return null;
  }
  if (!response.ok) return null;

  const data = await response.json();
  const address = data.address ?? {};
  // Nominatim/OSM etiqueta el distrito peruano como "city" (comprobado contra
  // puntos reales de Ate y San Isidro); "state_district" es la provincia
  // (ej. "Lima Metropolitana") y "state" el departamento (ej. "Lima").
  // Se dejan alternativas por si el punto cae en una zona con otra etiqueta.
  const distrito =
    address.city || address.town || address.city_district || address.suburb || address.municipality || null;

  return {
    distrito,
    provincia: address.state_district || address.county || null,
    departamento: address.state || null,
  };
}

export function esDistritoObjetivo(distrito) {
  if (!distrito) return null; // no se pudo determinar
  return distrito.trim().toLowerCase() === env.distritoObjetivo.trim().toLowerCase();
}

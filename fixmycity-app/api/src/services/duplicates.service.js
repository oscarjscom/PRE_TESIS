import { ReportModel } from "../models/report.model.js";
import { SettingsService } from "./settings.service.js";

const RADIO_TIERRA_M = 6371000;

// Distancia entre dos puntos GPS en metros (fórmula de Haversine). Es
// geometría pura, sin llamar a ningún servicio externo ni modelo de IA.
function distanciaMetros(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const a = sinLat * sinLat + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * sinLng * sinLng;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(a));
}

// Otros reportes activos (no "Resuelto"), misma categoría, dentro del radio
// configurado en Settings. Es solo informativo para el panel municipal: no
// bloquea la creación del reporte ni fusiona nada sola, el personal decide
// qué hacer (ver IDEAS-PENDIENTES.md, idea de duplicados).
function buscarPosibles(reporte, candidatos, radioM) {
  if (typeof reporte.lat !== "number" || typeof reporte.lng !== "number") return [];
  return candidatos
    .filter((otro) => otro.id !== reporte.id && otro.category === reporte.category)
    .filter((otro) => typeof otro.lat === "number" && typeof otro.lng === "number")
    .map((otro) => ({ ...otro, distancia_m: Math.round(distanciaMetros(reporte.lat, reporte.lng, otro.lat, otro.lng)) }))
    .filter((otro) => otro.distancia_m <= radioM)
    .map(({ id, folio, distancia_m }) => ({ id, folio, distancia_m }));
}

export const DuplicatesService = {
  async anotarUno(reporte) {
    if (!reporte) return reporte;
    const { ai_duplicates, duplicate_radius_m } = await SettingsService.get();
    if (!ai_duplicates) return { ...reporte, posibles_duplicados: [] };
    const candidatos = await ReportModel.findActivosParaDuplicados();
    return { ...reporte, posibles_duplicados: buscarPosibles(reporte, candidatos, duplicate_radius_m) };
  },

  async anotarVarios(reportes) {
    const { ai_duplicates, duplicate_radius_m } = await SettingsService.get();
    if (!ai_duplicates) return reportes.map((r) => ({ ...r, posibles_duplicados: [] }));
    const candidatos = await ReportModel.findActivosParaDuplicados();
    return reportes.map((r) => ({ ...r, posibles_duplicados: buscarPosibles(r, candidatos, duplicate_radius_m) }));
  },
};

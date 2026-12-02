import { ReportModel } from "../models/report.model.js";
import { SettingsService } from "./settings.service.js";
import { distanciaMetros } from "../utils/geo.util.js";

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

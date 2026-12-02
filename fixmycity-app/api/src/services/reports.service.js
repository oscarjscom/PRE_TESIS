import { ReportModel } from "../models/report.model.js";
import { distritoDesdeCoordenadas, esDistritoObjetivo } from "./geocoding.service.js";
import { subirFotoSiEsBase64 } from "./photo-storage.service.js";
import { DuplicatesService } from "./duplicates.service.js";

// Calcula el distrito real del reporte a partir del GPS (no del domicilio de
// quien reporta: alguien puede vivir fuera de Ate y reportar algo dentro, o
// viceversa). Si no hay coordenadas o el servicio de geocodificación falla,
// el reporte queda "sin verificar" en vez de bloquear la creación.
async function conUbicacion(data) {
  if (typeof data.lat !== "number" || typeof data.lng !== "number") {
    return { ...data, distrito_detectado: null, verificacion_ubicacion: "sin_gps" };
  }

  const resultado = await distritoDesdeCoordenadas(data.lat, data.lng);
  const dentroDeJurisdiccion = resultado ? esDistritoObjetivo(resultado.distrito) : null;

  return {
    ...data,
    distrito_detectado: resultado?.distrito ?? null,
    verificacion_ubicacion:
      dentroDeJurisdiccion === null
        ? "sin_verificar"
        : dentroDeJurisdiccion
          ? "dentro_jurisdiccion"
          : "fuera_jurisdiccion",
  };
}

export const ReportsService = {
  list: async () => DuplicatesService.anotarVarios(await ReportModel.findAll()),
  getById: async (id) => DuplicatesService.anotarUno(await ReportModel.findById(id)),
  create: async (data) => {
    const photo_url = await subirFotoSiEsBase64(data.photo_url);
    const creado = await ReportModel.create(await conUbicacion({ ...data, photo_url }));
    return DuplicatesService.anotarUno(creado);
  },
  changeStatus: (id, status, performedById) => ReportModel.updateStatus(id, status, performedById),
  addNote: (id, note, performedById) => ReportModel.addNote(id, note, performedById),
  marcarVisto: async (id, performedById) =>
    DuplicatesService.anotarUno(await ReportModel.marcarVisto(id, performedById)),
};

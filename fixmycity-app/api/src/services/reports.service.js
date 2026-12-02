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

const ESTADOS_VALIDOS = ["Recibido", "En proceso", "Resuelto", "Vencido"];
const CATEGORIAS_VALIDAS = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua", "Otro"];
const URGENCIAS_VALIDAS = ["Alta", "Media", "Baja"];

function errorDeValidacion(mensaje) {
  const err = new Error(mensaje);
  err.status = 400;
  return err;
}

const textoOpcional = (valor, max, campo) => {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== "string") throw errorDeValidacion(`${campo} debe ser texto`);
  if (valor.length > max) throw errorDeValidacion(`${campo} no puede superar los ${max} caracteres`);
  return valor;
};

// Solo se copian los campos que un vecino puede mandar. Antes se hacía
// `...req.body`, y así un vecino podía fijar status, folio, created_at o visto_at.
function camposPermitidos(body) {
  const category = textoOpcional(body.category, 50, "category")?.trim();
  const address = textoOpcional(body.address, 300, "address")?.trim();
  if (!category) throw errorDeValidacion("category es obligatoria");
  if (!body.zone_id) throw errorDeValidacion("zone_id es obligatoria");
  if (!address) throw errorDeValidacion("address es obligatoria");

  const lat = body.lat ?? undefined;
  const lng = body.lng ?? undefined;
  if (lat !== undefined && (typeof lat !== "number" || !(lat >= -90 && lat <= 90))) {
    throw errorDeValidacion("lat debe ser un número entre -90 y 90");
  }
  if (lng !== undefined && (typeof lng !== "number" || !(lng >= -180 && lng <= 180))) {
    throw errorDeValidacion("lng debe ser un número entre -180 y 180");
  }

  return {
    category,
    zone_id: body.zone_id,
    address,
    description: textoOpcional(body.description, 2000, "description"),
    lat,
    lng,
    photo_url: textoOpcional(body.photo_url, 10 * 1024 * 1024, "photo_url"),
    ai_category: textoOpcional(body.ai_category, 50, "ai_category"),
    ai_urgency: textoOpcional(body.ai_urgency, 20, "ai_urgency"),
    current_urgency: textoOpcional(body.current_urgency, 20, "current_urgency"),
    reasoning: textoOpcional(body.reasoning, 1000, "reasoning"),
    reporter_id: body.reporter_id,
  };
}

// Convierte las filas de classification_correction en un solo campo `correccion` con la última
// corrección, y solo si sigue vigente (el reporte todavía tiene esos valores y difieren de la
// sugerencia original). Si el personal restauró la sugerencia, `correccion` es null. Nunca se
// devuelve quién la hizo: GET /api/reports es público.
function conCorreccion(reporte) {
  if (!reporte) return reporte;
  const { classification_correction: filas, ...resto } = reporte;
  const ultima = [...(filas ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  const vigente =
    ultima &&
    ultima.category === resto.category &&
    ultima.urgency === resto.current_urgency &&
    (ultima.category !== resto.ai_category || ultima.urgency !== resto.ai_urgency);
  return { ...resto, correccion: vigente ? { date: ultima.date, note: ultima.note } : null };
}

export const ReportsService = {
  list: async () => DuplicatesService.anotarVarios((await ReportModel.findAll()).map(conCorreccion)),
  getById: async (id) => DuplicatesService.anotarUno(conCorreccion(await ReportModel.findById(id))),
  create: async (body) => {
    const data = camposPermitidos(body);
    const photo_url = await subirFotoSiEsBase64(data.photo_url);
    const creado = await ReportModel.create(await conUbicacion({ ...data, photo_url }));
    return DuplicatesService.anotarUno(conCorreccion(creado));
  },
  changeStatus: async (id, status, performedById) => {
    if (!ESTADOS_VALIDOS.includes(status)) {
      throw errorDeValidacion(`status debe ser uno de: ${ESTADOS_VALIDOS.join(", ")}`);
    }
    return conCorreccion(await ReportModel.updateStatus(id, status, performedById));
  },
  addNote: async (id, note, performedById) =>
    conCorreccion(await ReportModel.addNote(id, note, performedById)),
  changeClassification: async (id, body, performedById) => {
    const category = typeof body.category === "string" ? body.category.trim() : "";
    if (!CATEGORIAS_VALIDAS.includes(category)) {
      throw errorDeValidacion(`category debe ser una de: ${CATEGORIAS_VALIDAS.join(", ")}`);
    }
    const urgency = typeof body.urgency === "string" ? body.urgency.trim() : "";
    if (!URGENCIAS_VALIDAS.includes(urgency)) {
      throw errorDeValidacion(`urgency debe ser una de: ${URGENCIAS_VALIDAS.join(", ")}`);
    }
    const note = textoOpcional(body.note, 200, "note")?.trim() || null;
    const corregido = await ReportModel.corregirClasificacion(id, { category, urgency, note }, performedById);
    return DuplicatesService.anotarUno(conCorreccion(corregido));
  },
  marcarVisto: async (id, performedById) =>
    DuplicatesService.anotarUno(conCorreccion(await ReportModel.marcarVisto(id, performedById))),
};

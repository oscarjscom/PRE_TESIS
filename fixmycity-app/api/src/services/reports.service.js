import { ReportModel } from "../models/report.model.js";
import { distritoDesdeCoordenadas, esDistritoObjetivo } from "./geocoding.service.js";
import { subirFotoSiEsBase64 } from "./photo-storage.service.js";
import { DuplicatesService } from "./duplicates.service.js";
import { SettingsService } from "./settings.service.js";
import { lugaresCercanos } from "./nearby-places.service.js";
import { revisarVencidos } from "./overdue.service.js";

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
const ENTIDADES_VALIDAS = ["municipalidad", "sedapal", "luz_del_sur"];

// A quién corresponde cada tipo de problema (IDEAS-PENDIENTES.md #1). Es solo una sugerencia:
// el personal confirma o cambia la entidad con PATCH /api/reports/:id/entidad.
const ENTIDAD_POR_CATEGORIA = { "Fuga de agua": "sedapal", Alumbrado: "luz_del_sur" };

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

// Agrega los campos de derivación y lugares cercanos con valores por defecto (por si la
// migración todavía no se aplicó) y quita lo que solo debe ver el personal: la nota de
// coordinación y quién derivó. GET /api/reports es público, así que `esPersonal` solo es true
// cuando la llamada trae un token de administrador.
function conEntidad(reporte, settings, esPersonal) {
  if (!reporte) return reporte;
  const { nota_derivacion, derivado_by_id, ...resto } = reporte;
  return {
    ...resto,
    entidad_sugerida: settings?.ai_entity ? (ENTIDAD_POR_CATEGORIA[resto.category] ?? "municipalidad") : null,
    entidad_responsable: resto.entidad_responsable ?? null,
    derivado_at: resto.derivado_at ?? null,
    lugares_cercanos: resto.lugares_cercanos ?? [],
    urgencia_subida: resto.urgencia_subida ?? false,
    ...(esPersonal ? { nota_derivacion: nota_derivacion ?? null } : {}),
  };
}

async function preparar(reporte, esPersonal) {
  if (!reporte) return reporte;
  const settings = await SettingsService.get();
  return conEntidad(conCorreccion(reporte), settings, esPersonal);
}

async function prepararConDuplicados(reporte, esPersonal) {
  return DuplicatesService.anotarUno(await preparar(reporte, esPersonal));
}

// Si hay un colegio, hospital, mercado o paradero a menos de 100 m, la urgencia sube un nivel
// (Baja a Media, Media a Alta). Solo si "Priorizar automáticamente" está activo en Settings y el
// clasificador mandó una urgencia. ai_urgency no se toca: sigue siendo la sugerencia original.
function conUrgenciaPorEntorno(data, lugares, settings) {
  const sube = { Baja: "Media", Media: "Alta" };
  const base = data.current_urgency ?? data.ai_urgency;
  const nueva = sube[base];
  if (!settings?.ai_priority || lugares.length === 0 || !nueva) {
    return { ...data, lugares_cercanos: lugares, urgencia_subida: false };
  }
  return { ...data, current_urgency: nueva, lugares_cercanos: lugares, urgencia_subida: true };
}

export const ReportsService = {
  list: async (esPersonal = false) => {
    await revisarVencidos();
    const [reportes, settings] = await Promise.all([ReportModel.findAll(), SettingsService.get()]);
    const listos = reportes.map((r) => conEntidad(conCorreccion(r), settings, esPersonal));
    return DuplicatesService.anotarVarios(listos);
  },
  getById: async (id, esPersonal = false) => {
    await revisarVencidos();
    return prepararConDuplicados(await ReportModel.findById(id), esPersonal);
  },
  create: async (body) => {
    const data = camposPermitidos(body);
    const photo_url = await subirFotoSiEsBase64(data.photo_url);
    // El distrito y los lugares cercanos dependen de servicios externos: se piden a la vez.
    const [conUbic, lugares, settings] = await Promise.all([
      conUbicacion({ ...data, photo_url }),
      lugaresCercanos(data.lat, data.lng),
      SettingsService.get(),
    ]);
    const creado = await ReportModel.create(conUrgenciaPorEntorno(conUbic, lugares, settings));
    return prepararConDuplicados(creado, false);
  },
  changeStatus: async (id, status, performedById) => {
    if (!ESTADOS_VALIDOS.includes(status)) {
      throw errorDeValidacion(`status debe ser uno de: ${ESTADOS_VALIDOS.join(", ")}`);
    }
    return preparar(await ReportModel.updateStatus(id, status, performedById), true);
  },
  addNote: async (id, note, performedById) => preparar(await ReportModel.addNote(id, note, performedById), true),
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
    return prepararConDuplicados(corregido, true);
  },
  derivar: async (id, body, performedById) => {
    const entidad = typeof body.entidad === "string" ? body.entidad.trim() : "";
    if (!ENTIDADES_VALIDAS.includes(entidad)) {
      throw errorDeValidacion(`entidad debe ser una de: ${ENTIDADES_VALIDAS.join(", ")}`);
    }
    const note = textoOpcional(body.note, 300, "note")?.trim() || null;
    const derivado = await ReportModel.derivar(id, { entidad, note }, performedById);
    return prepararConDuplicados(derivado, true);
  },
  marcarVisto: async (id, performedById) =>
    prepararConDuplicados(await ReportModel.marcarVisto(id, performedById), true),
};

import { ReportModel } from "../models/report.model.js";
import { distritoDesdeCoordenadas, esDistritoObjetivo } from "./geocoding.service.js";
import { eliminarFotoSiEsNuestra, subirFotoSiEsBase64 } from "./photo-storage.service.js";
import { clasificarParaReporte } from "./classifier.service.js";
import { DuplicatesService } from "./duplicates.service.js";
import { SettingsService } from "./settings.service.js";
import { lugaresCercanos } from "./nearby-places.service.js";
import { revisarVencidos } from "./overdue.service.js";
import { avisarReporteUrgente, revisarAlertasProgramadas } from "./alerts.service.js";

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
// Por qué el personal separa un reporte de los demás (ver ReportsService.descartar).
export const MOTIVOS_DESCARTE = ["fuera_de_distrito", "invalido", "duplicado", "prueba", "otro"];

// Quién está mirando: el personal ve todo, el dueño del reporte ve el suyo, el resto solo lo público.
export const ANONIMO = { esPersonal: false, userId: null };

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
// La categoría que manda el vecino es solo una pista (categoría indicada): la clasificación y la urgencia
// las decide el servidor a partir de la descripción (classifier.service.js), y ai_category, ai_urgency,
// current_urgency y reasoning que mande el cliente se ignoran.
function camposPermitidos(body) {
  const category = textoOpcional(body.category, 50, "category")?.trim();
  const address = textoOpcional(body.address, 300, "address")?.trim();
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

// Quita lo que solo debe ver el personal del descarte (la nota y quién lo hizo) y deja `descartado`
// con el motivo y la fecha para el dueño del reporte y el personal; a los demás nunca les llega un descartado.
function conDescarte(reporte, esPersonal) {
  const { descartado_at, descartado_by_id, motivo_descarte, nota_descarte, ...resto } = reporte;
  return {
    ...resto,
    descartado: descartado_at ? { motivo: motivo_descarte ?? null, fecha: descartado_at } : null,
    ...(esPersonal ? { nota_descarte: nota_descarte ?? null, descartado_by_id: descartado_by_id ?? null } : {}),
  };
}

// Las filas de report_criterion se convierten en `criterios: ["riesgo", "sensible", ...]`.
const ORDEN_CRITERIOS = ["riesgo", "sensible", "via", "magnitud"];
function conCriterios(reporte) {
  const { report_criterion: filas, ...resto } = reporte;
  const claves = new Set((filas ?? []).map((f) => f.criterion_key));
  return { ...resto, criterios: ORDEN_CRITERIOS.filter((c) => claves.has(c)) };
}

function armar(reporte, settings, esPersonal) {
  return conCriterios(conDescarte(conEntidad(conCorreccion(reporte), settings, esPersonal), esPersonal));
}

async function preparar(reporte, esPersonal) {
  if (!reporte) return reporte;
  const settings = await SettingsService.get();
  return armar(reporte, settings, esPersonal);
}

async function prepararConDuplicados(reporte, esPersonal) {
  return DuplicatesService.anotarUno(await preparar(reporte, esPersonal));
}

// Quién puede ver cada reporte:
// - Personal: todos. En la lista, por defecto sin los descartados; con descartados="solo" solo esos y con
//   "incluir" todos.
// - Quien lo reportó: el suyo siempre (también si fue descartado o quedó fuera del distrito, para que sepa por qué).
// - El resto (público y otros vecinos): sin los descartados y sin los de fuera del distrito.
function visiblePara(reporte, viewer, descartados) {
  const descartado = Boolean(reporte.descartado_at);
  if (viewer.esPersonal) {
    if (descartados === "solo") return descartado;
    if (descartados === "incluir") return true;
    return !descartado;
  }
  if (viewer.userId && reporte.reporter_id === viewer.userId) return true;
  return !descartado && reporte.verificacion_ubicacion !== "fuera_jurisdiccion";
}

// Si hay un colegio, hospital, mercado o paradero a menos de 100 m, la urgencia sube un nivel
// (Baja a Media, Media a Alta). Solo si "Priorizar automáticamente" está activo en Settings.
// ai_urgency no se toca: sigue siendo la sugerencia original del clasificador.
function conUrgenciaPorEntorno(data, lugares, settings) {
  const sube = { Baja: "Media", Media: "Alta" };
  const nueva = sube[data.current_urgency];
  if (!settings?.ai_priority || lugares.length === 0 || !nueva) {
    return { ...data, lugares_cercanos: lugares, urgencia_subida: false };
  }
  return { ...data, current_urgency: nueva, lugares_cercanos: lugares, urgencia_subida: true };
}

function errorDeConflicto(mensaje) {
  const err = new Error(mensaje);
  err.status = 409;
  return err;
}

export const ReportsService = {
  /**
   * Lista de reportes. Sin `limite` devuelve todos (como siempre). Con `limite` (1 a 200) y `pagina` devuelve una
   * página ya filtrada en la base de datos, y `filtros` puede traer estado, categoria y q (texto en dirección,
   * código o descripción). Con paginación devuelve { reportes, paginacion: { total, pagina, limite, paginas } }.
   */
  list: async (viewer = ANONIMO, { descartados, limite, pagina = 1, estado, categoria, q } = {}) => {
    await revisarVencidos();
    await revisarAlertasProgramadas();
    if (limite !== undefined) {
      const [{ filas, total }, settings] = await Promise.all([
        ReportModel.findPagina({
          ver: { ...viewer, descartados },
          estado,
          categoria,
          q,
          pagina,
          limite,
        }),
        SettingsService.get(),
      ]);
      const listos = filas.map((r) => armar(r, settings, viewer.esPersonal));
      return {
        reportes: await DuplicatesService.anotarVarios(listos),
        paginacion: { total, pagina, limite, paginas: Math.max(1, Math.ceil(total / limite)) },
      };
    }
    const [reportes, settings] = await Promise.all([ReportModel.findAll(), SettingsService.get()]);
    const listos = reportes
      .filter((r) => visiblePara(r, viewer, descartados))
      .map((r) => armar(r, settings, viewer.esPersonal));
    return { reportes: await DuplicatesService.anotarVarios(listos), paginacion: null };
  },
  getById: async (id, viewer = ANONIMO) => {
    await revisarVencidos();
    await revisarAlertasProgramadas();
    const reporte = await ReportModel.findById(id);
    if (!reporte || !visiblePara(reporte, viewer, "incluir")) return null;
    return prepararConDuplicados(reporte, viewer.esPersonal);
  },
  /** Vista previa de la clasificación de un texto (la misma que se aplica al crear el reporte). */
  clasificar: async (body) => {
    const description = textoOpcional(body.description, 2000, "description");
    const category = textoOpcional(body.category, 50, "category")?.trim();
    const settings = await SettingsService.get();
    const { category: categoria, ai_category, ai_urgency, current_urgency, reasoning, criterios } =
      clasificarParaReporte(description, category, settings);
    return {
      categoria,
      sugerida: ai_category,
      urgencia: current_urgency,
      urgencia_sugerida: ai_urgency,
      razonamiento: reasoning,
      criterios,
      entidad_sugerida: settings.ai_entity ? (ENTIDAD_POR_CATEGORIA[categoria] ?? "municipalidad") : null,
    };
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
    // La clasificación y la urgencia las decide el servidor (no lo que mande el cliente).
    const { criterios, ...clasificacion } = clasificarParaReporte(data.description, data.category, settings);
    const creado = await ReportModel.create(
      conUrgenciaPorEntorno({ ...conUbic, ...clasificacion }, lugares, settings),
      criterios,
    );
    // Aviso inmediato al personal si es de urgencia alta (no espera más de unos segundos y nunca falla).
    await avisarReporteUrgente(creado, settings);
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
  /** Separa un reporte mal hecho, repetido o fuera del distrito. No se borra: se puede restaurar o eliminar. */
  descartar: async (id, body, performedById) => {
    const motivo = typeof body.motivo === "string" ? body.motivo.trim() : "";
    if (!MOTIVOS_DESCARTE.includes(motivo)) {
      throw errorDeValidacion(`motivo debe ser uno de: ${MOTIVOS_DESCARTE.join(", ")}`);
    }
    const note = textoOpcional(body.note, 300, "note")?.trim() || null;
    return prepararConDuplicados(await ReportModel.descartar(id, { motivo, note }, performedById), true);
  },
  /** Vuelve a mostrar un reporte descartado. Con confirmar_ubicacion: true también se da por buena su ubicación. */
  restaurar: async (id, body = {}) => {
    const restaurado = await ReportModel.restaurar(id, { confirmarUbicacion: body?.confirmar_ubicacion === true });
    return prepararConDuplicados(restaurado, true);
  },
  /** Elimina del todo un reporte que ya estaba descartado (y su foto). Devuelve false si no existe. */
  eliminar: async (id) => {
    const actual = await ReportModel.findById(id);
    if (!actual) return false;
    if (!actual.descartado_at) {
      throw errorDeConflicto("Primero descarta el reporte: solo se pueden eliminar los reportes descartados.");
    }
    await ReportModel.eliminar(id);
    await eliminarFotoSiEsNuestra(actual.photo_url);
    return true;
  },
  marcarVisto: async (id, performedById) =>
    prepararConDuplicados(await ReportModel.marcarVisto(id, performedById), true),
};

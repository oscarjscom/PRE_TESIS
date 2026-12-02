import { env } from "../config/env.js";
import { SettingsService } from "./settings.service.js";

// Reconocimiento de la foto del reporte (IDEAS-PENDIENTES.md #3), gratuito y sin llaves de API:
// un modelo CLIP (zero-shot) que corre dentro de la propia API con transformers.js. Compara la
// foto con descripciones de cada tipo de problema y devuelve cuál se parece más.
//
// - Es opcional y viene APAGADO (VISION_HABILITADA=true para encenderlo). En Vercel (funciones
//   sin servidor) no cabe el modelo, así que allí responde "no disponible" y la app sigue igual.
// - La librería NO está en package.json: se instala solo donde se use con `npm run vision:install`
//   (pesa unos 200 MB). Si falta, el análisis queda "no disponible", nunca rompe nada.
// - Es una SUGERENCIA, no una decisión: si la confianza es baja, se pide revisión humana.
export const MODELO = "Xenova/clip-vit-base-patch32";
export const CATEGORIAS = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua"];

// Varias descripciones por grupo y se suman sus probabilidades: es más estable que una sola frase.
// Los grupos que empiezan con "_" no son problemas: sirven para detectar fotos que no corresponden.
export const GRUPOS = {
  Bache: ["a photo of a pothole in the asphalt", "a photo of a damaged road with holes"],
  Vereda: ["a photo of a broken or cracked sidewalk", "a photo of a damaged pavement for pedestrians"],
  Escalón: ["a photo of damaged stairs", "a photo of broken concrete steps"],
  Alumbrado: ["a photo of a broken or dark street lamp", "a photo of a damaged lamp post with exposed wires"],
  Basura: ["a photo of a pile of garbage on the street", "a photo of litter and trash dumped on the sidewalk"],
  "Fuga de agua": [
    "a photo of water leaking from a broken pipe onto the street",
    "a photo of a flooded street with water running",
  ],
  _calle: [
    "a photo of a normal clean street without problems",
    "a photo of a wide avenue with cars",
    "a photo of a park or a city plaza",
  ],
  _persona: ["a photo of a person", "a selfie of a face"],
  _otro: ["a photo of the inside of a room", "a screenshot or a document", "a photo of an animal"],
};

const ETIQUETAS = Object.values(GRUPOS).flat();
const GRUPO_POR_ETIQUETA = new Map(Object.entries(GRUPOS).flatMap(([grupo, lista]) => lista.map((e) => [e, grupo])));

const redondear = (n) => Math.round(n * 100) / 100;

/**
 * Convierte la salida del modelo ([{ label, score }]) en una sugerencia.
 * - categoria / confianza: el tipo de problema que más se parece y su probabilidad (0 a 1).
 * - parece_problema: false si la foto se parece más a una calle sin problemas, una persona,
 *   un interior o un documento que a cualquier problema.
 * - confiable: parece un problema y la confianza llega al umbral de Settings (ai_threshold).
 */
export function interpretar(resultados, umbral) {
  const porGrupo = {};
  for (const { label, score } of resultados) {
    const grupo = GRUPO_POR_ETIQUETA.get(label);
    if (grupo) porGrupo[grupo] = (porGrupo[grupo] ?? 0) + score;
  }
  const categorias = CATEGORIAS.map((categoria) => ({ categoria, confianza: porGrupo[categoria] ?? 0 })).sort(
    (a, b) => b.confianza - a.confianza,
  );
  const sumaProblemas = categorias.reduce((total, c) => total + c.confianza, 0);
  const sumaNoProblemas = (porGrupo._calle ?? 0) + (porGrupo._persona ?? 0) + (porGrupo._otro ?? 0);
  const parece_problema = sumaProblemas > sumaNoProblemas;
  const mejor = categorias[0];
  return {
    categoria: mejor.categoria,
    confianza: redondear(mejor.confianza),
    parece_problema,
    confiable: parece_problema && mejor.confianza >= umbral,
    alternativas: categorias.slice(0, 3).map((c) => ({ categoria: c.categoria, confianza: redondear(c.confianza) })),
  };
}

let cargando = null;

async function cargarModelo() {
  // El nombre va en una variable para que el empaquetador de Vercel no intente incluir la
  // librería (no está instalada ahí a propósito).
  const nombre = "@huggingface/transformers";
  const lib = await import(nombre);
  lib.env.cacheDir = env.visionCacheDir;
  const clasificador = await lib.pipeline("zero-shot-image-classification", MODELO, { dtype: "q8" });
  return { lib, clasificador };
}

function modelo() {
  cargando ??= cargarModelo().catch((error) => {
    cargando = null; // permite reintentar en la siguiente petición
    throw error;
  });
  return cargando;
}

/** Carga el modelo al arrancar el servidor para que la primera foto no espere la descarga. */
export async function precargarVision() {
  if (!env.visionHabilitada) return;
  try {
    await modelo();
    console.log("Análisis de fotos listo (CLIP).");
  } catch (error) {
    console.warn(`Análisis de fotos no disponible: ${error.message}. ¿Corriste "npm run vision:install"?`);
  }
}

/** Analiza los bytes de una foto. Nunca lanza por el modelo: si no puede, responde { disponible: false }. */
export async function analizarFoto(bytes) {
  if (!env.visionHabilitada) {
    return { disponible: false, motivo: "El análisis de fotos no está activado en este servidor." };
  }
  const settings = await SettingsService.get();
  if (!settings.ai_classify) {
    return { disponible: false, motivo: "La clasificación automática está apagada en Configuración." };
  }
  try {
    const { lib, clasificador } = await modelo();
    const imagen = await lib.RawImage.fromBlob(new Blob([bytes]));
    const resultados = await clasificador(imagen, ETIQUETAS);
    return { disponible: true, modelo: MODELO, ...interpretar(resultados, settings.ai_threshold / 100) };
  } catch {
    return { disponible: false, motivo: "No se pudo analizar la foto en este momento." };
  }
}

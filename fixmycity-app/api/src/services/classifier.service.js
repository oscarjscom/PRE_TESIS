// Clasificación del reporte por reglas de texto: categoría, criterios de urgencia y urgencia.
// Antes vivía en el navegador (web/lib/classify.ts) y la API aceptaba lo que el front le mandara;
// ahora la decide el servidor a partir de la descripción, así nadie puede fijar la urgencia a mano
// al crear un reporte y los interruptores de Configuración (ai_classify, ai_priority) se aplican de verdad.
// Son las mismas reglas de siempre: palabras clave sobre el texto, sin modelo de IA ni costo.

export const CATEGORIAS = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua", "Otro"];

// El orden importa: gana la primera categoría cuyas palabras aparecen en el texto.
const PALABRAS_CATEGORIA = [
  ["Bache", ["bache", "hueco", "pista", "hundimiento", "asfalto", "cráter"]],
  ["Vereda", ["vereda", "acera", "sardinel", "loseta", "pavimento peatonal"]],
  ["Basura", ["basura", "desmonte", "residuo", "desperdicio", "botadero", "acumulación"]],
  ["Alumbrado", ["alumbrado", "poste", "luz", "luminaria", "foco", "oscur"]],
  ["Escalón", ["escalón", "escalon", "peldaño", "escalera", "gradas"]],
  ["Fuga de agua", ["fuga", "tubería", "tuberia", "caño", "chorro de agua"]],
];

// Los cuatro criterios de urgencia (también están en la tabla urgency_criterion).
export const CRITERIOS = {
  riesgo: {
    nombre: "riesgo para las personas",
    palabras: ["accidente", "caída", "cayó", "herid", "peligro", "pinchadura", "oscur", "insegur", "cable", "choque"],
  },
  sensible: {
    nombre: "cerca de un lugar sensible",
    palabras: ["colegio", "escuela", "nido", "hospital", "posta", "clínica", "mercado", "parque", "iglesia", "paradero"],
  },
  via: {
    nombre: "tipo de vía",
    palabras: ["av.", "avenida", "carretera", "carril", "vía principal", "autopista"],
  },
  magnitud: {
    nombre: "magnitud del daño",
    palabras: ["profund", "grande", "enorme", "toda la cuadra", "la cuadra", "varios", "hundimiento", "cráter"],
  },
};

export const URGENCIAS = ["Alta", "Media", "Baja"];

export function inferirCategoria(descripcion) {
  const texto = String(descripcion ?? "").toLowerCase();
  return PALABRAS_CATEGORIA.find(([, palabras]) => palabras.some((p) => texto.includes(p)))?.[0] ?? "Otro";
}

/** Los criterios de urgencia que menciona la descripción, en el orden de CRITERIOS. */
export function inferirCriterios(descripcion) {
  const texto = String(descripcion ?? "").toLowerCase();
  return Object.keys(CRITERIOS).filter((clave) => CRITERIOS[clave].palabras.some((p) => texto.includes(p)));
}

export function urgenciaPorCriterios(criterios) {
  if (criterios.length >= 2) return "Alta";
  if (criterios.length === 1) return "Media";
  return "Baja";
}

export function razonamiento(urgencia, criterios) {
  const baja = urgencia.toLowerCase();
  if (criterios.length === 0) {
    return `Sugerencia orientativa: urgencia ${baja}; la descripción no menciona riesgos, lugares sensibles, vía principal ni un daño grande.`;
  }
  const motivos = criterios.map((c) => CRITERIOS[c].nombre).join(", ");
  return `Sugerencia orientativa: urgencia ${baja} porque la descripción indica ${motivos}.`;
}

/** Categoría, criterios, urgencia y razonamiento de una descripción. */
export function clasificar(descripcion) {
  const categoria = inferirCategoria(descripcion);
  const criterios = inferirCriterios(descripcion);
  const urgencia = urgenciaPorCriterios(criterios);
  return { categoria, urgencia, criterios, razonamiento: razonamiento(urgencia, criterios) };
}

/**
 * Lo que se guarda en un reporte nuevo según Configuración:
 * - ai_classify encendido: la categoría sale del texto; si el texto no da pistas ("Otro"), se usa la que
 *   el vecino indicó (solo si es una categoría válida). Apagado: solo la del vecino, o "Otro".
 * - ai_priority encendido: urgencia, criterios y razonamiento salen del texto. Apagado: urgencia "Media"
 *   y sin sugerencia.
 * Nada de lo que mande el cliente fija la urgencia ni la sugerencia de la IA.
 */
export function clasificarParaReporte(descripcion, categoriaIndicada, settings) {
  const clasificado = clasificar(descripcion);
  const indicada = CATEGORIAS.includes(categoriaIndicada) ? categoriaIndicada : null;

  const ai_category = settings?.ai_classify ? clasificado.categoria : null;
  const category = ai_category && ai_category !== "Otro" ? ai_category : (indicada ?? "Otro");

  if (settings?.ai_priority) {
    return {
      category,
      ai_category,
      ai_urgency: clasificado.urgencia,
      current_urgency: clasificado.urgencia,
      reasoning: clasificado.razonamiento,
      criterios: clasificado.criterios,
    };
  }
  return { category, ai_category, ai_urgency: null, current_urgency: "Media", reasoning: null, criterios: [] };
}

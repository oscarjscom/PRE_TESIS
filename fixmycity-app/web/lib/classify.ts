import {
  URGENCY_CRITERIA,
  type ReportCategory,
  type ReportUrgency,
  type UrgencyCriterion,
} from "./reports";

// Sugiere una categoría y urgencia usando reglas de palabras clave.
// Es provisional: la clasificación definitiva debe hacerla el backend.

export interface Classification {
  categoria: ReportCategory;
  urgencia: ReportUrgency;
  razonamiento: string;
  criterios: UrgencyCriterion[];
}

const CATEGORY_KEYWORDS: Array<[ReportCategory, string[]]> = [
  ["Bache", ["bache", "hueco", "pista", "hundimiento", "asfalto", "cráter"]],
  ["Vereda", ["vereda", "acera", "sardinel", "loseta", "pavimento peatonal"]],
  ["Basura", ["basura", "desmonte", "residuo", "desperdicio", "botadero", "acumulación"]],
  ["Alumbrado", ["alumbrado", "poste", "luz", "luminaria", "foco", "oscur"]],
  ["Escalón", ["escalón", "escalon", "peldaño", "escalera", "gradas"]],
  ["Fuga de agua", ["fuga", "tubería", "tuberia", "caño", "chorro de agua"]],
];

const CRITERIA_KEYWORDS: Record<UrgencyCriterion, string[]> = {
  riesgo: [
    "accidente",
    "caída",
    "cayó",
    "herid",
    "peligro",
    "pinchadura",
    "oscur",
    "insegur",
    "cable",
    "choque",
  ],
  sensible: [
    "colegio",
    "escuela",
    "nido",
    "hospital",
    "posta",
    "clínica",
    "mercado",
    "parque",
    "iglesia",
    "paradero",
  ],
  via: ["av.", "avenida", "carretera", "carril", "vía principal", "autopista"],
  magnitud: [
    "profund",
    "grande",
    "enorme",
    "toda la cuadra",
    "la cuadra",
    "varios",
    "hundimiento",
    "cráter",
  ],
};

const SIMULATED_DELAY_MS = 600;

function inferCategory(text: string): ReportCategory {
  return CATEGORY_KEYWORDS.find(([, words]) => words.some((w) => text.includes(w)))?.[0] ?? "Otro";
}

export function inferCriteria(descripcion: string): UrgencyCriterion[] {
  const text = descripcion.toLowerCase();
  return (Object.keys(CRITERIA_KEYWORDS) as UrgencyCriterion[]).filter((key) =>
    CRITERIA_KEYWORDS[key].some((word) => text.includes(word)),
  );
}

function urgencyFor(criterios: UrgencyCriterion[]): ReportUrgency {
  if (criterios.length >= 2) return "Alta";
  if (criterios.length === 1) return "Media";
  return "Baja";
}

export async function classifyReport(descripcion: string): Promise<Classification> {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));
  const text = descripcion.toLowerCase();
  const categoria = inferCategory(text);
  const criterios = inferCriteria(descripcion);
  const urgencia = urgencyFor(criterios);
  const motivos = URGENCY_CRITERIA.filter(({ key }) => criterios.includes(key)).map(({ label }) =>
    label.toLowerCase(),
  );
  const razonamiento =
    motivos.length > 0
      ? `Sugerencia orientativa: urgencia ${urgencia.toLowerCase()} porque la descripción indica ${motivos.join(", ")}.`
      : `Sugerencia orientativa: urgencia ${urgencia.toLowerCase()}; la descripción no menciona riesgos, lugares sensibles, vía principal ni un daño grande.`;
  return { categoria, urgencia, razonamiento, criterios };
}

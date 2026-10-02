import type { ReportCategory, ReportUrgency, UrgencyCriterion } from "./reports";

const WEBHOOK_URL = "https://fixmycity.app.n8n.cloud/webhook/fixmycity/report";
const TIMEOUT_MS = 12_000;

export interface Classification {
  categoria: ReportCategory;
  urgencia: ReportUrgency;
  razonamiento: string;
  criterios: UrgencyCriterion[];
  fallback: boolean;
}

const CRITERIA_KEYWORDS: Record<UrgencyCriterion, string[]> = {
  riesgo: ["accidente", "caída", "cayó", "herid", "peligro", "pinchadura", "oscur", "insegur", "cable", "choque"],
  sensible: ["colegio", "escuela", "nido", "hospital", "posta", "clínica", "mercado", "parque", "iglesia", "paradero"],
  via: ["av.", "avenida", "carretera", "carril", "vía principal", "autopista"],
  magnitud: ["profund", "grande", "enorme", "toda la cuadra", "la cuadra", "varios", "hundimiento", "cráter"],
};

// Respaldo mientras el workflow de n8n no devuelva "criterios".
export function inferCriteria(descripcion: string): UrgencyCriterion[] {
  const text = descripcion.toLowerCase();
  return (Object.keys(CRITERIA_KEYWORDS) as UrgencyCriterion[]).filter((key) =>
    CRITERIA_KEYWORDS[key].some((word) => text.includes(word)),
  );
}

function normalizeCriteria(value: unknown): UrgencyCriterion[] | null {
  if (!Array.isArray(value)) return null;
  const found = new Set<UrgencyCriterion>();
  for (const item of value) {
    const v = String(item).toLowerCase();
    if (v.includes("riesgo") || v.includes("persona")) found.add("riesgo");
    if (v.includes("sensible") || v.includes("cercan") || v.includes("lugar")) found.add("sensible");
    if (v.includes("vía") || v.includes("via")) found.add("via");
    if (v.includes("magnitud") || v.includes("tamaño")) found.add("magnitud");
  }
  return [...found];
}

function fallbackFor(descripcion: string): Classification {
  return {
    categoria: "Otro",
    urgencia: "Media",
    razonamiento: "Clasificación automática no disponible; se asignó un valor por defecto. Revísalo manualmente.",
    criterios: inferCriteria(descripcion),
    fallback: true,
  };
}

function normalizeCategory(value: unknown): ReportCategory {
  const v = String(value ?? "").toLowerCase();
  if (v.includes("bache") || v.includes("vial") || v.includes("pista")) return "Bache";
  if (v.includes("basura") || v.includes("residuo") || v.includes("desmonte")) return "Basura";
  if (v.includes("alumbrado") || v.includes("luz") || v.includes("poste")) return "Alumbrado";
  return "Otro";
}

function normalizeUrgency(value: unknown): ReportUrgency {
  const v = String(value ?? "").toLowerCase();
  if (v.includes("alta") || v.includes("high") || v.includes("crít")) return "Alta";
  if (v.includes("baja") || v.includes("low")) return "Baja";
  return "Media";
}

function pick(payload: unknown): Record<string, unknown> {
  if (Array.isArray(payload)) return (payload[0] ?? {}) as Record<string, unknown>;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (obj['output'] && typeof obj['output'] === "object") return obj['output'] as Record<string, unknown>;
    if (obj['json'] && typeof obj['json'] === "object") return obj['json'] as Record<string, unknown>;
    return obj;
  }
  return {};
}

export async function classifyReport(descripcion: string): Promise<Classification> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ descripcion, description: descripcion }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return fallbackFor(descripcion);
    const text = await res.text();
    if (!text.trim()) return fallbackFor(descripcion);
    const data = pick(JSON.parse(text));
    return {
      categoria: normalizeCategory(data['categoria'] ?? data['category']),
      urgencia: normalizeUrgency(data['urgencia'] ?? data['urgency']),
      razonamiento: String(data['razonamiento'] ?? data['reasoning'] ?? "Clasificado automáticamente."),
      criterios: normalizeCriteria(data['criterios'] ?? data['criteria']) ?? inferCriteria(descripcion),
      fallback: false,
    };
  } catch {
    return fallbackFor(descripcion);
  }
}

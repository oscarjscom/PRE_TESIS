export type ReportCategory =
  | "Bache"
  | "Vereda"
  | "Escalón"
  | "Alumbrado"
  | "Basura"
  | "Fuga de agua"
  | "Otro";
export type ReportStatus = "Recibido" | "En proceso" | "Resuelto" | "Vencido";
export type ReportUrgency = "Alta" | "Media" | "Baja";
export type UrgencyCriterion = "riesgo" | "sensible" | "via" | "magnitud";

export const URGENCY_CRITERIA: Array<{ key: UrgencyCriterion; label: string; hint: string }> = [
  {
    key: "riesgo",
    label: "Riesgo para las personas",
    hint: "Puede causar accidentes, caídas o inseguridad.",
  },
  {
    key: "sensible",
    label: "Cerca de un lugar sensible",
    hint: "Colegio, hospital, mercado o paradero mencionado.",
  },
  { key: "via", label: "Tipo de vía", hint: "Avenida o vía principal con tránsito alto." },
  {
    key: "magnitud",
    label: "Magnitud del daño",
    hint: "Daño grande, profundo o que afecta toda la cuadra.",
  },
];

export const ALL_CATEGORIES: ReportCategory[] = [
  "Bache",
  "Vereda",
  "Escalón",
  "Alumbrado",
  "Basura",
  "Fuga de agua",
  "Otro",
];
export const ALL_URGENCIES: ReportUrgency[] = ["Alta", "Media", "Baja"];
export const ALL_STATUSES: ReportStatus[] = ["Recibido", "En proceso", "Resuelto", "Vencido"];

export interface Correction {
  by: string;
  date: string;
  note?: string;
}

export interface StatusEvent {
  status: ReportStatus;
  date: string;
  note?: string;
}

/** Nota de avance del personal municipal, independiente de un cambio de estado. */
export interface Avance {
  note: string;
  date: string;
  status: ReportStatus;
}

export type EntidadResponsable = "municipalidad" | "sedapal" | "luz_del_sur";

export const ENTIDADES: Record<EntidadResponsable, string> = {
  municipalidad: "Municipalidad de Ate",
  sedapal: "Sedapal",
  luz_del_sur: "Luz del Sur",
};

export interface LugarCercano {
  tipo: string;
  nombre?: string;
  /** Distancia al reporte, en metros. */
  distanciaM: number;
}

export interface PosibleDuplicado {
  id: string;
  code: string;
  /** Distancia al otro reporte, en metros. */
  distanciaM: number;
}

export interface Report {
  /** Identificador interno: el uuid de la API o el código en modo demostración. */
  id: string;
  /** Código visible para el vecino (por ejemplo, EXP-1240). */
  code: string;
  category: ReportCategory;
  address: string;
  zone: string;
  /** Distrito detectado por GPS (geocodificación inversa), no el zone_id autodeclarado. */
  distritoDetectado?: string | null;
  /** "sin_gps" | "sin_verificar" | "dentro_jurisdiccion" | "fuera_jurisdiccion" */
  verificacionUbicacion?: string;
  status: ReportStatus;
  timeAgo: string;
  reporter?: string;
  reporterId?: string;
  createdAt?: string;
  date?: string;
  priority?: ReportUrgency;
  description?: string;
  photoUrl?: string;
  coords?: { lat: number; lng: number };
  urgency?: ReportUrgency;
  reasoning?: string;
  criteria?: UrgencyCriterion[];
  aiCategory?: ReportCategory;
  aiUrgency?: ReportUrgency;
  correction?: Correction | undefined;
  /** Cuándo vio el personal el expediente por primera vez, con el mismo formato que las demás fechas. */
  vistoAt?: string;
  /** A quién le corresponde según el tipo de problema (la sugiere la API). */
  entidadSugerida?: EntidadResponsable;
  /** La entidad a la que el personal derivó el reporte. */
  entidadResponsable?: EntidadResponsable;
  /** Cuándo se derivó (ya formateado). */
  derivadoAt?: string;
  /** Nota de coordinación: solo la entrega la API al personal. */
  notaDerivacion?: string;
  /** Colegios, hospitales, mercados o paraderos a 100 m o menos. */
  lugaresCercanos?: LugarCercano[];
  /** La urgencia subió un nivel por esos lugares cercanos. */
  urgenciaSubida?: boolean;
  history?: StatusEvent[];
  /** Notas de avance del personal municipal, más reciente primero. */
  avances?: Avance[];
  /** Otros reportes no resueltos, del mismo tipo y cerca (la API los calcula; solo se muestran al personal). */
  posiblesDuplicados?: PosibleDuplicado[];
}

export function isCategory(value: unknown): value is ReportCategory {
  return typeof value === "string" && (ALL_CATEGORIES as string[]).includes(value);
}

export function isStatus(value: unknown): value is ReportStatus {
  return typeof value === "string" && (ALL_STATUSES as string[]).includes(value);
}

export function isUrgency(value: unknown): value is ReportUrgency {
  return typeof value === "string" && (ALL_URGENCIES as string[]).includes(value);
}

// Expedientes de ejemplo para el modo demostración (cuando no hay conexión con la API).
export const initialReports: Report[] = [
  {
    id: "EXP-1240",
    code: "EXP-1240",
    category: "Bache",
    address: "Av. Independencia 1250",
    zone: "Ate Centro",
    status: "En proceso",
    timeAgo: "hace 2 días",
    reporter: "M. Quispe",
    date: "10 SET 2026",
    priority: "Alta",
    urgency: "Alta",
    description: "Bache profundo en el carril derecho, ya causó dos pinchaduras.",
    reasoning:
      "Bache profundo en una avenida principal que ya dañó vehículos: hay riesgo de accidente para conductores y motociclistas.",
    criteria: ["riesgo", "via", "magnitud"],
    aiCategory: "Bache",
    aiUrgency: "Alta",
    coords: { lat: -12.0284, lng: -76.9184 },
    history: [
      { status: "Recibido", date: "10 SET 2026 · 09:12" },
      { status: "En proceso", date: "11 SET 2026 · 14:40", note: "Cuadrilla asignada" },
    ],
  },
  {
    id: "EXP-1233",
    code: "EXP-1233",
    category: "Alumbrado",
    address: "Calle Los Álamos 340",
    zone: "Ate Norte",
    status: "Recibido",
    timeAgo: "hoy, 08:15",
    reporter: "J. Huamán",
    date: "12 SET 2026",
    priority: "Alta",
    urgency: "Alta",
    description: "Poste apagado hace una semana, la cuadra queda a oscuras.",
    reasoning:
      "La cuadra completa queda sin luz de noche, lo que aumenta el riesgo de robos y caídas de peatones.",
    criteria: ["riesgo", "magnitud"],
    aiCategory: "Alumbrado",
    aiUrgency: "Alta",
    coords: { lat: -12.0198, lng: -76.9131 },
    history: [{ status: "Recibido", date: "12 SET 2026 · 08:15" }],
  },
  {
    id: "EXP-1201",
    code: "EXP-1201",
    category: "Basura",
    address: "Av. Próceres 880",
    zone: "Ate Sur",
    status: "Resuelto",
    timeAgo: "hace 5 días",
    reporter: "R. Cárdenas",
    date: "07 SET 2026",
    priority: "Media",
    urgency: "Media",
    description: "Acumulación de desmonte en la esquina del mercado.",
    reasoning:
      "Desmonte junto a un mercado en avenida transitada: afecta la salubridad, pero no hay riesgo inmediato de accidente.",
    criteria: ["sensible", "via"],
    aiCategory: "Basura",
    aiUrgency: "Media",
    coords: { lat: -12.0362, lng: -76.9209 },
    history: [
      { status: "Recibido", date: "07 SET 2026 · 07:30" },
      { status: "En proceso", date: "08 SET 2026 · 10:05" },
      { status: "Resuelto", date: "09 SET 2026 · 16:20", note: "Recojo completado" },
    ],
  },
  {
    id: "EXP-1188",
    code: "EXP-1188",
    category: "Bache",
    address: "Jr. San Martín 120",
    zone: "Ate Centro",
    status: "Vencido",
    timeAgo: "hace 8 días",
    reporter: "L. Torres",
    date: "04 SET 2026",
    priority: "Alta",
    urgency: "Alta",
    description: "Hundimiento de pista frente al colegio.",
    reasoning: "Hundimiento de pista en un jirón de tránsito bajo; se menciona un colegio cerca.",
    criteria: ["sensible", "riesgo"],
    aiCategory: "Bache",
    aiUrgency: "Media",
    correction: {
      by: "Personal municipal",
      date: "05 SET 2026 · 09:10",
      note: "Frente a un colegio con salida de alumnos: se eleva a Alta.",
    },
    coords: { lat: -12.0276, lng: -76.9155 },
    history: [
      { status: "Recibido", date: "04 SET 2026 · 11:00" },
      { status: "En proceso", date: "05 SET 2026 · 09:15" },
      { status: "Vencido", date: "11 SET 2026 · 00:00", note: "Superó el plazo de atención" },
    ],
  },
  {
    id: "EXP-1095",
    code: "EXP-1095",
    category: "Alumbrado",
    address: "Av. Próceres 880",
    zone: "Ate Sur",
    status: "Resuelto",
    timeAgo: "hace 12 días",
    reporter: "A. Vega",
    date: "31 AGO 2026",
    priority: "Baja",
    urgency: "Baja",
    description: "Luminaria intermitente en el paradero.",
    reasoning:
      "La luminaria todavía alumbra aunque de forma intermitente; el daño es menor y no deja la zona a oscuras.",
    criteria: [],
    aiCategory: "Alumbrado",
    aiUrgency: "Baja",
    coords: { lat: -12.0359, lng: -76.9198 },
    history: [
      { status: "Recibido", date: "31 AGO 2026 · 18:40" },
      { status: "Resuelto", date: "02 SET 2026 · 12:10" },
    ],
  },
];

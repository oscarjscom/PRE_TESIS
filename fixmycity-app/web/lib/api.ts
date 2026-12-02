// Cliente de la API de FixMyCity (Express). El frontend nunca habla directo con Supabase:
// todas las lecturas y escrituras pasan por estas rutas.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

export type ApiRole = "usuario" | "administrador";

export type IdentidadVerificada = "pendiente" | "verificada" | "no_coincide";

export interface ApiUser {
  id: string;
  name: string;
  phone?: string | null;
  email: string;
  role: ApiRole;
  identidad_verificada?: IdentidadVerificada;
  nombre_reniec?: string | null;
  /** Cargo del personal municipal (se edita en Configuración). */
  cargo?: string | null;
  created_at?: string;
}

/** Ajustes del panel municipal (tabla `settings` de una sola fila; solo administradores). */
export interface ApiSettings {
  id?: string;
  ai_classify: boolean;
  ai_priority: boolean;
  ai_entity: boolean;
  ai_duplicates: boolean;
  /** 50 a 95. */
  ai_threshold: number;
  /** Días de plazo por categoría (1 a 90). */
  deadlines: Record<string, number>;
  /** Radio para detectar duplicados, en metros (10 a 500). */
  duplicate_radius_m: number;
  alert_urgent: boolean;
  alert_overdue: boolean;
  alert_weekly: boolean;
  updated_at?: string;
}

export type ApiSettingsChanges = Partial<Omit<ApiSettings, "id" | "updated_at">>;

/** Aviso general de FixMyCity (mantenimientos, novedades). */
export interface ApiAviso {
  id: string;
  tipo: "mantenimiento" | "novedad" | "importante";
  titulo: string;
  mensaje: string;
  /** Fecha en ISO crudo. */
  created_at: string;
}

export type NuevoAviso = Pick<ApiAviso, "tipo" | "titulo" | "mensaje">;

export interface ApiSessionTokens {
  token: string;
  refreshToken: string;
  user: ApiUser;
}

export type VerificacionUbicacion =
  | "sin_gps"
  | "sin_verificar"
  | "dentro_jurisdiccion"
  | "fuera_jurisdiccion";

export interface ApiStatusEvent {
  id: string;
  status: string;
  note: string | null;
  date: string;
  performed_by_id: string | null;
}

/** Otro reporte no resuelto, de la misma categoría y cerca (lo calcula la API; solo para el panel). */
export interface ApiPosibleDuplicado {
  id: string;
  folio?: string | null;
  distancia_m: number;
}

/** Entidad a la que se deriva un reporte. */
export type ApiEntidad = "municipalidad" | "sedapal" | "luz_del_sur";

/** Colegio, hospital, mercado o paradero a 100 m o menos del reporte (OpenStreetMap). */
export interface ApiLugarCercano {
  tipo: string;
  nombre?: string | null;
  distancia_m: number;
}

/** Resultado del análisis de la foto con IA (si el servidor lo tiene encendido). */
export interface ApiAnalisisFoto {
  disponible: boolean;
  motivo?: string;
  categoria?: string;
  confianza?: number;
  /** false si la foto se parece más a una calle sin problemas, una persona o un documento. */
  parece_problema?: boolean;
  /** Parece un problema y la confianza llega al umbral configurado. */
  confiable?: boolean;
}

export interface ApiReport {
  id: string;
  folio?: string | null;
  category: string;
  zone_id: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  description?: string | null;
  photo_url?: string | null;
  status: string;
  ai_category?: string | null;
  ai_urgency?: string | null;
  current_urgency?: string | null;
  reasoning?: string | null;
  reporter_id?: string | null;
  distrito_detectado?: string | null;
  verificacion_ubicacion?: VerificacionUbicacion;
  created_at: string;
  /** Cuándo abrió el expediente el personal por primera vez (null = todavía no). */
  visto_at?: string | null;
  visto_by_id?: string | null;
  /** A quién le corresponde según el tipo (null si la sugerencia está apagada en Configuración). */
  entidad_sugerida?: ApiEntidad | null;
  /** La entidad que el personal confirmó (null hasta que se deriva). */
  entidad_responsable?: ApiEntidad | null;
  derivado_at?: string | null;
  /** Nota de coordinación: la API solo la entrega al personal. */
  nota_derivacion?: string | null;
  lugares_cercanos?: ApiLugarCercano[];
  /** true si por esos lugares la urgencia subió un nivel al crear el reporte. */
  urgencia_subida?: boolean;
  /** Última corrección de clasificación vigente (null = se mantiene la sugerencia original). */
  correccion?: { date: string; note: string | null } | null;
  status_event?: ApiStatusEvent[];
  posibles_duplicados?: ApiPosibleDuplicado[];
}

export interface ApiZone {
  id: string;
  name: string;
  district_id: string;
  district_name: string | null;
}

/** Campos que el frontend envía al crear un reporte. Nunca se envían estado ni autor. */
export interface NewReportBody {
  category: string;
  zone_id: string;
  address: string;
  description?: string;
  lat?: number;
  lng?: number;
  photo_url?: string;
  ai_category?: string;
  ai_urgency?: string;
  current_urgency?: string;
  reasoning?: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  token?: string;
  signal?: AbortSignal;
}

function messageFrom(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_URL) {
    throw new ApiError(0, "Falta configurar la dirección de la API (NEXT_PUBLIC_API_URL).");
  }

  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "No se pudo conectar con el servidor de FixMyCity.");
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      messageFrom(data) ?? `El servidor respondió con el código ${response.status}.`,
    );
  }

  return data as T;
}

export const api = {
  health: () => request<{ status: string }>("/health"),

  /** Registro público: siempre crea una cuenta de vecino, por eso no se envía el rol. */
  register: (input: { name: string; phone?: string; email: string; password: string; dni?: string }) =>
    request<ApiUser>("/api/auth/register", {
      method: "POST",
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
        ...(input.phone ? { phone: input.phone } : {}),
        ...(input.dni ? { dni: input.dni } : {}),
      },
    }),

  login: (input: { email: string; password: string }) =>
    request<ApiSessionTokens>("/api/auth/login", {
      method: "POST",
      body: { email: input.email, password: input.password },
    }),

  /** Cambia un refresh token por un par nuevo (el anterior queda revocado). */
  refresh: (refreshToken: string) =>
    request<ApiSessionTokens>("/api/auth/refresh", { method: "POST", body: { refreshToken } }),

  logout: (refreshToken: string) =>
    request<null>("/api/auth/logout", { method: "POST", body: { refreshToken } }),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/api/auth/forgot-password", { method: "POST", body: { email } }),

  resetPassword: (token: string, password: string) =>
    request<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: { token, password },
    }),

  verificarIdentidad: (dni: string, token: string) =>
    request<ApiUser>("/api/auth/verificar-identidad", { method: "POST", body: { dni }, token }),

  /** Autocompletar el nombre en el formulario de registro antes de crear la cuenta. */
  consultarDni: (dni: string, signal?: AbortSignal) =>
    request<{ fullName: string }>(`/api/auth/consultar-dni?numero=${encodeURIComponent(dni)}`, {
      signal,
    }),

  listZones: (signal?: AbortSignal) => request<ApiZone[]>("/api/zones", { signal }),

  listReports: (signal?: AbortSignal) => request<ApiReport[]>("/api/reports", { signal }),

  getReport: (id: string) => request<ApiReport>(`/api/reports/${encodeURIComponent(id)}`),

  createReport: (body: NewReportBody, token: string) =>
    request<ApiReport>("/api/reports", { method: "POST", body, token }),

  changeStatus: (id: string, status: string, token: string) =>
    request<ApiReport>(`/api/reports/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: { status },
      token,
    }),

  /** Analiza la foto antes de enviar el reporte (solo vecinos). Solo es una sugerencia. */
  analizarFoto: (photo: string, token: string, signal?: AbortSignal) =>
    request<ApiAnalisisFoto>("/api/reports/analizar-foto", { method: "POST", body: { photo }, token, signal }),

  /** Confirma o cambia la entidad a la que se deriva el reporte (solo administradores). */
  derivarReporte: (id: string, entidad: ApiEntidad, note: string | undefined, token: string) =>
    request<ApiReport>(`/api/reports/${encodeURIComponent(id)}/entidad`, {
      method: "PATCH",
      body: note?.trim() ? { entidad, note: note.trim() } : { entidad },
      token,
    }),

  /** Marca el expediente como visto por el personal (solo la primera vez; solo administradores). */
  markReportSeen: (id: string, token: string) =>
    request<ApiReport>(`/api/reports/${encodeURIComponent(id)}/visto`, { method: "PATCH", token }),

  /** Guarda la categoría y urgencia fijadas por el personal (solo administradores). */
  correctClassification: (
    id: string,
    body: { category: string; urgency: string; note?: string },
    token: string,
  ) =>
    request<ApiReport>(`/api/reports/${encodeURIComponent(id)}/classification`, {
      method: "PATCH",
      body,
      token,
    }),

  /** Nota de avance del personal municipal, independiente de un cambio de estado. */
  addReportNote: (id: string, note: string, token: string) =>
    request<ApiReport>(`/api/reports/${encodeURIComponent(id)}/notes`, {
      method: "POST",
      body: { note },
      token,
    }),

  /** Ajustes del panel municipal (solo administradores). */
  getSettings: (token: string, signal?: AbortSignal) =>
    request<ApiSettings>("/api/settings", { token, signal }),

  /** Guarda solo los ajustes enviados (solo administradores). */
  updateSettings: (changes: ApiSettingsChanges, token: string) =>
    request<ApiSettings>("/api/settings", { method: "PATCH", body: changes, token }),

  /** Avisos generales de FixMyCity, el más reciente primero (pública, sin token). */
  listAvisos: (signal?: AbortSignal) => request<ApiAviso[]>("/api/avisos", { signal }),

  /** Publica un aviso general (solo administradores). No hay ruta para borrarlo. */
  createAviso: (body: NuevoAviso, token: string) =>
    request<ApiAviso>("/api/avisos", { method: "POST", body, token }),

  /** Cargo del personal municipal (hasta 100 caracteres; vacío lo borra). */
  updateCargo: (cargo: string, token: string) =>
    request<ApiUser>("/api/auth/cargo", { method: "PATCH", body: { cargo }, token }),
};

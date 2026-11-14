// Avisos que todavía no vienen del backend (pieza lista para conectar).
//
// La vista de Notificaciones ya sabe mostrarlos. Cuando el backend tenga los datos, basta
// con llenar estas listas (por ejemplo, con un fetch a la API) sin tocar la vista:
//
// 1) AVISOS_FIXMYCITY: avisos generales de la plataforma (mantenimiento, novedades…).
//    Un endpoint posible: GET /api/avisos  ->  AvisoFixMyCity[]
//
// 2) Aviso "visto por la municipalidad": hoy el reporte solo tiene los estados Recibido,
//    En proceso, Resuelto y Vencido. Si el backend agrega cuándo la municipalidad abrió el
//    reporte (por ejemplo, un campo `visto_at` o un estado "En revisión"), la vista ya
//    tiene el texto y el ícono para mostrarlo (TIPOS_AVISO_REPORTE.visto).

export type TipoAvisoFixMyCity = "mantenimiento" | "novedad" | "importante";

export interface AvisoFixMyCity {
  id: string;
  tipo: TipoAvisoFixMyCity;
  titulo: string;
  mensaje: string;
  /** Fecha en texto, con el mismo formato que el resto de la app (14 NOV 2026 · 10:30). */
  fecha: string;
}

/** Avisos generales de FixMyCity. Vacío hasta que el backend los envíe. */
export const AVISOS_FIXMYCITY: AvisoFixMyCity[] = [];

/** Qué tipos de aviso recibe el vecino sobre sus reportes (también los que aún no llegan). */
export const TIPOS_AVISO_REPORTE = {
  recibido: { titulo: "Reporte recibido", disponible: true },
  visto: { titulo: "La municipalidad vio tu reporte", disponible: false },
  en_proceso: { titulo: "Tu reporte está en proceso", disponible: true },
  resuelto: { titulo: "Reporte resuelto", disponible: true },
  vencido: { titulo: "Plazo de atención superado", disponible: true },
} as const;

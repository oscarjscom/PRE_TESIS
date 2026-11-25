"use client";

// Avisos generales de FixMyCity (mantenimientos, novedades…): vienen de GET /api/avisos y se
// muestran en la pestaña "De FixMyCity" de Notificaciones. El personal municipal los publica
// desde la sección "Avisos" del panel (POST /api/avisos).
//
// El aviso "visto por la municipalidad" ya tiene backend (25-nov): cada reporte trae
// `visto_at` (null hasta que se marca) y hay PATCH /api/reports/:id/visto, para llamarlo UNA
// vez al abrir el expediente en el panel (idempotente: si ya tenía visto_at no lo cambia, así
// el vecino no recibe el aviso de nuevo cada vez que se reabre). Falta conectarlo:
// 1) llamar ese PATCH en PanelExpediente.tsx cuando el personal abre el expediente;
// 2) en NotificacionesView, agregar el aviso "visto" a partir de report.visto_at — no sale de
//    report.history como los demás, porque no es un cambio de estado (status_event).
// Cuando esté conectado, cambiar TIPOS_AVISO_REPORTE.visto.disponible a true.

import { useCallback, useEffect, useState } from "react";
import { api, API_URL, type ApiAviso } from "@/lib/api";
import { formatStamp } from "@/lib/fechas";

export type TipoAvisoFixMyCity = ApiAviso["tipo"];

export interface AvisoFixMyCity {
  id: string;
  tipo: TipoAvisoFixMyCity;
  titulo: string;
  mensaje: string;
  /** Fecha en texto, con el mismo formato que el resto de la app (14 NOV 2026 · 10:30). */
  fecha: string;
}

function convertir(a: ApiAviso): AvisoFixMyCity {
  const d = new Date(a.created_at);
  return {
    id: a.id,
    tipo: a.tipo,
    titulo: a.titulo,
    mensaje: a.mensaje,
    fecha: Number.isNaN(d.getTime()) ? "" : formatStamp(d),
  };
}

// Lo último que se trajo, para que al volver a la pantalla se vea al instante mientras se actualiza.
let ultimos: AvisoFixMyCity[] | null = null;

/** Avisos de FixMyCity desde la API (más reciente primero). */
export function useAvisosFixMyCity() {
  const [avisos, setAvisos] = useState<AvisoFixMyCity[]>(ultimos ?? []);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">(
    ultimos || !API_URL ? "listo" : "cargando",
  );

  const recargar = useCallback(() => {
    if (!API_URL) return;
    setEstado((e) => (e === "listo" ? e : "cargando"));
    api
      .listAvisos()
      .then((lista) => {
        ultimos = lista.map(convertir);
        setAvisos(ultimos);
        setEstado("listo");
      })
      .catch(() => setEstado("error"));
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { avisos, estado, recargar };
}

/** Qué tipos de aviso recibe el vecino sobre sus reportes (también los que aún no llegan). */
export const TIPOS_AVISO_REPORTE = {
  recibido: { titulo: "Reporte recibido", disponible: true },
  visto: { titulo: "La municipalidad vio tu reporte", disponible: false },
  en_proceso: { titulo: "Tu reporte está en proceso", disponible: true },
  resuelto: { titulo: "Reporte resuelto", disponible: true },
  vencido: { titulo: "Plazo de atención superado", disponible: true },
} as const;

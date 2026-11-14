"use client";

// Aviso de reportes nuevos en el botón "Mis reportes": cuenta los reportes del vecino que
// todavía no abrió (o que cambiaron de estado desde la última vez que los vio). Lo visto se
// guarda solo en este navegador (localStorage); no se envía nada al backend.

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import type { Report } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

const EVENTO = "fmc:reportes-vistos";

/** Un reporte cuenta como "visto" para un estado: si cambia de estado vuelve a ser nuevo. */
export function firmaReporte(r: Pick<Report, "id" | "status">) {
  return `${r.id}:${r.status}`;
}

function clave(usuario: string) {
  return `fmc:vistos:${usuario}`;
}

function leer(usuario: string): Set<string> | null {
  try {
    const crudo = window.localStorage.getItem(clave(usuario));
    return crudo ? new Set(JSON.parse(crudo) as string[]) : null;
  } catch {
    return null;
  }
}

function guardar(usuario: string, vistos: Set<string>) {
  try {
    window.localStorage.setItem(clave(usuario), JSON.stringify([...vistos]));
  } catch {
    // Sin almacenamiento (modo privado, etc.): el aviso solo dura mientras la página está abierta.
  }
  window.dispatchEvent(new CustomEvent(EVENTO));
}

export function useReportesNuevos() {
  const { reports, mode } = useReports();
  const { session, isVecino } = useAuth();
  const usuario = mode === "api" && isVecino && session ? session.user.id : null;

  const mios = useMemo(
    () => (usuario ? reports.filter((r) => r.reporterId === usuario) : []),
    [reports, usuario],
  );
  const [vistos, setVistos] = useState<Set<string> | null>(null);

  // Cargar lo visto y mantenerlo al día entre la barra, la lista y el detalle.
  useEffect(() => {
    if (!usuario) {
      setVistos(null);
      return;
    }
    const recargar = () => setVistos(leer(usuario) ?? new Set());
    const guardado = leer(usuario);
    if (guardado) setVistos(guardado);
    else if (mode === "api") {
      // Primera vez en este navegador: los reportes que ya existían no cuentan como nuevos.
      const inicial = new Set(mios.map(firmaReporte));
      guardar(usuario, inicial);
      setVistos(inicial);
    }
    window.addEventListener(EVENTO, recargar);
    window.addEventListener("storage", recargar);
    return () => {
      window.removeEventListener(EVENTO, recargar);
      window.removeEventListener("storage", recargar);
    };
    // Solo al cambiar de usuario o cuando terminan de cargar los reportes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario, mode]);

  const nuevos = useMemo(
    () => (vistos ? mios.filter((r) => !vistos.has(firmaReporte(r))) : []),
    [mios, vistos],
  );

  const marcarVisto = useCallback(
    (r: Pick<Report, "id" | "status">) => {
      if (!usuario) return;
      const actual = leer(usuario) ?? new Set<string>();
      if (actual.has(firmaReporte(r))) return;
      actual.add(firmaReporte(r));
      guardar(usuario, actual);
    },
    [usuario],
  );

  const esNuevo = useCallback(
    (r: Pick<Report, "id" | "status">) => Boolean(vistos && usuario && !vistos.has(firmaReporte(r))),
    [vistos, usuario],
  );

  return { cantidad: nuevos.length, esNuevo, marcarVisto };
}

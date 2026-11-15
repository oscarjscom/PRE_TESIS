"use client";

import { Info, RefreshCw } from "lucide-react";
import { useReports } from "@/lib/reports-store";

/** Indica de dónde vienen los datos: cargando, modo demostración o error de conexión. */
// sinDemo: en el panel municipal no existe modo demostración, así que si la API falla se
// dice que no hay conexión (sin mostrar expedientes de ejemplo).
export function DataNotice({ className = "mb-5", sinDemo = false }: { className?: string; sinDemo?: boolean }) {
  const { mode, notice, refresh } = useReports();

  if (mode === "api") return null;

  if (mode === "cargando") {
    return (
      <p role="status" className={`text-sm text-fg-subtle ${className}`}>
        Cargando reportes…
      </p>
    );
  }

  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warn-soft px-4 py-2.5 text-sm text-warn ${className}`}
    >
      <span className="flex min-w-0 items-start gap-2">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {sinDemo
          ? "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo."
          : (notice ?? "Modo demostración: se muestran expedientes de ejemplo.")}
      </span>
      <button
        type="button"
        onClick={() => void refresh()}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-semibold underline-offset-4 hover:underline focus-ring"
      >
        <RefreshCw aria-hidden="true" className="size-3.5" /> Reintentar
      </button>
    </div>
  );
}

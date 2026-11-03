"use client";

import { RefreshCw } from "lucide-react";
import { useReports } from "@/lib/reports-store";

/** Indica de dónde vienen los datos: cargando, modo demostración o error de conexión. */
export function DataNotice({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { mode, notice, refresh } = useReports();

  if (mode === "api") return null;

  const box =
    tone === "dark"
      ? "border-warning/40 bg-warning/10 text-paper/85"
      : "border-warning/50 bg-warning/10 text-ink/80";

  if (mode === "cargando") {
    return (
      <p role="status" className={`mb-5 rounded-md border px-3 py-2 text-xs ${box}`}>
        Cargando reportes desde el servidor…
      </p>
    );
  }

  return (
    <div
      role="status"
      className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs leading-relaxed ${box}`}
    >
      <span>{notice ?? "Modo demostración: se muestran expedientes de ejemplo."}</span>
      <button
        type="button"
        onClick={() => void refresh()}
        className="inline-flex items-center gap-1.5 rounded-md border border-current/30 px-2 py-1 font-mono text-[10px] uppercase focus-ring"
      >
        <RefreshCw aria-hidden="true" size={12} /> Reintentar
      </button>
    </div>
  );
}

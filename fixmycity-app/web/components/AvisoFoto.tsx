"use client";

// Aviso opcional al elegir la foto de un reporte: "La IA ve: Bache" o "Esta foto no parece un
// problema de la vía". Lo calcula el servidor con POST /api/reports/analizar-foto, pero solo si
// el análisis está encendido ahí (hoy no funciona en Vercel: responde "disponible: false") y es
// solo una sugerencia. Si no está disponible, falla o tarda, no se muestra nada: el formulario
// sigue exactamente igual.

import { useEffect, useState } from "react";
import { ScanSearch, TriangleAlert } from "lucide-react";
import { api, API_URL, type ApiAnalisisFoto } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function AvisoFoto({ photo, className }: { photo: string | null; className?: string }) {
  const { session, isVecino } = useAuth();
  const [analisis, setAnalisis] = useState<ApiAnalisisFoto | null>(null);
  const token = session?.token;

  useEffect(() => {
    setAnalisis(null);
    if (!photo || !API_URL || !isVecino || !token) return;
    const control = new AbortController();
    const limite = window.setTimeout(() => control.abort(), 20000);
    api
      .analizarFoto(photo, token, control.signal)
      .then(setAnalisis)
      .catch(() => {
        // Es solo una ayuda: si falla, el vecino sigue con su reporte como siempre.
      })
      .finally(() => window.clearTimeout(limite));
    return () => {
      control.abort();
      window.clearTimeout(limite);
    };
  }, [photo, token, isVecino]);

  if (!analisis?.disponible) return null;

  if (analisis.parece_problema === false) {
    return (
      <p
        role="status"
        className={cn("flex items-start gap-2 rounded-xl bg-[#ffb020]/10 px-3 py-2.5 text-[13px] text-[#f0c14d]", className)}
      >
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Esta foto no parece un problema de la vía. ¿Seguro que quieres enviarla?
      </p>
    );
  }
  if (!analisis.categoria) return null;
  return (
    <p role="status" className={cn("flex items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2.5 text-[13px] text-fg-muted", className)}>
      <ScanSearch aria-hidden="true" className="size-4 shrink-0 text-sun" />
      <span>
        La IA ve: <strong className="text-fg">{analisis.categoria}</strong>
        {analisis.confiable === false && " (no está del todo segura; el personal lo revisará)"}
      </span>
    </p>
  );
}

"use client";

// MAPA DE LA APP DEL CELULAR: el mapa ocupa toda la pantalla (en la web es una sección del
// inicio). Filtro por tipo arriba, botón "Cerca de mí" que usa el GPS del celular y, al tocar
// un pin, el mismo panel del reporte que la web. Solo lee datos (useReports): sin backend nuevo.

import { useMemo, useState } from "react";
import { LocateFixed } from "lucide-react";
import { ChipsCategoria } from "@/components/ChipsCategoria";
import { MapaOscuro, type PuntoMapa } from "@/components/MapaOscuro";
import { SiteShell } from "@/components/movil/SiteShell";
import { useAuth } from "@/lib/auth";
import type { ReportCategory } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

export function MapaView() {
  const { reports } = useReports();
  const { session } = useAuth();
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  const [elegido, setElegido] = useState<string | null>(null);
  const [punto, setPunto] = useState<PuntoMapa | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const visibles = useMemo(
    () => (tipo === null ? reports : reports.filter((r) => r.category === tipo)),
    [reports, tipo],
  );

  function cercaDeMi() {
    if (!("geolocation" in navigator)) {
      setAviso("Tu celular no permite usar la ubicación.");
      return;
    }
    setBuscando(true);
    setAviso(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPunto({ lat: p.coords.latitude, lng: p.coords.longitude, precision: p.coords.accuracy });
        setBuscando(false);
      },
      () => {
        setAviso("No pudimos obtener tu ubicación. Revisa el permiso del GPS.");
        setBuscando(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }

  return (
    <SiteShell>
      <div className="flex h-[calc(100dvh-3.5rem-4rem-env(safe-area-inset-bottom)-env(safe-area-inset-top))] flex-col">
        <div className="space-y-2 border-b border-white/10 bg-[#141311] px-3 py-2.5">
          <ChipsCategoria valor={tipo} onCambiar={setTipo} />
          {aviso && <p className="text-xs font-medium text-[#ff8a7a]">{aviso}</p>}
        </div>
        <MapaOscuro
          reportes={visibles}
          punto={punto}
          seleccionado={elegido}
          onSeleccionar={setElegido}
          className="min-h-0 flex-1"
          claseMapa="min-h-0 flex-1"
          idPropio={session?.user.id ?? null}
          pie={
            <button
              type="button"
              onClick={cercaDeMi}
              disabled={buscando}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1c1a17] bg-sun px-4 py-2.5 text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] disabled:opacity-70 focus-ring"
            >
              <LocateFixed aria-hidden="true" className="size-4" />
              {buscando ? "Buscando…" : punto ? "Actualizar mi ubicación" : "Cerca de mí"}
            </button>
          }
        />
      </div>
    </SiteShell>
  );
}

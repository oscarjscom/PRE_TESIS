"use client";

// Mapa del panel municipal: el mismo mapa oscuro de la web, con todos los reportes del
// distrito, filtros por tipo y estado, y la leyenda. Desde el panel de cada reporte se
// puede ir a gestionarlo en la bandeja. Solo lee datos (useReports); no cambia nada.

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChipsCategoria } from "@/components/ChipsCategoria";
import { LeyendaMapa } from "@/components/LeyendaMapa";
import { COLOR_ESTADO, MapaOscuro } from "@/components/MapaOscuro";
import { MuniShell } from "@/components/MuniShell";
import { ALL_STATUSES, type ReportCategory, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

export function MapaMunicipalView() {
  const { reports } = useReports();
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  const [estado, setEstado] = useState<ReportStatus | "Todos">("Todos");
  const [elegido, setElegido] = useState<string | null>(null);

  const visibles = useMemo(
    () =>
      reports.filter(
        (r) => (tipo === null || r.category === tipo) && (estado === "Todos" || r.status === estado),
      ),
    [reports, tipo, estado],
  );
  const sinUbicacion = visibles.filter((r) => !r.coords).length;

  return (
    <MuniShell
      title="Mapa de reportes"
      description="Dónde están los problemas del distrito. Toca un pin para ver el detalle y gestionarlo."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ChipsCategoria valor={tipo} onCambiar={setTipo} />
        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-1.5">
          {(["Todos", ...ALL_STATUSES] as const).map((s) => {
            const on = estado === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setEstado(s)}
                aria-pressed={on}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-ring",
                  on ? "border-sun bg-sun text-[#1c1a17]" : "border-white/12 bg-[#1a1917] text-white/80 hover:text-white",
                )}
              >
                {s !== "Todos" && <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[s] }} />}
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#121110]">
        <MapaOscuro
          reportes={visibles}
          punto={null}
          seleccionado={elegido}
          onSeleccionar={setElegido}
          lado="lg"
          className="lg:h-[640px]"
          claseMapa="h-[28rem] lg:h-auto lg:flex-1"
          accionPanel={(r) => (
            <Link
              href={`/municipalidad?id=${encodeURIComponent(r.id)}`}
              className="flex h-11 items-center justify-center rounded-xl border-2 border-[#1c1a17] bg-sun text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring"
            >
              Gestionar en la bandeja
            </Link>
          )}
        />
      </div>
      {sinUbicacion > 0 && (
        <p className="mt-2 text-xs text-white/50">
          {sinUbicacion} {sinUbicacion === 1 ? "reporte no tiene" : "reportes no tienen"} punto GPS y no aparece
          {sinUbicacion === 1 ? "" : "n"} en el mapa; están en la bandeja.
        </p>
      )}

      <LeyendaMapa className="mt-4" />
    </MuniShell>
  );
}

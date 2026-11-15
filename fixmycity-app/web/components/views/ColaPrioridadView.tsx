"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ListChecks, UserCheck, UserPlus } from "lucide-react";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MuniShell } from "@/components/MuniShell";
import { ReportPhoto } from "@/components/ReportPhoto";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { URGENCY_CRITERIA, type Report, type ReportUrgency } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const urgencyRank: Record<ReportUrgency, number> = { Alta: 3, Media: 2, Baja: 1 };
const statusRank: Record<Report["status"], number> = {
  Vencido: 3,
  Recibido: 2,
  "En proceso": 1,
  Resuelto: 0,
};

const franja: Record<ReportUrgency, string> = {
  Alta: "before:bg-[#ff6b5b]",
  Media: "before:bg-[#ffb020]",
  Baja: "before:bg-[#4ade80]",
};

const COLOR_URGENCIA: Record<ReportUrgency, string> = {
  Alta: "bg-bad-soft text-bad",
  Media: "bg-warn-soft text-warn",
  Baja: "bg-ok-soft text-ok",
};

export function ColaPrioridadView() {
  const { reports, setStatus } = useReports();
  const [assigning, setAssigning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Orden: urgencia, luego cantidad de criterios de riesgo, luego estado (vencidos primero).
  const queue = useMemo(
    () =>
      reports
        .filter((r) => r.status !== "Resuelto")
        .sort((a, b) => {
          const u = urgencyRank[b.urgency ?? "Media"] - urgencyRank[a.urgency ?? "Media"];
          if (u !== 0) return u;
          const c = (b.criteria?.length ?? 0) - (a.criteria?.length ?? 0);
          if (c !== 0) return c;
          return statusRank[b.status] - statusRank[a.status];
        }),
    [reports],
  );

  async function assign(report: Report) {
    setAssigning(report.id);
    setError(null);
    try {
      await setStatus(report.id, "En proceso");
    } catch (err) {
      setError(
        `${report.code}: ${err instanceof Error ? err.message : "No se pudo cambiar el estado del expediente."}`,
      );
    } finally {
      setAssigning(null);
    }
  }

  return (
    <MuniShell
      title="Cola de prioridad"
      description="Los reportes pendientes, ordenados por urgencia. El orden es una sugerencia: revísalo antes de asignar."
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-bad-soft px-4 py-2.5 text-sm font-medium text-bad">
          {error}
        </p>
      )}

      {queue.length === 0 ? (
        <EmptyState icon={ListChecks} title="Cola vacía">
          No hay expedientes pendientes por asignar.
        </EmptyState>
      ) : (
        <ol className="space-y-2.5">
          {queue.map((r, i) => {
            const urgency = r.urgency ?? "Media";
            const criterios = URGENCY_CRITERIA.filter(({ key }) => r.criteria?.includes(key));
            const Icono = CATEGORIAS[r.category].icon;
            return (
              <li
                key={r.id}
                className={cn(
                  "relative flex flex-wrap items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1a1917] p-4 pl-5 before:absolute before:inset-y-0 before:left-0 before:w-1.5 sm:flex-nowrap",
                  franja[urgency],
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold",
                    i < 3 ? "bg-sun text-[#1c1a17]" : "bg-white/[0.06] text-white/60",
                  )}
                  aria-label={`Puesto ${i + 1}`}
                >
                  {i + 1}
                </span>
                <span className="relative shrink-0">
                  <ReportPhoto report={r} className="size-14" />
                  <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#1a1917]">
                    <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                  </span>
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <Link
                    href={`/municipalidad?id=${encodeURIComponent(r.id)}`}
                    className="block truncate rounded text-[15px] font-semibold text-white hover:text-sun focus-ring"
                  >
                    {r.address}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-white/50">
                    <span className="font-mono">{r.code}</span> · {r.category} · {r.zone} · {r.timeAgo}
                  </p>
                  <ul
                    className="mt-2 flex flex-wrap gap-1.5"
                    aria-label="Criterios de urgencia detectados"
                  >
                    {criterios.map(({ key, label }) => (
                      <li
                        key={key}
                        className="rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-xs font-medium text-white/80"
                      >
                        {label}
                      </li>
                    ))}
                    {criterios.length === 0 && (
                      <li className="text-xs text-white/45">Sin criterios de riesgo</li>
                    )}
                    {r.correction && (
                      <li className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">
                        <UserCheck aria-hidden="true" className="size-3" /> Corregida
                      </li>
                    )}
                  </ul>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", COLOR_URGENCIA[urgency])}>
                    Urgencia {urgency.toLowerCase()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-white/85">
                    <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[r.status] }} />
                    {r.status}
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={r.status === "En proceso" ? "secondary" : "default"}
                  onClick={() => void assign(r)}
                  disabled={r.status === "En proceso" || assigning !== null}
                  className={cn(
                    "shrink-0",
                    r.status !== "En proceso" &&
                      "border-2 border-[#1c1a17] bg-sun text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] hover:bg-sun",
                  )}
                >
                  <UserPlus aria-hidden="true" />
                  {assigning === r.id
                    ? "Guardando…"
                    : r.status === "En proceso"
                      ? "En proceso"
                      : "Pasar a En proceso"}
                </Button>
              </li>
            );
          })}
        </ol>
      )}
    </MuniShell>
  );
}

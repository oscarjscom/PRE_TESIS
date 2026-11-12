"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ListChecks, UserCheck, UserPlus } from "lucide-react";
import { MuniShell } from "@/components/MuniShell";
import { ReportPhoto } from "@/components/ReportPhoto";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, StatusBadge, URGENCY_TONE, cardClass } from "@/components/ui/kit";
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
  Alta: "before:bg-bad",
  Media: "before:bg-warn",
  Baja: "before:bg-ok",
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
        `${report.code}: ${err instanceof Error ? err.message : "No se pudo asignar el expediente."}`,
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
        <ol className="space-y-3">
          {queue.map((r, i) => {
            const urgency = r.urgency ?? "Media";
            const criterios = URGENCY_CRITERIA.filter(({ key }) => r.criteria?.includes(key));
            return (
              <li
                key={r.id}
                className={cn(
                  cardClass,
                  "relative flex flex-wrap items-center gap-4 overflow-hidden p-4 pl-5 before:absolute before:inset-y-0 before:left-0 before:w-1.5 sm:flex-nowrap",
                  franja[urgency],
                )}
              >
                <span className="w-6 shrink-0 text-center font-display text-lg font-extrabold text-fg-subtle">
                  {i + 1}
                </span>
                <ReportPhoto report={r} className="size-14 shrink-0" />
                <div className="min-w-0 flex-1 basis-56">
                  <Link
                    href={`/reporte/${r.id}`}
                    className="block truncate rounded text-[15px] font-semibold hover:text-brand focus-ring"
                  >
                    {r.address}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-fg-subtle">
                    <span className="font-mono">{r.code}</span> · {r.category} · {r.zone} · {r.timeAgo}
                  </p>
                  <ul
                    className="mt-2 flex flex-wrap gap-1.5"
                    aria-label="Criterios de urgencia detectados"
                  >
                    {criterios.map(({ key, label }) => (
                      <li key={key}>
                        <Badge tone="neutral" className="px-2 py-0.5 font-medium">
                          {label}
                        </Badge>
                      </li>
                    ))}
                    {criterios.length === 0 && (
                      <li className="text-xs text-fg-subtle">Sin criterios de riesgo</li>
                    )}
                    {r.correction && (
                      <li>
                        <Badge tone="warn" className="px-2 py-0.5">
                          <UserCheck aria-hidden="true" className="size-3" /> Corregida
                        </Badge>
                      </li>
                    )}
                  </ul>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Badge tone={URGENCY_TONE[urgency]}>Urgencia {urgency.toLowerCase()}</Badge>
                  <StatusBadge status={r.status} />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={r.status === "En proceso" ? "secondary" : "default"}
                  onClick={() => void assign(r)}
                  disabled={r.status === "En proceso" || assigning !== null}
                  className="shrink-0"
                >
                  <UserPlus aria-hidden="true" />
                  {assigning === r.id
                    ? "Asignando…"
                    : r.status === "En proceso"
                      ? "Asignado"
                      : "Asignar"}
                </Button>
              </li>
            );
          })}
        </ol>
      )}
    </MuniShell>
  );
}

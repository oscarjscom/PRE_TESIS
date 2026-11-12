"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { Backdrop } from "@/components/ui/backdrop";
import { useMemo, useState } from "react";
import { ListChecks, LogOut, UserCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccessRequired } from "@/components/AccessRequired";
import { DataNotice } from "@/components/DataNotice";
import { ReportPhoto } from "@/components/ReportPhoto";
import { useMunicipalAccess } from "@/lib/municipal";
import { useReports } from "@/lib/reports-store";
import { URGENCY_CRITERIA, type Report, type ReportUrgency } from "@/lib/reports";

const urgencyRank: Record<ReportUrgency, number> = { Alta: 3, Media: 2, Baja: 1 };
const statusRank: Record<Report["status"], number> = {
  Vencido: 3,
  Recibido: 2,
  "En proceso": 1,
  Resuelto: 0,
};

const urgencyBadge: Record<ReportUrgency, string> = {
  Alta: "bg-destructive/20 text-danger-light",
  Media: "bg-warning/25 text-warning",
  Baja: "bg-safe/20 text-safe-light",
};

const urgencyAccent: Record<ReportUrgency, string> = {
  Alta: "border-l-destructive",
  Media: "border-l-warning",
  Baja: "border-l-safe",
};

export function ColaPrioridadView() {
  const { reports, setStatus } = useReports();
  const { checking, allowed, exit } = useMunicipalAccess();
  const [assigning, setAssigning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  if (checking) return <div className="min-h-screen bg-steel" />;
  if (!allowed) return <AccessRequired what="la cola de prioridad" />;

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-steel text-paper">
      <Backdrop word="PRIORIDAD" accent={3} shapes={6} />
      <AppNav
        links={[
          { name: "Panel municipal", href: "/municipalidad" },
          { name: "Analíticas", href: "/analiticas" },
          { name: "Ciudadano", href: "/ciudadano" },
          { name: "Configuración", href: "/configuracion" },
        ]}
        actions={[{ name: "Cerrar sesión", icon: LogOut, onClick: exit }]}
      />

      <main className="page-content px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <header className="mb-8 flex items-end justify-between gap-6 border-b-2 border-paper/20 pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-light">(03)</span>
            <div>
              <p className="font-mono text-[10px] uppercase text-paper/75">Triage</p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Cola de Prioridad</h1>
            </div>
          </div>
          <p className="hidden max-w-[30ch] font-mono text-[10px] uppercase leading-relaxed text-paper/75 sm:block">
            Orden orientativo según reglas de texto; requiere revisión municipal.
          </p>
        </header>

        <DataNotice tone="dark" />
        {error && (
          <p
            role="alert"
            className="mb-5 rounded-md border border-danger-light/50 bg-destructive/15 px-3 py-2 text-sm text-paper"
          >
            {error}
          </p>
        )}

        <div className="space-y-3">
          {queue.map((r, i) => {
            const urgency = r.urgency ?? "Media";
            return (
              <div
                key={r.id}
                className={`flex flex-wrap items-center gap-4 rounded-md border-l-4 bg-ink/40 p-4 shadow-document-dark transition duration-200 hover:bg-ink/55 sm:flex-nowrap ${urgencyAccent[urgency]}`}
              >
                <span className="w-6 shrink-0 text-center font-mono text-xs text-paper/75">
                  {i + 1}
                </span>
                <ReportPhoto report={r} className="report-photo--queue" compact />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                    {r.code} · {r.category} · {r.zone}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold">{r.address}</p>
                  <p className="mt-1 truncate text-xs text-paper/75">
                    {r.description ?? "Sin descripción adicional."}
                  </p>
                  <ul
                    className="mt-2 flex flex-wrap gap-1.5"
                    aria-label="Criterios de urgencia detectados"
                  >
                    {URGENCY_CRITERIA.filter(({ key }) => r.criteria?.includes(key)).map(
                      ({ key, label }) => (
                        <li
                          key={key}
                          className="rounded-sm bg-paper/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-paper/75"
                        >
                          {label}
                        </li>
                      ),
                    )}
                    {(r.criteria?.length ?? 0) === 0 && (
                      <li className="font-mono text-[9px] uppercase text-paper/75">
                        Sin criterios de riesgo
                      </li>
                    )}
                    {r.correction && (
                      <li className="inline-flex items-center gap-1 rounded-sm bg-warning/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-warning">
                        <UserCheck aria-hidden="true" size={10} /> Corregida por personal
                      </li>
                    )}
                  </ul>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-paper/75">{r.timeAgo}</span>
                <span
                  className={`shrink-0 rounded-full font-mono font-semibold uppercase tracking-wide ${urgencyBadge[urgency]} ${
                    urgency === "Alta" ? "px-3 py-1.5 text-[11px]" : "px-2.5 py-1 text-[10px]"
                  }`}
                >
                  {urgency}
                </span>
                <span className="shrink-0 rounded-full bg-paper/10 px-2.5 py-1 font-mono text-[10px] uppercase text-paper/70">
                  {r.status}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void assign(r)}
                  disabled={r.status === "En proceso" || assigning !== null}
                  className="shrink-0 font-bold"
                >
                  <UserPlus aria-hidden="true" />
                  {assigning === r.id
                    ? "Asignando…"
                    : r.status === "En proceso"
                      ? "Asignado"
                      : "Asignar"}
                </Button>
              </div>
            );
          })}
          {queue.length === 0 && (
            <div className="grid place-items-center rounded-lg border border-dashed border-paper/20 py-20 text-center text-paper/75">
              <ListChecks aria-hidden="true" size={32} />
              <p className="mt-3 font-bold text-paper">Cola vacía</p>
              <p className="mt-1 text-sm">No hay expedientes pendientes por asignar.</p>
            </div>
          )}
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

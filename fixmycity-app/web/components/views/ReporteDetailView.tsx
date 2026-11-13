"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, FileX2, MessageSquareText, TriangleAlert } from "lucide-react";
import { LocationPreviewMap } from "@/components/LocationPreviewMap";
import { ReportPhoto } from "@/components/ReportPhoto";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, StatusBadge, UrgencyBadge, cardClass } from "@/components/ui/kit";
import { ALL_STATUSES, type Report, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type LoadState = "buscando" | "listo" | "no-encontrado" | "error";

export function ReporteDetailView({ id }: { id: string }) {
  const { reports, mode, fetchReport } = useReports();
  const inStore = reports.find((r) => r.id === id || r.code === id) ?? null;
  const [fetched, setFetched] = useState<Report | null>(null);
  const [state, setState] = useState<LoadState>("buscando");

  useEffect(() => {
    if (inStore) {
      setState("listo");
      return;
    }
    if (mode === "cargando") return;
    let active = true;
    setState("buscando");
    fetchReport(id)
      .then((report) => {
        if (!active) return;
        setFetched(report);
        setState(report ? "listo" : "no-encontrado");
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
    // fetchReport cambia con cada lista; basta con reaccionar al id, al modo y a si ya está.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode, Boolean(inStore)]);

  const report = inStore ?? fetched;

  if (!report) {
    const loading = state === "buscando" || mode === "cargando";
    return (
      <SiteShell>
        <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={FileX2}
            title={
              loading
                ? "Buscando expediente…"
                : state === "error"
                  ? "No pudimos cargar el expediente"
                  : "Expediente no encontrado"
            }
          >
            {!loading && (
              <>
                <p>
                  {state === "error"
                    ? "Revisa tu conexión e inténtalo de nuevo."
                    : `El reporte ${id} no existe.`}
                </p>
                <Button asChild size="sm" className="mt-4">
                  <Link href="/ciudadano">Volver a mis reportes</Link>
                </Button>
              </>
            )}
          </EmptyState>
        </main>
      </SiteShell>
    );
  }

  const history = report.history ?? [{ status: report.status, date: report.date ?? "—" }];
  const doneMap = new Map<ReportStatus, string>();
  history.forEach((h) => doneMap.set(h.status, h.date));
  const timeline = ALL_STATUSES.filter((s) => s !== "Vencido" || doneMap.has("Vencido"));
  const fueraDeAte = report.verificacionUbicacion === "fuera_jurisdiccion";

  const fila = "flex items-start justify-between gap-6 py-3";

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <Link
          href="/ciudadano"
          className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-fg-muted hover:text-fg focus-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Mis reportes
        </Link>

        <header className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-sm font-semibold text-brand">{report.code}</p>
            <h1 className="mt-1 text-[28px] font-extrabold leading-tight sm:text-[32px]">
              {report.category}
            </h1>
            <p className="mt-1 text-[15px] text-fg-muted">{report.address}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={report.status} className="px-3 py-1.5 text-sm" />
            {report.urgency && (
              <UrgencyBadge urgency={report.urgency} className="px-3 py-1.5 text-sm" />
            )}
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="space-y-5">
            <section className={cn(cardClass, "p-4 sm:p-5")}>
              <ReportPhoto report={report} className="aspect-video w-full" caption />
              {report.description && (
                <blockquote className="mt-4 border-l-2 border-brand pl-4 text-[15px] leading-relaxed text-fg">
                  {report.description}
                </blockquote>
              )}
            </section>

            <section className={cn(cardClass, "px-5 py-2")} aria-label="Datos del reporte">
              <dl className="divide-y divide-line text-sm">
                <div className={fila}>
                  <dt className="text-fg-muted">Zona</dt>
                  <dd className="text-right font-semibold">{report.zone}</dd>
                </div>
                {fueraDeAte && (
                  <div className={fila}>
                    <dt className="text-fg-muted">Verificación GPS</dt>
                    <dd>
                      <Badge tone="warn">
                        <TriangleAlert aria-hidden="true" className="size-3.5" />
                        Fuera de Ate ({report.distritoDetectado ?? "distrito no identificado"})
                      </Badge>
                    </dd>
                  </div>
                )}
                {report.coords && (
                  <div className={fila}>
                    <dt className="text-fg-muted">Coordenadas</dt>
                    <dd className="font-mono text-[13px]">
                      {report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)}
                    </dd>
                  </div>
                )}
                <div className={fila}>
                  <dt className="text-fg-muted">Reportado por</dt>
                  <dd className="text-right font-semibold">{report.reporter ?? "Vecino/a"}</dd>
                </div>
                {report.reasoning && (
                  <div className="py-3">
                    <dt className="text-fg-muted">Clasificación sugerida</dt>
                    <dd className="mt-1 leading-relaxed">{report.reasoning}</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
            {report.coords && (
              <section className={cn(cardClass, "overflow-hidden")} aria-label="Ubicación en el mapa">
                <div className="relative h-52">
                  <LocationPreviewMap lat={report.coords.lat} lng={report.coords.lng} />
                </div>
              </section>
            )}

            <section className={cn(cardClass, "p-5")} aria-labelledby="seguimiento">
              <h2 id="seguimiento" className="text-base font-bold">
                Seguimiento
              </h2>
              <ol className="mt-5">
                {timeline.map((s, i) => {
                  const date = doneMap.get(s);
                  const isCurrent = report.status === s;
                  const note = history.find((h) => h.status === s)?.note;
                  const ultimo = i === timeline.length - 1;
                  return (
                    <li key={s} className="relative flex gap-3.5 pb-6 last:pb-0">
                      {!ultimo && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute left-[11px] top-6 h-full w-0.5",
                            date ? "bg-brand" : "bg-line",
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 grid size-6 shrink-0 place-items-center rounded-full",
                          isCurrent
                            ? "bg-brand-solid text-white ring-4 ring-brand/20"
                            : date
                              ? "bg-brand-solid text-white"
                              : "bg-surface ring-2 ring-line-strong",
                        )}
                      >
                        {date && <Check aria-hidden="true" className="size-3.5" />}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className={cn("text-sm font-semibold", !date && "text-fg-subtle")}>
                          {s}
                          {isCurrent && (
                            <span className="ml-2 text-xs font-medium text-brand">Estado actual</span>
                          )}
                        </p>
                        <p className="text-xs text-fg-subtle">{date ?? "Pendiente"}</p>
                        {note && <p className="mt-1 text-[13px] text-fg-muted">{note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {report.avances && report.avances.length > 0 && (
              <section className={cn(cardClass, "p-5")} aria-labelledby="avances">
                <h2 id="avances" className="flex items-center gap-2 text-base font-bold">
                  <MessageSquareText aria-hidden="true" className="size-[18px] text-fg-subtle" />
                  Avances
                </h2>
                <ul className="mt-4 space-y-4">
                  {report.avances.map((avance, i) => (
                    <li key={i} className="border-l-2 border-brand/40 pl-3.5">
                      <p className="text-[13px] font-semibold text-fg-subtle">{avance.date}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-fg">{avance.note}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
    </SiteShell>
  );
}

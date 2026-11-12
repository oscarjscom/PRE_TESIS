"use client";

import { ArrowLeft } from "lucide-react";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useEffect, useState } from "react";
import { ReportPhoto } from "@/components/ReportPhoto";
import { ALL_STATUSES, type Report, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

const urgencyStyle: Record<string, string> = {
  Alta: "bg-signal/15 text-signal-strong",
  Media: "bg-steel/15 text-steel",
  Baja: "bg-safe/15 text-safe",
};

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
      <div className="grid min-h-screen place-items-center bg-paper px-8 text-ink">
        <div className="text-center">
          <h1 className="font-display text-4xl tracking-tight">
            {loading
              ? "Buscando expediente…"
              : state === "error"
                ? "No pudimos cargar el expediente"
                : "Expediente no encontrado"}
          </h1>
          {!loading && (
            <p className="mt-2 text-sm text-ink/65">
              {state === "error"
                ? "Revisa tu conexión e inténtalo de nuevo."
                : `El reporte ${id} no existe.`}
            </p>
          )}
          <Link
            href="/ciudadano"
            className="mt-6 inline-block rounded-md bg-signal px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Volver a mis reportes
          </Link>
        </div>
      </div>
    );
  }

  const history = report.history ?? [{ status: report.status, date: report.date ?? "—" }];
  const doneMap = new Map<ReportStatus, string>();
  history.forEach((h) => doneMap.set(h.status, h.date));
  const timeline = ALL_STATUSES.filter((s) => s !== "Vencido" || doneMap.has("Vencido"));

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="EXPEDIENTE" accent={1} shapes={6} />
      <AppNav actions={[{ name: "Mis reportes", icon: ArrowLeft, href: "/ciudadano" }]} />

      <main className="px-8 py-12 md:px-14 md:py-16">
        <div className="mb-10 flex items-end justify-between gap-6 border-b-2 border-ink pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">
              Expediente {report.code}
            </p>
            <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
              {report.category}
            </h1>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${urgencyStyle[report.urgency ?? "Media"]}`}
          >
            Urgencia {report.urgency ?? "Media"}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ReportPhoto report={report} className="report-photo--wide" creditLink />

            <div className="mt-6 rounded-lg bg-card/60 p-5 ring-1 ring-ink/10">
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/65">Categoría</dt>
                  <dd className="font-bold">{report.category}</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/65">Dirección</dt>
                  <dd className="text-right font-bold">{report.address}</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/65">Sector</dt>
                  <dd className="font-semibold">{report.zone}</dd>
                </div>
                {report.verificacionUbicacion === "fuera_jurisdiccion" && (
                  <div className="flex justify-between gap-6">
                    <dt className="text-ink/65">Verificación GPS</dt>
                    <dd className="rounded-full bg-warning/15 px-2 py-0.5 text-right text-xs font-semibold text-warning">
                      Fuera de Ate ({report.distritoDetectado ?? "distrito no identificado"})
                    </dd>
                  </div>
                )}
                {report.coords && (
                  <div className="flex justify-between gap-6">
                    <dt className="text-ink/65">Coordenadas</dt>
                    <dd className="font-mono text-xs">
                      {report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/65">Reportado por</dt>
                  <dd className="font-semibold">{report.reporter ?? "Vecino/a"}</dd>
                </div>
              </dl>

              {report.description && (
                <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-pretty text-ink/80">
                  “{report.description}”
                </p>
              )}
              {report.reasoning && (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/65">
                  Clasificación automática: {report.reasoning}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/65">
              Línea de tiempo
            </p>
            <ol className="relative space-y-7 border-l-2 border-ink/15 pl-6">
              {timeline.map((s) => {
                const date = doneMap.get(s);
                const isCurrent = report.status === s;
                const note = history.find((h) => h.status === s)?.note;
                return (
                  <li key={s} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1 size-4 rounded-full border-2 ${
                        isCurrent
                          ? "border-signal bg-signal ring-4 ring-signal/20"
                          : date
                            ? "border-ink bg-ink"
                            : "border-ink/25 bg-paper"
                      }`}
                    />
                    <p
                      className={`font-display text-xl leading-none tracking-tight ${
                        date ? "text-ink" : "text-ink/65"
                      }`}
                    >
                      {s}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/65">
                      {date ?? "Pendiente"}
                    </p>
                    {note && <p className="mt-1 text-sm text-ink/65">{note}</p>}
                    {isCurrent && (
                      <span className="mt-2 inline-block rounded-full bg-signal/10 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-wide text-signal-strong">
                        Estado actual
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

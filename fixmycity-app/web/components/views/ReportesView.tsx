"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { useTemaClaroFijo } from "@/components/ThemeToggle";
import { Backdrop } from "@/components/ui/backdrop";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { ReportPhoto } from "@/components/ReportPhoto";
import { reportTime } from "@/lib/fechas";
import { useReports } from "@/lib/reports-store";
import {
  ALL_CATEGORIES,
  ALL_STATUSES,
  ATE_ZONES,
  type Report,
  type ReportCategory,
  type ReportStatus,
} from "@/lib/reports";

// El mapa usa Leaflet, que necesita el navegador.
const ReportsMap = dynamic(() => import("@/components/ReportsMap").then((m) => m.ReportsMap), {
  ssr: false,
});

const statusStyle: Record<ReportStatus, string> = {
  Recibido: "bg-signal/10 text-signal-strong",
  "En proceso": "bg-steel/10 text-steel",
  Resuelto: "bg-safe/10 text-safe",
  Vencido: "bg-destructive/10 text-destructive",
};

export function ReportesView() {
  // Vista pública, siempre en tema claro: no tiene botón para cambiarlo.
  useTemaClaroFijo();

  const { reports, mode } = useReports();

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "Todos">("Todos");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | "Todas">("Todas");
  const [sort, setSort] = useState<"recientes" | "antiguos">("recientes");
  const [zoneFilter, setZoneFilter] = useState("Todas");
  const [selected, setSelected] = useState<Report | null>(null);

  const stats = useMemo(
    () => ({
      total: reports.length,
      abiertos: reports.filter((r) => r.status === "Recibido" || r.status === "En proceso").length,
      resueltos: reports.filter((r) => r.status === "Resuelto").length,
      vencidos: reports.filter((r) => r.status === "Vencido").length,
    }),
    [reports],
  );

  const filtered = useMemo(() => {
    const list = reports.filter(
      (r) =>
        (statusFilter === "Todos" || r.status === statusFilter) &&
        (categoryFilter === "Todas" || r.category === categoryFilter) &&
        (zoneFilter === "Todas" || r.zone === zoneFilter),
    );
    const direction = sort === "recientes" ? -1 : 1;
    return [...list].sort((a, b) => direction * (reportTime(a) - reportTime(b)));
  }, [reports, statusFilter, categoryFilter, zoneFilter, sort]);

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="REPORTES" accent={1} shapes={6} />
      <AppNav
        actions={[
          { name: "Volver al inicio", icon: ArrowLeft, href: "/" },
          { name: "Reportar", icon: ArrowRight, href: "/ciudadano", variant: "solid" },
        ]}
      />

      <main className="page-content reports-workspace px-4 py-6 sm:px-8 md:px-10 md:py-7">
        <div className="reports-heading mb-5 flex items-end justify-between gap-6 border-b-2 border-ink pb-3">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-strong">(00)</span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">
                Transparencia
              </p>
              <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
                Reportes públicos
              </h1>
            </div>
          </div>
          <p className="hidden max-w-[34ch] text-sm text-pretty text-ink/65 md:block">
            Todo lo reportado en Ate: revisa el estado antes de reportar de nuevo lo mismo.
          </p>
        </div>
        <DataNotice />
        <p className="reports-data-note mb-4 text-xs leading-relaxed text-ink/65">
          {mode === "api"
            ? "Las fotos de referencia muestran lugares de Ate y no documentan cada incidencia. Consulta los créditos en el detalle."
            : "Los expedientes mostrados son referenciales. Las fotos muestran lugares de Ate y no documentan cada incidencia. Consulta los créditos en el detalle."}
        </p>

        <div className="reports-stats mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Reportados", value: stats.total, color: "text-ink" },
            { label: "Abiertos", value: stats.abiertos, color: "text-signal-strong" },
            { label: "Resueltos", value: stats.resueltos, color: "text-safe" },
            { label: "Vencidos", value: stats.vencidos, color: "text-destructive" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-lg bg-card p-4 shadow-document ring-1 ring-ink/10"
            >
              <p className={`font-display text-3xl leading-none ${s.color}`}>{s.value}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/65">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="reports-toolbar mb-3 flex flex-wrap items-center gap-3">
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | "Todos")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="Todos">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ReportCategory | "Todas")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="Todas">Todas las categorías</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrar por zona de Ate"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="Todas">Todo Ate</option>
            {ATE_ZONES.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
          <select
            aria-label="Ordenar reportes"
            value={sort}
            onChange={(e) => setSort(e.target.value as "recientes" | "antiguos")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="recientes">Más recientes</option>
            <option value="antiguos">Más antiguos</option>
          </select>
          <span className="ml-auto font-mono text-[11px] text-ink/65">
            {filtered.length} reporte{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="reports-workspace-grid">
          <section className="reports-list-panel" aria-label="Reportes">
            <div className="reports-list-heading">
              <h2>Reportes de Ate</h2>
              <span>{filtered.length} casos</span>
            </div>
            <div className="reports-list-scroll">
              {filtered.map((r) => (
                <Link key={r.id} href={`/reporte/${r.id}`} className="reports-list-item focus-ring">
                  <ReportPhoto report={r} className="report-photo--list" compact />
                  <span className="min-w-0">
                    <span className="reports-item-meta">
                      {r.code} · {r.category} · {r.zone}
                    </span>
                    <span className="reports-item-address">{r.address}</span>
                    <span className="reports-item-time">{r.timeAgo}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${statusStyle[r.status]}`}
                  >
                    {r.status}
                  </span>
                </Link>
              ))}
              {filtered.length === 0 && (
                <div className="grid place-items-center py-16 text-center text-ink/65">
                  {mode === "cargando" ? (
                    <p className="font-bold text-ink">Cargando reportes…</p>
                  ) : (
                    <>
                      <p className="font-bold text-ink">No hay casos con esos filtros</p>
                      <p className="mt-1 text-sm">Cambia o limpia los filtros para ver más.</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="reports-map-panel" aria-label="Mapa de reportes">
            <div className="reports-map-heading">
              <span>
                <MapPin size={15} aria-hidden="true" /> Mapa de Ate
              </span>
              <span>{zoneFilter === "Todas" ? "Distrito de Ate" : zoneFilter}</span>
            </div>
            <div className="reports-map-canvas">
              <ReportsMap
                reports={filtered}
                selectedId={selected?.id ?? null}
                onSelectReport={setSelected}
              />
              <aside
                className={`reports-map-detail ${selected ? "is-selected" : ""}`}
                aria-live="polite"
              >
                {selected ? (
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="reports-item-meta">
                          {selected.code} · {selected.zone}
                        </p>
                        <h3 className="mt-1 font-bold">{selected.category}</h3>
                      </div>
                      <button
                        onClick={() => setSelected(null)}
                        aria-label="Cerrar detalle del reporte"
                        className="shrink-0 rounded-full p-1 text-ink/65 hover:bg-ink/5 hover:text-ink"
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${statusStyle[selected.status]}`}
                    >
                      {selected.status}
                    </span>
                    <p className="mt-2 text-sm font-semibold">{selected.address}</p>
                    <p className="mt-1 text-xs text-ink/65">
                      {selected.description ?? "Sin descripción adicional."}
                    </p>
                    <ReportPhoto report={selected} className="report-photo--map" creditLink />
                    <Button asChild size="sm" className="mt-3 w-full font-bold">
                      <Link href={`/reporte/${selected.id}`}>
                        Ver seguimiento <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-ink/70">
                    <MapPin size={16} aria-hidden="true" /> Selecciona un punto para ver el reporte.
                  </p>
                )}
              </aside>
            </div>
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

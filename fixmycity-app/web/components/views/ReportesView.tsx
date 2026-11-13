"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, MapPin, SearchX, X } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { ReportPhoto } from "@/components/ReportPhoto";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, StatusBadge, cardClass, inputClass } from "@/components/ui/kit";
import { reportTime } from "@/lib/fechas";
import {
  ALL_CATEGORIES,
  ALL_STATUSES,
  type Report,
  type ReportCategory,
  type ReportStatus,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";
import { useZones } from "@/lib/zonas";

// El mapa usa Leaflet, que necesita el navegador.
const ReportsMap = dynamic(() => import("@/components/ReportsMap").then((m) => m.ReportsMap), {
  ssr: false,
});

const selectClass = cn(inputClass, "h-10 min-w-0 pr-8 text-sm sm:w-auto");

export function ReportesView() {
  const { reports, mode } = useReports();
  const zonas = useZones();

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "Todos">("Todos");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | "Todas">("Todas");
  const [zoneFilter, setZoneFilter] = useState("Todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const stats = useMemo(
    () => [
      { label: "Reportados", value: reports.length, tono: "text-fg" },
      {
        label: "En atención",
        value: reports.filter((r) => r.status === "Recibido" || r.status === "En proceso").length,
        tono: "text-brand",
      },
      {
        label: "Resueltos",
        value: reports.filter((r) => r.status === "Resuelto").length,
        tono: "text-ok",
      },
      {
        label: "Vencidos",
        value: reports.filter((r) => r.status === "Vencido").length,
        tono: "text-bad",
      },
    ],
    [reports],
  );

  const filtered = useMemo(
    () =>
      reports
        .filter(
          (r) =>
            (statusFilter === "Todos" || r.status === statusFilter) &&
            (categoryFilter === "Todas" || r.category === categoryFilter) &&
            (zoneFilter === "Todas" || r.zone === zoneFilter),
        )
        .sort((a, b) => reportTime(b) - reportTime(a)),
    [reports, statusFilter, categoryFilter, zoneFilter],
  );

  const selected = filtered.find((r) => r.id === selectedId) ?? null;
  const hayFiltros = statusFilter !== "Todos" || categoryFilter !== "Todas" || zoneFilter !== "Todas";

  function limpiar() {
    setStatusFilter("Todos");
    setCategoryFilter("Todas");
    setZoneFilter("Todas");
  }

  return (
    <SiteShell sinPie>
      <main className="mx-auto w-full max-w-7xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader
          eyebrow="Transparencia"
          title="Mapa de reportes"
          description="Todo lo reportado en Ate y en qué estado está. Revisa antes de reportar lo mismo."
          actions={
            <Button asChild>
              <Link href="/ciudadano">
                Reportar <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        <DataNotice />

        <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={cn(cardClass, "px-4 py-3.5")}>
              <dd className={cn("font-display text-2xl font-extrabold leading-none", s.tono)}>
                {s.value}
              </dd>
              <dt className="mt-1.5 text-xs font-medium text-fg-muted">{s.label}</dt>
            </div>
          ))}
        </dl>

        <div
          className="mb-4 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap"
          role="group"
          aria-label="Filtros"
        >
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | "Todos")}
            className={selectClass}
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
            className={selectClass}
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
            className={selectClass}
          >
            <option value="Todas">Todo Ate</option>
            {zonas.map((z) => (
              <option key={z.id} value={z.name}>
                {z.name}
              </option>
            ))}
          </select>
          {hayFiltros && (
            <Button type="button" variant="ghost" size="sm" onClick={limpiar}>
              <X aria-hidden="true" /> Limpiar
            </Button>
          )}
          <span className="ml-auto text-right text-sm text-fg-muted" aria-live="polite">
            {filtered.length} resultado{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          {/* Mapa: primero en celular, a la derecha en escritorio */}
          <section
            className={cn(
              cardClass,
              "relative order-first h-80 overflow-hidden lg:sticky lg:top-20 lg:order-last lg:h-[calc(100dvh-7rem)] lg:min-h-[28rem]",
            )}
            aria-label="Mapa de reportes"
          >
            <ReportsMap
              reports={filtered}
              selectedId={selected?.id ?? null}
              onSelectReport={(r: Report) => setSelectedId(r.id)}
            />
            {selected && (
              <aside
                className="absolute inset-x-3 bottom-3 z-[500] animate-rise rounded-2xl border border-line bg-surface p-4 shadow-pop sm:inset-x-auto sm:left-3 sm:top-3 sm:bottom-auto sm:w-80"
                aria-live="polite"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-fg-subtle">
                      {selected.code} · {selected.zone}
                    </p>
                    <h3 className="mt-0.5 truncate text-base font-bold">{selected.category}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Cerrar detalle"
                    className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-fg-subtle hover:bg-surface-2 hover:text-fg focus-ring"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
                <div className="mt-3 flex gap-3">
                  <ReportPhoto report={selected} className="size-16 shrink-0" />
                  <div className="min-w-0">
                    <StatusBadge status={selected.status} />
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium">{selected.address}</p>
                  </div>
                </div>
                <Button asChild size="sm" className="mt-3 w-full">
                  <Link href={`/reporte/${selected.id}`}>
                    Ver seguimiento <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </aside>
            )}
          </section>

          {/* Lista */}
          <section aria-label="Lista de reportes">
            {filtered.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={mode === "cargando" ? "Cargando reportes…" : "No hay reportes con esos filtros"}
              >
                {mode !== "cargando" && hayFiltros && (
                  <Button type="button" variant="outline" size="sm" onClick={limpiar} className="mt-3">
                    Limpiar filtros
                  </Button>
                )}
              </EmptyState>
            ) : (
              <ul className="space-y-2.5">
                {filtered.map((r) => {
                  const on = r.id === selected?.id;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(on ? null : r.id)}
                        aria-pressed={on}
                        className={cn(
                          cardClass,
                          "flex w-full items-center gap-3.5 p-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-brand focus-ring",
                          on && "border-brand ring-2 ring-brand/20",
                        )}
                      >
                        <ReportPhoto report={r} className="size-14 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{r.address}</span>
                          <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-fg-subtle">
                            <MapPin aria-hidden="true" className="size-3 shrink-0" />
                            {r.zone} · {r.category} · {r.timeAgo}
                          </span>
                        </span>
                        <StatusBadge status={r.status} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </SiteShell>
  );
}

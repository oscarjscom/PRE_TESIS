"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SearchX, X } from "lucide-react";
import { ChipsCategoria, NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { DataNotice } from "@/components/DataNotice";
import { LeyendaMapa } from "@/components/LeyendaMapa";
import { COLOR_ESTADO, MapaOscuro } from "@/components/MapaOscuro";
import { BOTON_SOL } from "@/components/ui/boton-sol";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, cardClass, inputClass } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { ALL_STATUSES, type ReportCategory, type ReportStatus } from "@/lib/reports";
import { useAuth } from "@/lib/auth";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";
import { useZones } from "@/lib/zonas";

const selectClass = cn(inputClass, "h-9 min-w-0 flex-1 rounded-full pr-8 text-xs");

/** Mapa de reportes: estadísticas, filtros, lista, mapa oscuro y leyenda. Es una sección del inicio. */
export function MapaReportes() {
  const { reports, mode } = useReports();
  const { session, isVecino } = useAuth();
  const zonas = useZones();

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "Todos">("Todos");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | null>(null);
  const [zoneFilter, setZoneFilter] = useState("Todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lista = useRef<HTMLUListElement>(null);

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
            (categoryFilter === null || r.category === categoryFilter) &&
            (zoneFilter === "Todas" || r.zone === zoneFilter),
        )
        .sort((a, b) => reportTime(b) - reportTime(a)),
    [reports, statusFilter, categoryFilter, zoneFilter],
  );

  const selected = filtered.find((r) => r.id === selectedId) ?? null;
  const hayFiltros = statusFilter !== "Todos" || categoryFilter !== null || zoneFilter !== "Todas";

  // Si se elige un pin en el mapa, la lista se mueve hasta ese reporte (solo la lista,
  // sin mover la página).
  useEffect(() => {
    if (!selectedId || !lista.current) return;
    const fila = lista.current.querySelector<HTMLElement>(`[data-reporte="${CSS.escape(selectedId)}"]`);
    const caja = lista.current.parentElement;
    if (!fila || !caja) return;
    const arriba = fila.offsetTop - lista.current.offsetTop;
    if (arriba < caja.scrollTop || arriba + fila.offsetHeight > caja.scrollTop + caja.clientHeight) {
      caja.scrollTo({ top: arriba - 12, behavior: "smooth" });
    }
  }, [selectedId]);

  function limpiar() {
    setStatusFilter("Todos");
    setCategoryFilter(null);
    setZoneFilter("Todas");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-20">
      <PageHeader
        eyebrow="Transparencia"
        title="Mapa de reportes"
        description="Todo lo reportado en Ate y en qué estado está. Revisa antes de reportar lo mismo."
        actions={
          <Button asChild className={BOTON_SOL}>
            <Link href="/ciudadano">Reportar</Link>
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

      {/* Ventana: lista y filtros a la izquierda, mapa oscuro a la derecha */}
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]">
        <div className="flex flex-col-reverse lg:h-[640px] lg:flex-row">
          <section
            aria-label="Lista de reportes"
            className="flex min-h-0 flex-col bg-[#161513] lg:w-[400px] lg:shrink-0 lg:border-r lg:border-white/10"
          >
            <div className="space-y-3 border-b border-white/10 px-4 py-4" role="group" aria-label="Filtros">
              <ChipsCategoria valor={categoryFilter} onCambiar={setCategoryFilter} />
              <div className="flex items-center gap-2">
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
              </div>
              <div className="flex items-center justify-between text-xs text-fg-subtle">
                <span aria-live="polite">
                  {filtered.length} resultado{filtered.length === 1 ? "" : "s"}
                </span>
                {hayFiltros && (
                  <button
                    type="button"
                    onClick={limpiar}
                    className="inline-flex items-center gap-1 rounded font-semibold text-sun hover:underline focus-ring"
                  >
                    <X aria-hidden="true" className="size-3.5" /> Limpiar filtros
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[26rem] min-h-0 flex-1 overflow-y-auto p-3 [scrollbar-color:rgb(255_255_255_/_0.18)_transparent] [scrollbar-width:thin] lg:max-h-none">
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
                <ul ref={lista} className="relative space-y-1.5">
                  {filtered.map((r) => {
                    const on = r.id === selected?.id;
                    const Icono = CATEGORIAS[r.category].icon;
                    return (
                      <li key={r.id} data-reporte={r.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(on ? null : r.id)}
                          aria-pressed={on}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors duration-150 focus-ring",
                            on
                              ? "border-[#4ade80] bg-[#4ade80]/[0.07]"
                              : "border-transparent hover:bg-white/[0.04]",
                          )}
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                            <Icono aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-white">{r.address}</span>
                            <span className="mt-0.5 block truncate text-xs text-white/55">
                              {NOMBRE_CORTO[r.category]} · {r.zone} · {r.timeAgo}
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-white/80">
                            <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[r.status] }} />
                            {r.status}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          <MapaOscuro
            reportes={filtered}
            punto={null}
            seleccionado={selected?.id ?? null}
            onSeleccionar={setSelectedId}
            className="lg:min-w-0 lg:flex-1"
            claseMapa="h-80 sm:h-96 lg:h-auto lg:flex-1"
            lado="lg"
            idPropio={isVecino && session ? session.user.id : null}
          />
        </div>
      </div>

      <LeyendaMapa className="mt-4" />
    </div>
  );
}

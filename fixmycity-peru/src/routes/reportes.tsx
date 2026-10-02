import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, MapPin, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportsMap } from "@/components/ReportsMap";
import { useReports } from "@/lib/reports-store";
import type { Report, ReportCategory, ReportStatus } from "@/lib/reports";
import potholeImg from "@/assets/pothole.jpg";

export const Route = createFileRoute("/reportes")({
  head: () => ({
    meta: [
      { title: "Reportes públicos — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Todos los reportes ciudadanos de Ate, Lima: estado, categoría y ubicación en el mapa. Transparencia y evita duplicados.",
      },
    ],
  }),
  component: ReportesPage,
});

const statusStyle: Record<ReportStatus, string> = {
  Recibido: "bg-signal/10 text-signal",
  "En proceso": "bg-steel/10 text-steel",
  Resuelto: "bg-safe/10 text-safe",
  Vencido: "bg-destructive/10 text-destructive",
};

const zones = ["Ate Centro", "Ate Norte", "Ate Sur", "Huaycán", "Santa Clara"];
const categories: ReportCategory[] = ["Bache", "Basura", "Alumbrado", "Otro"];
const statuses: ReportStatus[] = ["Recibido", "En proceso", "Resuelto", "Vencido"];

function ReportesPage() {
  const { reports } = useReports();
  const mapSectionRef = useRef<HTMLDivElement>(null);

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "Todos">("Todos");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | "Todas">("Todas");
  const [sort, setSort] = useState<"recientes" | "antiguos">("recientes");
  const [zone, setZone] = useState(zones[0]!);
  const [mapZone, setMapZone] = useState<string | null>(null);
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
    let list = reports.filter(
      (r) =>
        (statusFilter === "Todos" || r.status === statusFilter) &&
        (categoryFilter === "Todas" || r.category === categoryFilter),
    );
    list = [...list].sort((a, b) => (sort === "recientes" ? 1 : -1) * ((a.date ?? "") < (b.date ?? "") ? 1 : -1));
    return list;
  }, [reports, statusFilter, categoryFilter, sort]);

  const mapReports = useMemo(
    () => (mapZone ? reports.filter((r) => r.zone === mapZone) : reports),
    [reports, mapZone],
  );

  function goToMap() {
    setMapZone(zone);
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <nav className="flex min-h-16 items-center justify-between gap-3 border-b-2 border-ink px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal font-display text-sm text-signal">
            A
          </span>
          <span className="text-lg font-black tracking-tight">FixMyCity</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/ciudadano">Reportar <ArrowRight aria-hidden="true" /></Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/municipalidad">Municipalidad <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </nav>

      <main className="px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <div className="mb-10 flex items-end justify-between gap-6 border-b-2 border-ink pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal">(00)</span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/50">Transparencia</p>
              <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
                Reportes públicos
              </h1>
            </div>
          </div>
          <p className="hidden max-w-[34ch] text-sm text-pretty text-ink/60 md:block">
            Todo lo reportado en Ate: revisa el estado antes de reportar de nuevo lo mismo.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Reportados", value: stats.total, color: "text-ink" },
            { label: "Abiertos", value: stats.abiertos, color: "text-signal" },
            { label: "Resueltos", value: stats.resueltos, color: "text-safe" },
            { label: "Vencidos", value: stats.vencidos, color: "text-destructive" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-card p-4 shadow-document ring-1 ring-ink/10">
              <p className={`font-display text-3xl leading-none ${s.color}`}>{s.value}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | "Todos")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="Todos">Todos los estados</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ReportCategory | "Todas")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="Todas">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "recientes" | "antiguos")}
            className="rounded-md border border-ink/15 bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-signal"
          >
            <option value="recientes">Más recientes</option>
            <option value="antiguos">Más antiguos</option>
          </select>
          <span className="ml-auto font-mono text-[11px] text-ink/50">
            {filtered.length} reporte{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="space-y-3">
          {filtered.map((r) => (
            <Link
              key={r.id}
              to="/reporte/$id"
              params={{ id: r.id }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring"
            >
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-ink/40">
                  {r.id} · {r.category} · {r.zone}
                </p>
                <p className="mt-0.5 truncate text-sm font-bold">{r.address}</p>
                <p className="mt-1 font-mono text-[10px] text-ink/40">{r.timeAgo}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${statusStyle[r.status]}`}
              >
                {r.status}
              </span>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 py-16 text-center text-ink/60">
              <p className="font-bold text-ink">Nada por aquí</p>
              <p className="mt-1 text-sm">Prueba con otro estado o categoría.</p>
            </div>
          )}
        </div>

        <div className="mt-12 rounded-lg bg-signal/10 p-6 ring-1 ring-signal/30 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
                Ver en el mapa
              </p>
              <h2 className="mt-1 font-display text-2xl leading-none md:text-3xl">
                Reportes de tu sector
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="rounded-md border border-ink/15 bg-card px-3 py-2.5 text-sm font-bold outline-none focus:border-signal"
              >
                {zones.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
              <Button onClick={goToMap} className="font-bold">
                Ver mapa <Search aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        <div ref={mapSectionRef} className="mt-8 scroll-mt-8">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
              <MapPin size={14} className="text-signal" aria-hidden="true" />
              {mapZone ? `Mapa · ${mapZone}` : "Mapa · Ate, Lima (todos los sectores)"}
            </p>
            {mapZone && (
              <button
                onClick={() => setMapZone(null)}
                className="font-mono text-[10px] uppercase text-ink/50 underline-offset-2 hover:text-signal hover:underline"
              >
                Ver todos
              </button>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="h-[460px] overflow-hidden rounded-lg shadow-document ring-1 ring-ink/10 lg:col-span-8">
              <ReportsMap reports={mapReports} selectedId={selected?.id ?? null} onSelectReport={setSelected} />
            </div>

            <div className="h-[460px] overflow-y-auto rounded-lg bg-card shadow-document ring-1 ring-ink/10 lg:col-span-4">
              {selected ? (
                <div className="p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-ink/40">
                        {selected.id} · {selected.zone}
                      </p>
                      <h3 className="mt-1 font-display text-2xl leading-none">{selected.category}</h3>
                    </div>
                    <button
                      onClick={() => setSelected(null)}
                      aria-label="Cerrar detalle"
                      className="shrink-0 rounded-full p-1 text-ink/40 hover:bg-ink/5 hover:text-ink"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <img
                    src={selected.photoUrl ?? potholeImg}
                    alt={`Evidencia de ${selected.category} en ${selected.address}`}
                    className="aspect-[16/10] w-full rounded-md object-cover outline-1 -outline-offset-1 outline-ink/10"
                  />

                  <span
                    className={`mt-4 inline-block rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${statusStyle[selected.status]}`}
                  >
                    {selected.status}
                  </span>

                  <p className="mt-3 text-sm font-bold">{selected.address}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink/45">
                    {selected.timeAgo} · Reportado por {selected.reporter ?? "Vecino/a"}
                  </p>

                  {selected.description && (
                    <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-pretty text-ink/75">
                      “{selected.description}”
                    </p>
                  )}

                  <Button asChild size="sm" className="mt-5 w-full font-bold">
                    <Link to="/reporte/$id" params={{ id: selected.id }}>
                      Ver expediente completo <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="grid h-full place-items-center px-6 text-center text-ink/50">
                  <div>
                    <MapPin size={28} className="mx-auto text-ink/25" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-ink/70">
                      Toca un punto del mapa
                    </p>
                    <p className="mt-1 text-xs">Verás aquí qué se reportó en ese lugar.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

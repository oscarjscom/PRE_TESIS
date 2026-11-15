"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CircleCheckBig,
  Clock3,
  Inbox,
  MapPin,
  MapPinOff,
  MessageSquareText,
  Search,
  ShieldAlert,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { AiClassificationPanel } from "@/components/AiClassificationPanel";
import { ChipsCategoria } from "@/components/ChipsCategoria";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MapaPuntoOscuro } from "@/components/MapaPuntoOscuro";
import { MuniShell } from "@/components/MuniShell";
import { ReportPhoto } from "@/components/ReportPhoto";
import { Button } from "@/components/ui/button";
import { EmptyState, inputClass } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_STATUSES, type ReportCategory, type ReportStatus, type ReportUrgency } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const selectClass = cn(inputClass, "h-10 min-w-0 flex-1 rounded-full text-sm sm:w-auto sm:flex-none");

const COLOR_URGENCIA: Record<ReportUrgency, string> = {
  Alta: "bg-bad-soft text-bad",
  Media: "bg-warn-soft text-warn",
  Baja: "bg-ok-soft text-ok",
};

function Estado({ status }: { status: ReportStatus }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-white/85">
      <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[status] }} />
      {status}
    </span>
  );
}

export function MunicipalidadView() {
  const { reports, setStatus, addNote, mode } = useReports();
  const [category, setCategory] = useState<"Todas" | ReportCategory>("Todas");
  const [status, setStatusFilter] = useState<"Todos" | ReportStatus>("Todos");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [nota, setNota] = useState("");
  const [guardandoNota, setGuardandoNota] = useState(false);
  const [notaError, setNotaError] = useState<string | null>(null);

  // Si se llega desde el mapa municipal (?id=…), se abre ese expediente.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) setSelectedId(id);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter(
      (r) =>
        (category === "Todas" || r.category === category) &&
        (status === "Todos" || r.status === status) &&
        (!q || r.code.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)),
    );
  }, [reports, category, status, query]);

  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];

  useEffect(() => {
    setNota("");
    setNotaError(null);
  }, [selected?.id]);

  async function changeStatus(id: string, next: ReportStatus) {
    setSaving(true);
    setStatusError(null);
    try {
      await setStatus(id, next);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "No se pudo cambiar el estado.");
    } finally {
      setSaving(false);
    }
  }

  async function agregarAvance(e: FormEvent) {
    e.preventDefault();
    if (!selected || !nota.trim()) return;
    setGuardandoNota(true);
    setNotaError(null);
    try {
      await addNote(selected.id, nota);
      setNota("");
    } catch (err) {
      setNotaError(err instanceof Error ? err.message : "No se pudo guardar el avance.");
    } finally {
      setGuardandoNota(false);
    }
  }

  const indicadores = [
    {
      label: "Abiertos",
      value: reports.filter((r) => r.status !== "Resuelto").length,
      icon: Inbox,
      color: "#ffc21a",
    },
    {
      label: "Urgencia alta",
      value: reports.filter((r) => r.urgency === "Alta" && r.status !== "Resuelto").length,
      icon: ShieldAlert,
      color: "#ff6b5b",
    },
    {
      label: "Resueltos",
      value: reports.filter((r) => r.status === "Resuelto").length,
      icon: CircleCheckBig,
      color: "#4ade80",
    },
    {
      label: "Vencidos",
      value: reports.filter((r) => r.status === "Vencido").length,
      icon: Clock3,
      color: "#ffb020",
    },
  ];

  return (
    <MuniShell
      title="Bandeja de reportes"
      description="Todos los expedientes de Ate. Elige uno para ver su detalle y actualizar su estado."
    >
      <dl className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {indicadores.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1a1917] p-4">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-xl text-[#1c1a17]"
              style={{ background: color }}
            >
              <Icon aria-hidden="true" className="size-5" strokeWidth={2.3} />
            </span>
            <div>
              <dd className="font-display text-3xl font-extrabold leading-none text-white">{value}</dd>
              <dt className="mt-1 text-[13px] text-white/60">{label}</dt>
            </div>
          </div>
        ))}
      </dl>

      <div className="mb-4 space-y-3" role="group" aria-label="Filtros">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-full flex-1 sm:min-w-52">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por código o dirección"
              aria-label="Buscar por código o dirección"
              className={cn(inputClass, "h-10 rounded-full pl-10 text-sm")}
            />
          </div>
          <select
            aria-label="Filtrar por estado"
            value={status}
            onChange={(e) => setStatusFilter(e.target.value as "Todos" | ReportStatus)}
            className={selectClass}
          >
            <option value="Todos">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <ChipsCategoria
          valor={category === "Todas" ? null : category}
          onCambiar={(c) => setCategory(c ?? "Todas")}
          etiqueta="Filtrar por categoría"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
        <section
          className="overflow-hidden rounded-[22px] border border-white/10 bg-[#161513]"
          aria-label="Expedientes"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-[13px] text-white/60">
            <span className="font-semibold text-white">Expedientes</span>
            <span aria-live="polite">
              {visible.length} de {reports.length}
            </span>
          </div>
          {visible.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title={mode === "cargando" ? "Cargando expedientes…" : "Sin expedientes"}
              className="m-4"
            >
              {mode !== "cargando" && "No hay reportes con esos filtros."}
            </EmptyState>
          ) : (
            <ul className="space-y-1 p-2">
              {visible.map((report) => {
                const Icono = CATEGORIAS[report.category].icon;
                const on = report.id === selected?.id;
                return (
                  <li key={report.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(report.id);
                        setStatusError(null);
                      }}
                      aria-pressed={on}
                      className={cn(
                        "flex w-full items-center gap-3.5 rounded-2xl border px-3 py-3 text-left transition-colors focus-ring",
                        on ? "border-sun/70 bg-sun/[0.07]" : "border-transparent hover:bg-white/[0.04]",
                      )}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                        <Icono aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                          <span className="truncate">{report.address}</span>
                          {report.correction && (
                            <UserCheck
                              aria-label="Clasificación corregida por personal"
                              className="size-3.5 shrink-0 text-warn"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/50">
                          <span className="font-mono">{report.code}</span>
                          <span>· {report.category}</span>
                          <span className="inline-flex items-center gap-1">
                            · <MapPin aria-hidden="true" className="size-3" /> {report.zone}
                          </span>
                          {report.verificacionUbicacion === "fuera_jurisdiccion" && (
                            <span
                              title={`El GPS ubica este reporte en ${report.distritoDetectado ?? "otro distrito"}, fuera de Ate`}
                              className="inline-flex items-center gap-1 font-semibold text-warn"
                            >
                              <TriangleAlert aria-hidden="true" className="size-3" /> Fuera de
                              jurisdicción
                            </span>
                          )}
                        </span>
                      </span>
                      {report.urgency && (
                        <span
                          className={cn(
                            "hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex",
                            COLOR_URGENCIA[report.urgency],
                          )}
                        >
                          {report.urgency}
                        </span>
                      )}
                      <Estado status={report.status} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {selected ? (
          // Sin key: al cambiar de expediente el panel se actualiza en su sitio (el mapa no
          // se vuelve a crear). La foto y la clasificación sí se reinician por expediente.
          <aside
            className="divide-y divide-white/10 overflow-hidden rounded-[22px] border border-white/10 bg-[#161513] md:sticky md:top-32 md:max-h-[calc(100dvh-9rem)] md:self-start md:overflow-y-auto md:[scrollbar-width:thin] lg:top-6 lg:max-h-[calc(100dvh-3rem)]"
            aria-label={`Detalle de ${selected.code}`}
          >
            <div className="p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-4 ring-sun/20">
                  {(() => {
                    const Icono = CATEGORIAS[selected.category].icon;
                    return <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />;
                  })()}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[13px] font-semibold text-sun">{selected.code}</p>
                  <h2 className="mt-0.5 text-lg font-bold leading-snug text-white">{selected.address}</h2>
                  <p className="mt-0.5 text-sm text-white/60">
                    {selected.category} · {selected.zone}
                  </p>
                </div>
              </div>
              <ReportPhoto key={selected.id} report={selected} className="mt-4 aspect-video w-full" caption />
              {selected.description && (
                <blockquote className="mt-3 border-l-2 border-sun pl-3 text-sm leading-relaxed text-white/90">
                  {selected.description}
                </blockquote>
              )}
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-white/50">Reportado por</dt>
                  <dd className="mt-0.5 font-semibold text-white">{selected.reporter ?? "Vecino/a"}</dd>
                </div>
                <div>
                  <dt className="text-white/50">Fecha</dt>
                  <dd className="mt-0.5 font-semibold text-white">{selected.date ?? "—"}</dd>
                </div>
              </dl>
              {selected.coords ? (
                <MapaPuntoOscuro reporte={selected} className="mt-4 h-44 rounded-xl border border-white/10" />
              ) : (
                <p className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-3 text-[13px] text-white/55">
                  <MapPinOff aria-hidden="true" className="size-4 shrink-0" /> Este reporte no tiene punto GPS.
                </p>
              )}
            </div>

            <div className="p-5">
              <p id="estado-titulo" className="text-sm font-bold text-white">
                Estado del expediente
              </p>
              <div role="group" aria-labelledby="estado-titulo" className="mt-3 grid grid-cols-2 gap-2">
                {ALL_STATUSES.map((s) => {
                  const on = selected.status === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={saving || on}
                      aria-pressed={on}
                      onClick={() => void changeStatus(selected.id, s)}
                      className={cn(
                        "flex h-10 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors focus-ring disabled:cursor-default",
                        on
                          ? "border-sun bg-sun text-[#1c1a17]"
                          : "border-white/12 bg-white/[0.03] text-white/80 hover:border-white/30 hover:text-white disabled:opacity-50",
                      )}
                    >
                      <span
                        className={cn("size-2 rounded-full", on && "ring-2 ring-[#1c1a17]/30")}
                        style={{ background: COLOR_ESTADO[s] }}
                      />
                      {s}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[13px] text-white/50" aria-live="polite">
                {saving ? "Guardando…" : "El vecino recibe un aviso con cada cambio."}
              </p>
              {statusError && (
                <p role="alert" className="mt-2 text-[13px] font-medium text-bad">
                  {statusError}
                </p>
              )}
            </div>

            <div className="p-5">
              <label htmlFor="nota-avance" className="flex items-center gap-2 text-sm font-bold text-white">
                <MessageSquareText aria-hidden="true" className="size-4 text-sun" />
                Agregar avance
              </label>
              <p className="mt-1 text-[13px] text-white/55">
                Cuéntale al vecino qué se está haciendo, sin que eso cambie el estado (ej. &ldquo;ya
                asignamos personal, falta un día para el repuesto&rdquo;).
              </p>
              {selected.avances && selected.avances.length > 0 && (
                <ul className="mt-3 max-h-40 space-y-2.5 overflow-y-auto pr-1">
                  {selected.avances.map((avance, i) => (
                    <li key={i} className="border-l-2 border-sun/60 pl-3 text-[13px]">
                      <p className="font-semibold text-white/55">{avance.date}</p>
                      <p className="text-white/85">{avance.note}</p>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={agregarAvance} className="mt-3">
                <textarea
                  id="nota-avance"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Escribe el avance…"
                  className={cn(inputClass, "h-auto resize-none py-2")}
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[13px] text-white/50" aria-live="polite">
                    {guardandoNota ? "Guardando…" : `${nota.length}/500`}
                  </p>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={guardandoNota || !nota.trim()}
                    className="bg-sun text-[#1c1a17] hover:bg-[#ffd04d]"
                  >
                    Guardar avance
                  </Button>
                </div>
              </form>
              {notaError && (
                <p role="alert" className="mt-2 text-[13px] font-medium text-bad">
                  {notaError}
                </p>
              )}
            </div>

            <div className="p-5">
              <AiClassificationPanel key={selected.id} report={selected} />
            </div>
          </aside>
        ) : (
          <EmptyState icon={Inbox} title="Selecciona un expediente" className="md:self-start" />
        )}
      </div>
    </MuniShell>
  );
}

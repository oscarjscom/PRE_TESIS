"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CircleCheckBig,
  Clock3,
  Inbox,
  MapPin,
  MessageSquareText,
  Search,
  ShieldAlert,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { AiClassificationPanel } from "@/components/AiClassificationPanel";
import { LocationPreviewMap } from "@/components/LocationPreviewMap";
import { MuniShell } from "@/components/MuniShell";
import { ReportPhoto } from "@/components/ReportPhoto";
import { Button } from "@/components/ui/button";
import {
  Badge,
  EmptyState,
  StatusBadge,
  URGENCY_TONE,
  cardClass,
  inputClass,
} from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import {
  ALL_CATEGORIES,
  ALL_STATUSES,
  type ReportCategory,
  type ReportStatus,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const selectClass = cn(inputClass, "h-10 min-w-0 flex-1 text-sm sm:w-auto sm:flex-none");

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
      tono: "bg-brand-soft text-brand",
    },
    {
      label: "Urgencia alta",
      value: reports.filter((r) => r.urgency === "Alta" && r.status !== "Resuelto").length,
      icon: ShieldAlert,
      tono: "bg-bad-soft text-bad",
    },
    {
      label: "Resueltos",
      value: reports.filter((r) => r.status === "Resuelto").length,
      icon: CircleCheckBig,
      tono: "bg-ok-soft text-ok",
    },
    {
      label: "Vencidos",
      value: reports.filter((r) => r.status === "Vencido").length,
      icon: Clock3,
      tono: "bg-warn-soft text-warn",
    },
  ];

  return (
    <MuniShell
      title="Bandeja de reportes"
      description="Todos los expedientes de Ate. Elige uno para ver su detalle y actualizar su estado."
    >
      <dl className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {indicadores.map(({ label, value, icon: Icon, tono }) => (
          <div key={label} className={cn(cardClass, "flex items-center gap-4 p-4")}>
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tono)}>
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <dd className="font-display text-2xl font-extrabold leading-none">{value}</dd>
              <dt className="mt-1 text-[13px] text-fg-muted">{label}</dt>
            </div>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filtros">
        <div className="relative min-w-full flex-1 sm:min-w-52">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código o dirección"
            aria-label="Buscar por código o dirección"
            className={cn(inputClass, "h-10 pl-9 text-sm")}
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
        <select
          aria-label="Filtrar por categoría"
          value={category}
          onChange={(e) => setCategory(e.target.value as "Todas" | ReportCategory)}
          className={selectClass}
        >
          <option value="Todas">Todas las categorías</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <section className={cn(cardClass, "overflow-hidden")} aria-label="Expedientes">
          <div className="flex items-center justify-between border-b border-line px-4 py-3 text-[13px] text-fg-muted">
            <span className="font-semibold text-fg">Expedientes</span>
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
            <ul className="divide-y divide-line">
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
                        "flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors focus-ring",
                        on ? "bg-brand-soft/60" : "hover:bg-surface-2",
                      )}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg-muted">
                        <Icono aria-hidden="true" className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-sm font-semibold">
                          <span className="truncate">{report.address}</span>
                          {report.correction && (
                            <UserCheck
                              aria-label="Clasificación corregida por personal"
                              className="size-3.5 shrink-0 text-warn"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-subtle">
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
                        <Badge tone={URGENCY_TONE[report.urgency]} className="hidden sm:inline-flex">
                          {report.urgency}
                        </Badge>
                      )}
                      <StatusBadge status={report.status} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {selected ? (
          <aside
            key={selected.id}
            className={cn(cardClass, "animate-fade divide-y divide-line xl:sticky xl:top-6 xl:self-start")}
            aria-label={`Detalle de ${selected.code}`}
          >
            <div className="p-5">
              <p className="font-mono text-[13px] font-semibold text-brand">{selected.code}</p>
              <h2 className="mt-1 text-lg font-bold leading-snug">{selected.address}</h2>
              <p className="mt-0.5 text-sm text-fg-muted">
                {selected.category} · {selected.zone}
              </p>
              <ReportPhoto report={selected} className="mt-4 aspect-video w-full" caption />
              {selected.description && (
                <p className="mt-3 text-sm leading-relaxed text-fg">{selected.description}</p>
              )}
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-fg-subtle">Reportado por</dt>
                  <dd className="mt-0.5 font-semibold">{selected.reporter ?? "Vecino/a"}</dd>
                </div>
                <div>
                  <dt className="text-fg-subtle">Fecha</dt>
                  <dd className="mt-0.5 font-semibold">{selected.date ?? "—"}</dd>
                </div>
              </dl>
              {selected.coords && (
                <div className="relative mt-4 h-36 overflow-hidden rounded-xl border border-line">
                  <LocationPreviewMap lat={selected.coords.lat} lng={selected.coords.lng} />
                </div>
              )}
            </div>

            <div className="p-5">
              <label htmlFor="estado" className="text-sm font-bold">
                Estado del expediente
              </label>
              <select
                id="estado"
                value={selected.status}
                disabled={saving}
                onChange={(e) => void changeStatus(selected.id, e.target.value as ReportStatus)}
                className={cn(inputClass, "mt-2")}
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[13px] text-fg-subtle" aria-live="polite">
                {saving ? "Guardando…" : "El vecino recibe un aviso con cada cambio."}
              </p>
              {statusError && (
                <p role="alert" className="mt-2 text-[13px] font-medium text-bad">
                  {statusError}
                </p>
              )}
            </div>

            <div className="p-5">
              <label htmlFor="nota-avance" className="flex items-center gap-1.5 text-sm font-bold">
                <MessageSquareText aria-hidden="true" className="size-4 text-fg-subtle" />
                Agregar avance
              </label>
              <p className="mt-1 text-[13px] text-fg-subtle">
                Cuéntale al vecino qué se está haciendo, sin que eso cambie el estado (ej. &ldquo;ya
                asignamos personal, falta un día para el repuesto&rdquo;).
              </p>
              {selected.avances && selected.avances.length > 0 && (
                <ul className="mt-3 max-h-40 space-y-2.5 overflow-y-auto pr-1">
                  {selected.avances.map((avance, i) => (
                    <li key={i} className="border-l-2 border-line-strong pl-3 text-[13px]">
                      <p className="font-semibold text-fg-subtle">{avance.date}</p>
                      <p className="text-fg-muted">{avance.note}</p>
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
                  <p className="text-[13px] text-fg-subtle" aria-live="polite">
                    {guardandoNota ? "Guardando…" : `${nota.length}/500`}
                  </p>
                  <Button type="submit" size="sm" disabled={guardandoNota || !nota.trim()}>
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
          <EmptyState icon={Inbox} title="Selecciona un expediente" className="xl:self-start" />
        )}
      </div>
    </MuniShell>
  );
}

"use client";

// Cola de prioridad del panel municipal: los expedientes pendientes por nivel de urgencia.
// Pensada para cuando hay cientos o miles de casos:
// - Un nivel a la vez (las tarjetas Urgente / Media / Baja son pestañas): no hay que bajar por
//   todos los urgentes para llegar a los de nivel medio.
// - Filtros: búsqueda (calle, código, descripción), zona, tipo, estado y orden.
// - "Dónde se concentran": las calles con más casos; al tocar una se ve solo esa (para mandar
//   una cuadrilla a una zona).
// - Páginas de 20, 50 o 100 casos y selección de varios para atenderlos o resolverlos juntos.
// - "Abrir" muestra el expediente en el panel lateral ENCIMA de la cola (no lleva a otra vista):
//   se conservan el nivel, los filtros y la página, y ← → recorren la cola filtrada.
// - Rojo (urgencia alta o vencido): baliza que parpadea y un leve resplandor. Es lo único que
//   llama la atención, para que se atienda primero.
// - Amarillo (media) y verde (baja): discretos, sin movimiento.
// El orden dentro de cada grupo es el de siempre (urgencia, criterios de riesgo y estado).
// Cambia estados con la misma función de siempre (setStatus de lib/reports-store): no hay
// llamadas nuevas al backend.

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  CalendarClock,
  CircleCheckBig,
  Copy,
  Leaf,
  ListChecks,
  MapPin,
  PanelRightOpen,
  Route,
  Play,
  Search,
  Siren,
  UserCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { ChipsCategoria, NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { MuniShell } from "@/components/MuniShell";
import {
  BotonFiltros,
  ChipsCalles,
  Paginacion,
  calleDe,
  callesConCasos,
  clave,
  rango,
  selectClass,
} from "@/components/ListaGrande";
import { useMiniatura } from "@/components/miniatura";
import { textoLugar } from "@/components/DerivacionExpediente";
import { PanelExpediente } from "@/components/PanelExpediente";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { EmptyState } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import {
  ENTIDADES,
  URGENCY_CRITERIA,
  type Report,
  type ReportCategory,
  type ReportStatus,
  type ReportUrgency,
} from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type Nivel = "alta" | "media" | "baja";

const urgencyRank: Record<ReportUrgency, number> = {
  Alta: 3,
  Media: 2,
  Baja: 1,
};
const statusRank: Record<Report["status"], number> = {
  Vencido: 3,
  Recibido: 2,
  "En proceso": 1,
  Resuelto: 0,
};

/** Un expediente vencido se trata como urgente, aunque su urgencia sea media o baja. */
function nivelDe(r: Report): Nivel {
  if (r.urgency === "Alta" || r.status === "Vencido") return "alta";
  return r.urgency === "Baja" ? "baja" : "media";
}

const GRUPOS: {
  nivel: Nivel;
  titulo: string;
  pista: string;
  punto: string;
  texto: string;
  color: string;
  icono: LucideIcon;
}[] = [
  {
    nivel: "alta",
    titulo: "Urgente",
    pista: "Atender primero",
    punto: "bg-[#ff5a45]",
    texto: "text-[#ff8a7a]",
    color: "#ff5a45",
    icono: Siren,
  },
  {
    nivel: "media",
    titulo: "Media",
    pista: "Planificar",
    punto: "bg-[#d9a21b]",
    texto: "text-[#e6b84a]",
    color: "#e6b84a",
    icono: CalendarClock,
  },
  {
    nivel: "baja",
    titulo: "Baja",
    pista: "Cuando haya cuadrilla",
    punto: "bg-[#4ade80]/80",
    texto: "text-[#6fdc97]",
    color: "#4ade80",
    icono: Leaf,
  },
];

/** Baliza del nivel: en rojo late; en amarillo y verde es un punto fijo. */
function Baliza({ nivel }: { nivel: Nivel }) {
  return (
    <span aria-hidden="true" className="relative grid size-6 shrink-0 place-items-center">
      {nivel === "alta" && <span className="cola-anillo absolute inset-0 rounded-full bg-[#ff5a45]/45" />}
      <span
        className={cn(
          "relative size-3 rounded-full",
          nivel === "alta" ? "bg-[#ff5a45]" : nivel === "media" ? "bg-[#d9a21b]" : "bg-[#4ade80]/80",
        )}
      />
    </span>
  );
}

/** Foto del caso en miniatura (liviana); si no hay foto, el ícono del tipo. */
function FotoMini({ r }: { r: Report }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const mini = useMiniatura(r.id, r.photoUrl, visible);
  const Icono = CATEGORIAS[r.category].icon;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <span ref={ref} className="relative block size-12 shrink-0 overflow-hidden rounded-xl bg-[#121110]">
      {mini ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mini} alt="" decoding="async" className="size-full object-cover" />
      ) : (
        <span className="grid size-full place-items-center text-white/25">
          <Icono aria-hidden="true" className="size-6" strokeWidth={1.7} />
        </span>
      )}
      <span className="absolute bottom-0.5 right-0.5 grid size-4 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
        <Icono aria-hidden="true" className="size-2.5" strokeWidth={2.5} />
      </span>
    </span>
  );
}

type Orden = "prioridad" | "antiguos" | "recientes";
type EstadoFiltro = "Todos" | "Recibido" | "En proceso" | "Vencido";
const ESTADOS_FILTRO: EstadoFiltro[] = ["Todos", "Recibido", "En proceso", "Vencido"];
const TAMANOS = [20, 50, 100];

export function ColaPrioridadView() {
  const { reports, setStatus } = useReports();
  const [trabajando, setTrabajando] = useState<string | null>(null);
  // Expediente abierto en el panel lateral (encima de la cola: no se cambia de vista).
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [q, setQ] = useState("");
  const [zona, setZona] = useState("");
  const [calle, setCalle] = useState<string | null>(null);
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  const [estado, setEstado] = useState<EstadoFiltro>("Todos");
  const [orden, setOrden] = useState<Orden>("prioridad");
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(20);
  // Celular: los filtros se pliegan detrás del botón "Filtros".
  const [verFiltros, setVerFiltros] = useState(false);

  // Selección para cambiar varios a la vez
  const [elegidos, setElegidos] = useState<Set<string>>(new Set());
  const [confirmar, setConfirmar] = useState<ReportStatus | null>(null);
  const [lote, setLote] = useState<{ hechos: number; total: number } | null>(null);

  // Orden de siempre: urgencia, luego criterios de riesgo, luego estado (vencidos primero).
  const cola = useMemo(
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

  // Puesto de cada caso en toda la cola (no dentro de su grupo).
  const puesto = useMemo(() => new Map(cola.map((r, i) => [r.id, i + 1])), [cola]);
  const porNivel = useMemo(
    () => ({
      alta: cola.filter((r) => nivelDe(r) === "alta"),
      media: cola.filter((r) => nivelDe(r) === "media"),
      baja: cola.filter((r) => nivelDe(r) === "baja"),
    }),
    [cola],
  );

  // Se abre en el primer nivel con casos (normalmente, Urgente).
  const nivelActivo: Nivel = nivel ?? GRUPOS.find((g) => porNivel[g.nivel].length > 0)?.nivel ?? "alta";
  const grupo = GRUPOS.find((g) => g.nivel === nivelActivo)!;

  const zonas = useMemo(() => [...new Set(cola.map((r) => r.zone))].sort((a, b) => a.localeCompare(b)), [cola]);

  // Casos del nivel con los filtros (menos el de calle: así el panel de calles se mantiene útil).
  const sinCalle = useMemo(() => {
    const t = clave(q);
    return porNivel[nivelActivo].filter(
      (r) =>
        (!zona || r.zone === zona) &&
        (!tipo || r.category === tipo) &&
        (estado === "Todos" || r.status === estado) &&
        (!t || [r.code, r.address, r.zone, r.description ?? ""].some((x) => clave(x).includes(t))),
    );
  }, [porNivel, nivelActivo, zona, tipo, estado, q]);

  // Dónde se concentran: calles con más casos (y zonas), con los filtros actuales.
  const calles = useMemo(() => callesConCasos(sinCalle), [sinCalle]);

  const lista = useMemo(() => {
    const filtrada = calle ? sinCalle.filter((r) => clave(calleDe(r.address) ?? "") === calle) : sinCalle;
    if (orden === "prioridad") return filtrada;
    return [...filtrada].sort((a, b) =>
      orden === "antiguos" ? reportTime(a) - reportTime(b) : reportTime(b) - reportTime(a),
    );
  }, [sinCalle, calle, orden]);

  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaReal = Math.min(pagina, totalPaginas);
  const visibles = lista.slice((paginaReal - 1) * porPagina, paginaReal * porPagina);

  // Al cambiar un filtro se vuelve a la página 1 y se limpia la selección.
  useEffect(() => {
    setPagina(1);
    setElegidos(new Set());
    setConfirmar(null);
  }, [nivelActivo, q, zona, calle, tipo, estado, orden, porPagina]);

  const hayFiltros = Boolean(q || zona || calle || tipo || estado !== "Todos" || orden !== "prioridad");
  function limpiar() {
    setQ("");
    setZona("");
    setCalle(null);
    setTipo(null);
    setEstado("Todos");
    setOrden("prioridad");
  }

  async function cambiar(report: Report, nuevo: ReportStatus) {
    setTrabajando(report.id);
    setError(null);
    try {
      await setStatus(report.id, nuevo);
    } catch (err) {
      setError(
        `${report.code}: ${err instanceof Error ? err.message : "No se pudo cambiar el estado del expediente."}`,
      );
    } finally {
      setTrabajando(null);
    }
  }

  // Cambia varios casos, uno por uno, con la misma función de siempre (setStatus).
  async function cambiarVarios(nuevo: ReportStatus) {
    const ids = [...elegidos];
    setConfirmar(null);
    setError(null);
    setLote({ hechos: 0, total: ids.length });
    const fallidos: string[] = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i]!;
      try {
        await setStatus(id, nuevo);
      } catch {
        fallidos.push(id);
      }
      setLote({ hechos: i + 1, total: ids.length });
    }
    setLote(null);
    // Quedan seleccionados solo los que no se pudieron cambiar, para reintentar.
    setElegidos(new Set(fallidos));
    if (fallidos.length) {
      const codigos = fallidos.map((id) => cola.find((x) => x.id === id)?.code ?? id);
      setError(
        `No se pudieron cambiar ${fallidos.length}: ${codigos.slice(0, 5).join(", ")}${codigos.length > 5 ? "…" : ""}`,
      );
    }
  }

  function alternar(id: string) {
    setElegidos((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }
  const todosPagina = visibles.length > 0 && visibles.every((r) => elegidos.has(r.id));
  function alternarPagina() {
    setElegidos((s) => {
      const n = new Set(s);
      if (todosPagina) visibles.forEach((r) => n.delete(r.id));
      else visibles.forEach((r) => n.add(r.id));
      return n;
    });
  }

  const maxCalle = Math.max(1, ...calles.map((c) => c.total));
  const ocupado = trabajando !== null || lote !== null;

  const panelCalles = (
    <div>
      <p className="flex items-center gap-2 text-sm font-bold text-white">
        <MapPin aria-hidden="true" className="size-4 text-sun" /> Dónde se concentran
      </p>
      <p className="mt-0.5 text-xs text-white/45">
        Calles con más casos{" "}
        {grupo.titulo.toLowerCase() === "urgente" ? "urgentes" : `de nivel ${grupo.titulo.toLowerCase()}`}. Toca una
        para ver solo esa.
      </p>
      {calles.length === 0 ? (
        <p className="mt-4 text-xs text-white/40">Sin calles reconocibles en estos casos.</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {calles.slice(0, 8).map((c) => {
            const on = calle === c.clave;
            return (
              <li key={c.clave}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCalle(on ? null : c.clave)}
                  className={cn(
                    "w-full rounded-xl px-3 py-2 text-left transition-colors focus-ring",
                    on ? "bg-sun/15 ring-1 ring-sun/50" : "hover:bg-white/[0.05]",
                  )}
                >
                  <span className="flex items-center gap-2 text-[13px]">
                    <span className={cn("min-w-0 flex-1 truncate", on ? "font-bold text-white" : "text-white/75")}>
                      {c.nombre}
                    </span>
                    <span className="font-mono text-xs font-semibold text-white">{c.total}</span>
                  </span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                    <span
                      className={cn("block h-full rounded-full", grupo.punto)}
                      style={{ width: `${(c.total / maxCalle) * 100}%` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <MuniShell
      title="Cola de prioridad"
      description="Lo pendiente, del más urgente al menos urgente. El orden es una sugerencia: revísalo antes de actuar."
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-bad-soft px-4 py-2.5 text-sm font-medium text-bad">
          {error}
        </p>
      )}

      {cola.length === 0 ? (
        <EmptyState icon={ListChecks} title="Cola vacía">
          No hay expedientes pendientes. Buen trabajo.
        </EmptyState>
      ) : (
        <>
          {/* Niveles como pestañas: se ve un nivel a la vez */}
          <div
            role="tablist"
            aria-label="Nivel de urgencia"
            className="muni-escalon mb-4 grid grid-cols-3 gap-2 sm:gap-3"
          >
            {GRUPOS.map((g) => {
              const casos = porNivel[g.nivel];
              const n = casos.length;
              const on = nivelActivo === g.nivel;
              const Icono = g.icono;
              // Tipos de problema más frecuentes del nivel (círculos superpuestos).
              const cuenta = new Map<ReportCategory, number>();
              casos.forEach((r) => cuenta.set(r.category, (cuenta.get(r.category) ?? 0) + 1));
              const tipos = [...cuenta.entries()].sort((a, b) => b[1] - a[1]);
              return (
                <button
                  key={g.nivel}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setNivel(g.nivel)}
                  style={{ "--c": g.color } as CSSProperties}
                  className={cn(
                    "group relative isolate flex flex-col rounded-2xl border p-3 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 focus-ring sm:min-h-[9.5rem] sm:p-5",
                    on ? "border-[color:var(--c)]" : "border-white/10 hover:border-white/20",
                  )}
                >
                  {/* Brillo suave del color del nivel */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 -z-10 rounded-2xl transition-opacity duration-500",
                      on ? "opacity-100" : "opacity-60 group-hover:opacity-100",
                    )}
                    style={{
                      background: `radial-gradient(120% 90% at 30% -10%, ${g.color}26, transparent 60%), radial-gradient(80% 70% at 85% 0%, ${g.color}14, transparent 70%), #1a1917`,
                    }}
                  />
                  <span className="flex items-start justify-between">
                    <span
                      className="hidden size-10 place-items-center rounded-xl border border-white/10 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] sm:grid"
                      style={{ background: `${g.color}1a`, color: g.color }}
                    >
                      <Icono aria-hidden="true" className="size-5" />
                    </span>
                    <Baliza nivel={g.nivel} />
                  </span>
                  <span className="mt-auto block pt-2 sm:pt-5">
                    <span className="block text-[13px] font-semibold text-white/80 sm:text-[15px]">
                      {g.titulo}
                      <span className="hidden font-normal text-white/40 sm:inline"> · {g.pista}</span>
                    </span>
                    <span className="mt-1 flex items-end justify-between gap-3">
                      <span
                        className={cn(
                          "font-display text-[26px] font-extrabold leading-none tabular-nums sm:text-[34px]",
                          g.texto,
                        )}
                      >
                        {n.toLocaleString("es-PE")}
                      </span>
                      {tipos.length > 0 && (
                        <span
                          className="hidden shrink-0 items-center sm:flex"
                          aria-label={`Más frecuentes: ${tipos
                            .slice(0, 3)
                            .map(([c]) => c)
                            .join(", ")}`}
                        >
                          {tipos.slice(0, 3).map(([c, k]) => {
                            const IconoTipo = CATEGORIAS[c].icon;
                            return (
                              <span
                                key={c}
                                title={`${c}: ${k}`}
                                className="-ml-2 grid size-8 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#1a1917] first:ml-0"
                              >
                                <IconoTipo aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                              </span>
                            );
                          })}
                          {tipos.length > 3 && (
                            <span className="-ml-2 grid size-8 place-items-center rounded-full bg-[#2a2724] text-[11px] font-bold text-white/75 ring-2 ring-[#1a1917]">
                              +{tipos.length - 3}
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filtros */}
          <div className="muni-escalon mb-4">
            <div
              className="space-y-3 rounded-2xl border border-white/10 bg-[#1a1917] p-3 sm:p-4"
              style={{ "--i": 3 } as CSSProperties}
            >
              <div className="flex flex-wrap gap-2">
                <label className="relative min-w-[14rem] flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40"
                  />
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Buscar por calle, código o descripción"
                    aria-label="Buscar en la cola"
                    className={cn(selectClass, "w-full pl-10")}
                  />
                </label>
                <BotonFiltros
                  abiertos={verFiltros}
                  activos={
                    Number(zona !== "") +
                    Number(orden !== "prioridad") +
                    Number(tipo !== null) +
                    Number(estado !== "Todos") +
                    Number(calle !== null)
                  }
                  onAlternar={() => setVerFiltros((v) => !v)}
                />
                <select
                  value={zona}
                  onChange={(e) => setZona(e.target.value)}
                  aria-label="Filtrar por zona"
                  className={cn(selectClass, !verFiltros && "max-sm:hidden")}
                >
                  <option value="">Todas las zonas</option>
                  {zonas.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value as Orden)}
                  aria-label="Ordenar"
                  className={cn(selectClass, !verFiltros && "max-sm:hidden")}
                >
                  <option value="prioridad">Orden: prioridad sugerida</option>
                  <option value="antiguos">Orden: más antiguos primero</option>
                  <option value="recientes">Orden: más recientes primero</option>
                </select>
              </div>
              <div className={cn("flex flex-wrap items-center gap-2", !verFiltros && "max-sm:hidden")}>
                <ChipsCategoria valor={tipo} onCambiar={setTipo} />
                <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-white/12 md:block" />
                <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-1.5">
                  {ESTADOS_FILTRO.map((s) => {
                    const on = estado === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setEstado(s)}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-ring",
                          on
                            ? "border-sun bg-sun text-[#1c1a17]"
                            : "border-white/12 text-white/75 hover:border-white/30 hover:text-white",
                        )}
                      >
                        {s !== "Todos" && (
                          <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[s] }} />
                        )}
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Calles (celular y tablet: en fila; en escritorio van al costado) */}
              <ChipsCalles
                calles={calles}
                valor={calle}
                onCambiar={setCalle}
                className={cn("xl:hidden", !verFiltros && "max-sm:hidden")}
              />
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_17rem]">
            <section aria-label={`Casos de nivel ${grupo.titulo.toLowerCase()}`} className="min-w-0">
              {/* Encabezado de la lista */}
              <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 px-1 text-[13px] text-white/55">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={todosPagina}
                    onChange={alternarPagina}
                    disabled={visibles.length === 0 || ocupado}
                    className="size-4 accent-[#ffc21a]"
                  />
                  Seleccionar página
                </label>
                <span aria-live="polite">
                  {rango(paginaReal, porPagina, lista.length)}
                  {calle && <> · {calles.find((c) => c.clave === calle)?.nombre ?? "calle elegida"}</>}
                </span>
                {hayFiltros && (
                  <button
                    type="button"
                    onClick={limpiar}
                    className="inline-flex items-center gap-1 font-semibold text-sun hover:underline focus-ring"
                  >
                    <X aria-hidden="true" className="size-3.5" /> Quitar filtros
                  </button>
                )}
                <label className="ml-auto inline-flex items-center gap-2">
                  Ver
                  <select
                    value={porPagina}
                    onChange={(e) => setPorPagina(Number(e.target.value))}
                    className={cn(selectClass, "h-8 px-2.5 text-xs")}
                  >
                    {TAMANOS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  por página
                </label>
              </div>

              {visibles.length === 0 ? (
                <EmptyState icon={ListChecks} title="Nada por aquí">
                  {porNivel[nivelActivo].length === 0 ? "No hay casos en este nivel." : "Prueba quitando algún filtro."}
                </EmptyState>
              ) : (
                <ol className="space-y-2">
                  {visibles.map((r, idx) => {
                    const alta = nivelActivo === "alta";
                    const criterios = URGENCY_CRITERIA.filter(({ key }) => r.criteria?.includes(key));
                    const marcado = elegidos.has(r.id);
                    return (
                      <li
                        key={r.id}
                        style={{ "--i": Math.min(idx, 12) } as CSSProperties}
                        className={cn(
                          "muni-teja relative overflow-hidden rounded-2xl border bg-[#1a1917] transition-colors",
                          marcado
                            ? "border-sun/60 bg-[#211f1a]"
                            : alta
                              ? "border-[#e2462b]/35 hover:border-[#e2462b]/60"
                              : "border-white/10 hover:border-white/25",
                        )}
                      >
                        {alta && (
                          <span
                            aria-hidden="true"
                            className="cola-latido pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(226,70,43,0.16),transparent_45%)]"
                          />
                        )}
                        <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex-nowrap">
                          <input
                            type="checkbox"
                            checked={marcado}
                            onChange={() => alternar(r.id)}
                            disabled={ocupado}
                            aria-label={`Seleccionar ${r.code}`}
                            className="size-4 shrink-0 accent-[#ffc21a]"
                          />
                          <Baliza nivel={nivelDe(r)} />
                          <FotoMini r={r} />
                          <div className="min-w-0 flex-1 basis-52">
                            {/* La dirección también abre el panel (el botón "Abrir" es el que recibe el foco) */}
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={() => setAbiertoId(r.id)}
                              className="block max-w-full truncate rounded text-left text-[14px] font-semibold text-white hover:text-sun"
                            >
                              {r.address}
                            </button>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-white/50">
                              <span className="font-mono">{r.code}</span>·<span>{NOMBRE_CORTO[r.category]}</span>·
                              <span>{r.zone}</span>·<span>{r.timeAgo}</span>
                              <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/10 px-1.5 py-px text-[11px] font-semibold text-white/75">
                                <span
                                  className="size-1.5 rounded-full"
                                  style={{ background: COLOR_ESTADO[r.status] }}
                                />
                                {r.status}
                              </span>
                              {criterios.slice(0, 2).map(({ key, label }) => (
                                <span
                                  key={key}
                                  className="rounded-full border border-white/10 px-1.5 py-px text-[11px] text-white/65"
                                >
                                  {label}
                                </span>
                              ))}
                              {(r.posiblesDuplicados?.length ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#ffb020]/40 bg-[#ffb020]/10 px-1.5 py-px text-[11px] font-semibold text-[#f0c14d]">
                                  <Copy aria-hidden="true" className="size-3" /> Posible duplicado
                                </span>
                              )}
                              {r.entidadResponsable && r.entidadResponsable !== "municipalidad" && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-1.5 py-px text-[11px] font-semibold text-white/80">
                                  <Route aria-hidden="true" className="size-3" /> Derivado a {ENTIDADES[r.entidadResponsable]}
                                </span>
                              )}
                              {r.lugaresCercanos?.[0] && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-white/12 px-1.5 py-px text-[11px] text-white/65">
                                  Cerca de: {textoLugar(r.lugaresCercanos[0])}
                                  {r.urgenciaSubida && <span className="font-semibold text-[#f0c14d]"> · urgencia subida</span>}
                                </span>
                              )}
                              {r.correction && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-1.5 py-px text-[11px] font-semibold text-warn">
                                  <UserCheck aria-hidden="true" className="size-3" /> Corregida
                                </span>
                              )}
                            </p>
                          </div>
                          <span
                            className="hidden shrink-0 font-mono text-xs text-white/30 lg:block"
                            aria-label={`Puesto ${puesto.get(r.id)}`}
                          >
                            #{puesto.get(r.id)}
                          </span>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setAbiertoId(r.id)}
                              aria-label={`Abrir el expediente ${r.code} aquí mismo`}
                              title="Abre el expediente encima de la cola (← → para pasar al siguiente)"
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 px-3 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:text-white focus-ring"
                            >
                              <PanelRightOpen aria-hidden="true" className="size-4" /> Abrir
                            </button>
                            {r.status === "En proceso" ? (
                              <button
                                type="button"
                                onClick={() => void cambiar(r, "Resuelto")}
                                disabled={ocupado}
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#4ade80]/40 bg-[#4ade80]/10 px-3 text-sm font-bold text-[#6fdc97] transition-colors hover:bg-[#4ade80]/20 disabled:opacity-50 focus-ring"
                              >
                                <CircleCheckBig aria-hidden="true" className="size-4" />
                                {trabajando === r.id ? "Guardando…" : "Resuelto"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void cambiar(r, "En proceso")}
                                disabled={ocupado}
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#1c1a17] bg-sun px-3 text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] disabled:opacity-50 focus-ring"
                              >
                                <Play aria-hidden="true" className="size-3.5 fill-current" />
                                {trabajando === r.id ? "Guardando…" : "Atender"}
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <Paginacion
                pagina={paginaReal}
                total={totalPaginas}
                onCambiar={setPagina}
                etiqueta="Páginas de la cola"
              />
            </section>

            {/* Dónde se concentran (escritorio) */}
            <aside className="hidden xl:block">
              <div className="sticky top-6 rounded-2xl border border-white/10 bg-[#1a1917] p-4">{panelCalles}</div>
            </aside>
          </div>

          {/* Barra de acciones para los seleccionados */}
          {(elegidos.size > 0 || lote) && (
            <div className="sticky bottom-4 z-30 mt-4 flex justify-center">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-[#1f1d1a]/95 px-4 py-3 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur">
                {lote ? (
                  <p className="text-sm font-semibold text-white" role="status">
                    Guardando {lote.hechos} de {lote.total}…
                  </p>
                ) : confirmar ? (
                  <>
                    <p className="text-sm text-white">
                      ¿Marcar <strong>{elegidos.size}</strong> como <strong>{confirmar.toLowerCase()}</strong>? Cada
                      vecino recibirá un aviso.
                    </p>
                    <button
                      type="button"
                      onClick={() => void cambiarVarios(confirmar)}
                      className="h-9 rounded-xl bg-sun px-4 text-sm font-bold text-[#1c1a17] hover:bg-[#ffd04d] focus-ring"
                    >
                      Sí, cambiar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmar(null)}
                      className="h-9 rounded-xl border border-white/15 px-3 text-sm font-semibold text-white/80 hover:text-white focus-ring"
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-white">
                      {elegidos.size} seleccionado
                      {elegidos.size === 1 ? "" : "s"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmar("En proceso")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sun px-3.5 text-sm font-bold text-[#1c1a17] hover:bg-[#ffd04d] focus-ring"
                    >
                      <Play aria-hidden="true" className="size-3.5 fill-current" /> Atender
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmar("Resuelto")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#4ade80]/40 bg-[#4ade80]/10 px-3.5 text-sm font-bold text-[#6fdc97] hover:bg-[#4ade80]/20 focus-ring"
                    >
                      <CircleCheckBig aria-hidden="true" className="size-4" /> Marcar resueltos
                    </button>
                    <button
                      type="button"
                      onClick={() => setElegidos(new Set())}
                      className="h-9 rounded-xl px-3 text-sm font-semibold text-white/60 hover:text-white focus-ring"
                    >
                      Quitar selección
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ← → recorren la cola tal como está filtrada y ordenada */}
      <PanelExpediente abiertoId={abiertoId} lista={lista} onAbrir={setAbiertoId} />
    </MuniShell>
  );
}

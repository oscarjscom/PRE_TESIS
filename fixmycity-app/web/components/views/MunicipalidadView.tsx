"use client";

// Bandeja del panel municipal. Pensada para llegar rápido a lo importante, aunque haya miles:
// 1. Tarjetas de cifras (Abiertos, Urgencia alta, Resueltos, Vencidos): al tocar una, filtra.
// 2. Filtros: búsqueda, zona, orden, tipo de problema, calles con más casos y duplicados.
// 3. Galería de expedientes por páginas (24, 48 o 96): al tocar una foto, el expediente se abre
//    en el panel lateral con todo lo necesario. Dentro, ← → recorren TODOS los filtrados, no solo
//    los de la página.
// Lee y cambia datos con las mismas funciones de siempre (useReports: setStatus y addNote);
// no hay llamadas nuevas al backend.

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Copy, Inbox, Search, X } from "lucide-react";
import { ChipsCategoria } from "@/components/ChipsCategoria";
import { GaleriaExpedientes } from "@/components/GaleriaExpedientes";
import { IndicadoresBandeja, cumpleFoco, type Foco } from "@/components/IndicadoresBandeja";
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
import { MuniShell } from "@/components/MuniShell";
import { EmptyState } from "@/components/ui/kit";
import { reportTime } from "@/lib/fechas";
import type { Report, ReportCategory, ReportUrgency } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type Orden = "recientes" | "antiguos" | "urgencia";
const TAMANOS = [24, 48, 96];
const rangoUrgencia: Record<ReportUrgency, number> = { Alta: 3, Media: 2, Baja: 1 };

export function MunicipalidadView() {
  const { reports, mode } = useReports();
  const [category, setCategory] = useState<"Todas" | ReportCategory>("Todas");
  const [foco, setFoco] = useState<Foco | null>(null);
  const [query, setQuery] = useState("");
  const [zona, setZona] = useState("");
  const [calle, setCalle] = useState<string | null>(null);
  const [orden, setOrden] = useState<Orden>("recientes");
  const [soloDuplicados, setSoloDuplicados] = useState(false);
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(24);
  // Celular: los filtros se pliegan detrás del botón "Filtros".
  const [verFiltros, setVerFiltros] = useState(false);

  // Si se llega desde el mapa municipal (?id=…), se abre ese expediente; con ?q=… (buscador
  // del menú) se filtra la lista.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) setAbiertoId(id);
    const q = params.get("q");
    if (q) setQuery(q);
    const alBuscar = (e: Event) => setQuery(String((e as CustomEvent<string>).detail ?? ""));
    window.addEventListener("fmc:buscar", alBuscar);
    return () => window.removeEventListener("fmc:buscar", alBuscar);
  }, []);

  const zonas = useMemo(() => [...new Set(reports.map((r) => r.zone))].sort((a, b) => a.localeCompare(b)), [reports]);

  // Todos los filtros menos el de calle (así las calles sugeridas siguen siendo útiles).
  const sinCalle = useMemo(() => {
    const q = clave(query);
    return reports.filter(
      (r) =>
        (category === "Todas" || r.category === category) &&
        cumpleFoco(r, foco) &&
        (!zona || r.zone === zona) &&
        (!soloDuplicados || (r.status !== "Resuelto" && (r.posiblesDuplicados?.length ?? 0) > 0)) &&
        (!q || [r.code, r.address, r.category, r.zone, r.description ?? ""].some((t) => clave(t).includes(q))),
    );
  }, [reports, category, foco, zona, query, soloDuplicados]);

  const calles = useMemo(() => callesConCasos(sinCalle), [sinCalle]);

  const visible = useMemo(() => {
    let lista: Report[] = calle ? sinCalle.filter((r) => clave(calleDe(r.address) ?? "") === calle) : sinCalle;
    lista = [...lista].sort((a, b) => {
      if (orden === "urgencia") {
        const u = rangoUrgencia[b.urgency ?? "Media"] - rangoUrgencia[a.urgency ?? "Media"];
        if (u !== 0) return u;
      }
      return orden === "antiguos" ? reportTime(a) - reportTime(b) : reportTime(b) - reportTime(a);
    });
    // El expediente abierto se queda aunque su cambio de estado lo saque del filtro:
    // el panel no debe cerrarse solo; la lista se actualiza al cerrarlo.
    if (abiertoId && !lista.some((r) => r.id === abiertoId)) {
      const abierto = reports.find((r) => r.id === abiertoId);
      if (abierto) lista = [abierto, ...lista];
    }
    return lista;
  }, [sinCalle, calle, orden, abiertoId, reports]);

  const totalPaginas = Math.max(1, Math.ceil(visible.length / porPagina));
  const paginaReal = Math.min(pagina, totalPaginas);
  const enPagina = visible.slice((paginaReal - 1) * porPagina, paginaReal * porPagina);

  // Al cambiar un filtro se vuelve a la primera página.
  useEffect(() => setPagina(1), [category, foco, zona, calle, orden, query, soloDuplicados, porPagina]);

  const conDuplicados = useMemo(
    () => reports.filter((r) => r.status !== "Resuelto" && (r.posiblesDuplicados?.length ?? 0) > 0).length,
    [reports],
  );

  const hayFiltros =
    category !== "Todas" || foco !== null || query.trim() !== "" || soloDuplicados || zona !== "" || calle !== null;

  function limpiar() {
    setCategory("Todas");
    setFoco(null);
    setQuery("");
    setZona("");
    setCalle(null);
    setSoloDuplicados(false);
  }

  return (
    <MuniShell title="Bandeja de reportes" description="Toca una foto para abrir el expediente y actualizar su estado.">
      <IndicadoresBandeja reports={reports} foco={foco} onElegir={setFoco} />

      <div className="muni-escalon">
        <div
          className="mb-5 space-y-3 rounded-2xl border border-white/10 bg-[#1a1917] p-3 sm:p-4"
          role="group"
          aria-label="Filtros"
          style={{ "--i": 4 } as CSSProperties}
        >
          <div className="flex flex-wrap gap-2">
            <label className="relative min-w-[14rem] flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por código, calle, zona o tipo de problema"
                aria-label="Buscar en la bandeja"
                className={cn(selectClass, "w-full pl-10")}
              />
            </label>
            <BotonFiltros
              abiertos={verFiltros}
              activos={
                Number(zona !== "") +
                Number(orden !== "recientes") +
                Number(category !== "Todas") +
                Number(calle !== null) +
                Number(soloDuplicados)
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
              <option value="recientes">Orden: más recientes</option>
              <option value="antiguos">Orden: más antiguos</option>
              <option value="urgencia">Orden: más urgentes</option>
            </select>
          </div>
          <div className={cn(!verFiltros && "max-sm:hidden")}>
            <ChipsCategoria
              valor={category === "Todas" ? null : category}
              onCambiar={(c) => setCategory(c ?? "Todas")}
              etiqueta="Filtrar por categoría"
            />
          </div>
          <ChipsCalles
            calles={calles}
            valor={calle}
            onCambiar={setCalle}
            className={cn(!verFiltros && "max-sm:hidden")}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-white/55">
            <span className="flex flex-wrap items-center gap-3">
              <span aria-live="polite">
                {rango(paginaReal, porPagina, visible.length)}
                {visible.length !== reports.length && (
                  <span className="text-white/35"> · {reports.length.toLocaleString("es-PE")} en total</span>
                )}
              </span>
              {(conDuplicados > 0 || soloDuplicados) && (
                <button
                  type="button"
                  aria-pressed={soloDuplicados}
                  onClick={() => setSoloDuplicados((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-ring",
                    soloDuplicados
                      ? "border-[#ffb020] bg-[#ffb020] text-[#1c1a17]"
                      : "border-[#ffb020]/40 text-[#f0c14d] hover:bg-[#ffb020]/10",
                  )}
                >
                  <Copy aria-hidden="true" className="size-3.5" /> Posibles duplicados ({conDuplicados})
                </button>
              )}
              {hayFiltros && (
                <button
                  type="button"
                  onClick={limpiar}
                  className="inline-flex items-center gap-1 rounded font-semibold text-sun hover:underline focus-ring"
                >
                  <X aria-hidden="true" className="size-3.5" /> Quitar filtros
                </button>
              )}
            </span>
            <label className="inline-flex items-center gap-2">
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
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Inbox} title={mode === "cargando" ? "Cargando expedientes…" : "Sin expedientes"}>
          {mode !== "cargando" && "No hay reportes con esos filtros."}
        </EmptyState>
      ) : (
        <>
          <GaleriaExpedientes
            key={paginaReal}
            reports={visible}
            mostrar={enPagina}
            abiertoId={abiertoId}
            onAbrir={setAbiertoId}
          />
          <Paginacion pagina={paginaReal} total={totalPaginas} onCambiar={setPagina} etiqueta="Páginas de la bandeja" />
        </>
      )}
    </MuniShell>
  );
}

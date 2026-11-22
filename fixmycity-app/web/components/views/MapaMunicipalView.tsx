"use client";

// Mapa del panel municipal: llena todo el espacio junto al menú del panel y, al esconder el
// menú (su botón o Ctrl + B), queda a pantalla completa. Todo flota sobre el mapa:
// - Arriba a la izquierda: el título y los filtros (tipo y estado, con el número de
//   reportes de cada estado).
// - Arriba a la derecha: la leyenda en un cuadro compacto que se puede plegar.
// - Abajo a la izquierda: el detalle del reporte que se toca (se superpone, el mapa no se achica).
// - Abajo a la derecha: "Mi ubicación" (te marca en el mapa con el punto "Tú", muestra a cuántos
//   metros está cada reporte y traza la línea hasta el que elijas) y "Ver todo" para volver a
//   encuadrar todos los pines. La ubicación solo se usa en el navegador: no se envía a ningún lado.
// Atajo: Esc cierra el detalle.
// "Gestionar expediente" abre el panel lateral encima del mapa (no lleva a otra vista); ahí se
// cambia el estado con las mismas funciones de siempre. Los reportes sin punto GPS se revisan
// igual, en el mismo panel.

import { useEffect, useMemo, useState } from "react";
import { LocateFixed, LoaderCircle, Maximize2, PanelRightOpen } from "lucide-react";
import { ChipsCategoria } from "@/components/ChipsCategoria";
import { LeyendaCompacta } from "@/components/LeyendaMapa";
import { COLOR_ESTADO, MapaOscuro, type PuntoMapa } from "@/components/MapaOscuro";
import { MuniShell } from "@/components/MuniShell";
import { PanelExpediente } from "@/components/PanelExpediente";
import { ALL_STATUSES, type Report, type ReportCategory, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const BARRA = "rounded-2xl border border-white/10 bg-[#141311]/95 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)]";

export function MapaMunicipalView() {
  const { reports } = useReports();
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  const [estado, setEstado] = useState<ReportStatus | "Todos">("Todos");
  const [elegido, setElegido] = useState<string | null>(null);
  const [encuadre, setEncuadre] = useState(0);
  const [punto, setPunto] = useState<PuntoMapa | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const [avisoUbicacion, setAvisoUbicacion] = useState<string | null>(null);

  // "Mi ubicación": pide permiso al navegador y te marca en el mapa.
  function ubicarme() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setAvisoUbicacion("Este navegador no permite usar la ubicación.");
      return;
    }
    setUbicando(true);
    setAvisoUbicacion(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPunto({ lat: p.coords.latitude, lng: p.coords.longitude, precision: p.coords.accuracy });
        setUbicando(false);
      },
      (err) => {
        setAvisoUbicacion(
          err.code === err.PERMISSION_DENIED
            ? "Permite el acceso a tu ubicación en el navegador (ícono del candado, junto a la dirección)."
            : "No pudimos obtener tu ubicación. Inténtalo otra vez.",
        );
        setUbicando(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  }

  // Reportes del tipo elegido: de aquí salen los números de cada estado.
  const delTipo = useMemo(() => (tipo === null ? reports : reports.filter((r) => r.category === tipo)), [reports, tipo]);
  const visibles = useMemo(
    () => (estado === "Todos" ? delTipo : delTipo.filter((r) => r.status === estado)),
    [delTipo, estado],
  );
  const conGps = useMemo(() => visibles.filter((r) => r.coords), [visibles]);
  const sinGps = useMemo(() => visibles.filter((r) => !r.coords), [visibles]);
  const conPunto = conGps.length;
  const sinUbicacion = sinGps.length;

  // Panel del expediente encima del mapa (no se cambia de vista). ← → recorren la lista con la
  // que se abrió: los del mapa, o los que no tienen punto GPS.
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  const [listaPanel, setListaPanel] = useState<Report[]>([]);
  function gestionar(id: string, lista: Report[]) {
    setListaPanel(lista);
    setAbiertoId(id);
  }

  // Esc: cierra el detalle del reporte.
  useEffect(() => {
    if (!elegido) return;
    const alTecla = (e: KeyboardEvent) => e.key === "Escape" && setElegido(null);
    window.addEventListener("keydown", alTecla);
    return () => window.removeEventListener("keydown", alTecla);
  }, [elegido]);

  function filtrar(cambio: () => void) {
    cambio();
    setElegido(null);
    setEncuadre((n) => n + 1);
  }

  return (
    <MuniShell completa title="Mapa de reportes">
      <div className="absolute inset-0 overflow-hidden [&_.leaflet-control-zoom]:max-sm:hidden">
        <MapaOscuro
          reportes={visibles}
          punto={punto}
          seleccionado={elegido}
          onSeleccionar={setElegido}
          className="h-full"
          claseMapa="min-h-0 flex-1"
          contador={false}
          panelFlotante
          zoomRueda
          encuadre={encuadre}
          margenSuperior={130}
          accionPanel={(r) => (
            // Fijo abajo del panel: se llega sin tener que bajar.
            <div className="sticky bottom-0 -mx-5 -mb-5 border-t border-white/10 bg-[#161513] px-5 py-3">
              <button
                type="button"
                onClick={() => gestionar(r.id, conGps)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1c1a17] bg-sun text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring"
              >
                <PanelRightOpen aria-hidden="true" className="size-4" /> Gestionar expediente
              </button>
            </div>
          )}
        />

        {/* Barra superior: título y filtros (izquierda) + leyenda (derecha). Con el menú
            escondido deja lugar a su botón para volver a mostrarlo. */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[800] flex items-start justify-between gap-3">
          <div className="pointer-events-auto flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-center gap-2">
              <p className={cn(BARRA, "flex h-11 min-w-0 items-center gap-2 rounded-full px-4 text-sm font-bold text-white")}>
                <span className="size-2 shrink-0 rounded-full bg-[#4ade80]" />
                <span className="truncate">
                  Mapa de reportes <span className="font-normal text-white/60">· {conPunto} en el mapa</span>
                </span>
              </p>
            </div>

            <div className={cn(BARRA, "flex items-center gap-2 overflow-x-auto p-1.5 [scrollbar-width:none]")}>
              <ChipsCategoria
                valor={tipo}
                onCambiar={(t) => filtrar(() => setTipo(t))}
                className="flex-nowrap"
              />
              <span aria-hidden="true" className="h-6 w-px shrink-0 bg-white/15" />
              <div role="group" aria-label="Filtrar por estado" className="flex shrink-0 gap-1.5">
                {(["Todos", ...ALL_STATUSES] as const).map((s) => {
                  const on = estado === s;
                  const n = s === "Todos" ? delTipo.length : delTipo.filter((r) => r.status === s).length;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => filtrar(() => setEstado(s))}
                      aria-pressed={on}
                      className={cn(
                        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-ring",
                        on
                          ? "border-sun bg-sun text-[#1c1a17]"
                          : "border-white/12 bg-[#1a1917] text-white/85 hover:border-white/30 hover:text-white",
                      )}
                    >
                      {s !== "Todos" && <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[s] }} />}
                      {s}
                      <span className={cn("tabular-nums", on ? "text-[#1c1a17]/70" : "text-white/45")}>{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <LeyendaCompacta className="pointer-events-auto shrink-0" />
        </div>

        {/* Reportes sin punto GPS (no se pueden ubicar en el mapa) */}
        {sinUbicacion > 0 && !elegido && (
          <p className={cn(BARRA, "absolute bottom-3 left-3 z-[700] max-w-[calc(100%-5rem)] rounded-full px-3.5 py-2 text-xs text-white/70")}>
            {sinUbicacion} {sinUbicacion === 1 ? "reporte no tiene" : "reportes no tienen"} punto GPS:{" "}
            <button
              type="button"
              onClick={() => sinGps[0] && gestionar(sinGps[0].id, sinGps)}
              className="font-semibold text-sun hover:underline focus-ring"
            >
              revisarlos aquí
            </button>
          </p>
        )}

        {/* Mi ubicación */}
        <button
          type="button"
          onClick={ubicarme}
          disabled={ubicando}
          aria-label="Mostrar mi ubicación en el mapa"
          className={cn(
            BARRA,
            "absolute bottom-[8.5rem] right-3 z-[800] inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-bold text-white transition-colors hover:border-white/30 disabled:opacity-80 focus-ring",
            punto && "border-[#ff7a2f]/60",
            elegido && "max-sm:hidden",
          )}
        >
          {ubicando ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-[#ff9a5c]" />
          ) : (
            <LocateFixed aria-hidden="true" className="size-4 text-[#ff9a5c]" />
          )}
          {ubicando ? "Ubicando…" : punto ? "Volver a mí" : "Mi ubicación"}
        </button>
        {avisoUbicacion && (
          <p
            role="alert"
            className={cn(
              BARRA,
              "absolute bottom-[11.5rem] right-3 z-[800] max-w-[min(20rem,calc(100%-1.5rem))] px-3.5 py-2.5 text-xs leading-relaxed text-[#ff9a8a]",
            )}
          >
            {avisoUbicacion}
          </p>
        )}

        {/* Volver a encuadrar todos los pines */}
        <button
          type="button"
          onClick={() => setEncuadre((n) => n + 1)}
          aria-label="Ver todos los reportes"
          className={cn(
            BARRA,
            "absolute bottom-[5.25rem] right-3 z-[800] inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-bold text-white transition-colors hover:border-white/30 focus-ring",
            elegido && "max-sm:hidden",
          )}
        >
          <Maximize2 aria-hidden="true" className="size-4 text-sun" /> Ver todo
        </button>
      </div>

      <PanelExpediente abiertoId={abiertoId} lista={listaPanel} onAbrir={setAbiertoId} />
    </MuniShell>
  );
}

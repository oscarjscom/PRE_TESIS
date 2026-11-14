"use client";

// Mapa oscuro de FixMyCity (pantalla "Reportar un problema" y mapa del inicio).
// - Tiles oscuros; los reportes aparecen uno por uno como pines con el ícono de su tipo.
// - Al tocar un pin se abre un panel lateral con el detalle y el seguimiento del reporte
//   (el mapa se achica para dejarle espacio, no queda tapado).
// - Si el vecino marcó su ubicación, se dibuja una línea desde su punto hasta el reporte.
// Solo muestra datos: no cambia nada de cómo se crea el reporte.

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Circle, GridLayer, GridLayerOptions, LayerGroup, Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Check, X } from "lucide-react";
import { ReportPhoto } from "@/components/ReportPhoto";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_STATUSES, type Report, type ReportStatus } from "@/lib/reports";
import { cn } from "@/lib/utils";

export type PuntoMapa = { lat: number; lng: number; /** Precisión del GPS en metros. */ precision?: number };

const ATE_CENTER: [number, number] = [-12.0284, -76.9175];
/** Radio para contar los reportes "cerca de ti". */
const RADIO_CERCA = 3000;

export const COLOR_ESTADO: Record<ReportStatus, string> = {
  Recibido: "#f3f1ed",
  "En proceso": "#ffb020",
  Resuelto: "#4ade80",
  Vencido: "#ff6b5b",
};

// Tabla para pasar cada gris del mapa claro a su tono oscuro: se invierte y se baja un
// poco el contraste (equivale a grayscale + invert + brightness(0.95) + contrast(0.85)).
const TONO_OSCURO = Array.from({ length: 256 }, (_, gris) => {
  const invertido = ((255 - gris) / 255) * 0.95;
  return Math.round(((invertido - 0.5) * 0.85 + 0.5) * 255);
});

function oscurecer(pixeles: Uint8ClampedArray) {
  for (let i = 0; i < pixeles.length; i += 4) {
    const gris = (pixeles[i]! * 77 + pixeles[i + 1]! * 150 + pixeles[i + 2]! * 29) >> 8;
    const tono = TONO_OSCURO[gris]!;
    pixeles[i] = tono;
    pixeles[i + 1] = tono;
    pixeles[i + 2] = tono;
  }
}

/**
 * Capa de tiles oscuros: los mismos de OpenStreetMap que el resto de la app (sin API key),
 * oscurecidos una sola vez al cargar cada uno (en un canvas). Un filtro CSS se recalculaba
 * en cada cuadro y ponía pesada la página.
 */
export function crearTilesOscuros(L: typeof import("leaflet")): GridLayer {
  const CapaOscura = L.GridLayer.extend({
    createTile(coords: { x: number; y: number; z: number }, hecho: (error?: Error, tile?: HTMLElement) => void) {
      const lienzo = document.createElement("canvas");
      lienzo.width = 256;
      lienzo.height = 256;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const ctx = lienzo.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(img, 0, 0, 256, 256);
          try {
            const datos = ctx.getImageData(0, 0, 256, 256);
            oscurecer(datos.data);
            ctx.putImageData(datos, 0, 0);
          } catch {
            // Si el navegador no deja leer los píxeles, se queda el tile original.
          }
        }
        hecho(undefined, lienzo);
      };
      img.onerror = () => hecho(new Error("No se pudo cargar el tile"), lienzo);
      img.src = `https://tile.openstreetmap.org/${coords.z}/${coords.x}/${coords.y}.png`;
      return lienzo;
    },
  });
  const Capa = CapaOscura as unknown as new (opciones: GridLayerOptions) => GridLayer;
  return new Capa({ attribution: "&copy; OpenStreetMap", maxZoom: 19 });
}

/** Distancia aproximada en metros entre dos puntos (fórmula del haversine). */
function distancia(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

export function textoDistancia(m: number) {
  return m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`;
}

/** Puntos de una curva suave entre a y b, para que la línea no sea una recta seca. */
function curva(a: { lat: number; lng: number }, b: { lat: number; lng: number }): [number, number][] {
  const medio = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  const control = {
    lat: medio.lat - (b.lng - a.lng) * 0.22,
    lng: medio.lng + (b.lat - a.lat) * 0.22,
  };
  const puntos: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    puntos.push([
      u * u * a.lat + 2 * u * t * control.lat + t * t * b.lat,
      u * u * a.lng + 2 * u * t * control.lng + t * t * b.lng,
    ]);
  }
  return puntos;
}

// Clases según el ancho en que el panel pasa al costado del mapa (deben ser literales
// para que Tailwind las genere).
const LADO = {
  md: { fila: "md:flex-row", panel: "md:w-[340px] md:shrink-0 md:border-l md:border-t-0 md:overflow-y-auto" },
  lg: { fila: "lg:flex-row", panel: "lg:w-[340px] lg:shrink-0 lg:border-l lg:border-t-0 lg:overflow-y-auto" },
} as const;

export function MapaOscuro({
  reportes,
  punto,
  seleccionado,
  onSeleccionar,
  className,
  claseMapa,
  lado = "md",
  pie,
  idPropio,
  accionPanel,
}: {
  reportes: Report[];
  /** Punto marcado por el vecino con "Usar mi ubicación". */
  punto: PuntoMapa | null;
  seleccionado: string | null;
  onSeleccionar: (id: string | null) => void;
  /** Clases del contenedor (mapa + panel). */
  className?: string;
  /** Alto/ancho del recuadro del mapa. */
  claseMapa?: string;
  /** Desde qué ancho el panel del reporte va al costado del mapa (antes va debajo). */
  lado?: keyof typeof LADO;
  /** Contenido flotante abajo a la izquierda del mapa (por ejemplo, los botones de tipo). */
  pie?: ReactNode;
  /** Id del vecino con sesión: si el reporte es suyo, el panel enlaza a "Mis reportes". */
  idPropio?: string | null;
  /** Botón extra al final del panel del reporte (por ejemplo, para el personal municipal). */
  accionPanel?: (reporte: Report) => ReactNode;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const mapa = useRef<LeafletMap | null>(null);
  const capaPines = useRef<LayerGroup | null>(null);
  const capaRuta = useRef<LayerGroup | null>(null);
  const pinPunto = useRef<Marker | null>(null);
  const circuloPrecision = useRef<Circle | null>(null);
  const encuadrado = useRef(false);
  const marcadores = useRef<Map<string, Marker>>(new Map());
  const alSeleccionar = useRef(onSeleccionar);
  alSeleccionar.current = onSeleccionar;

  const [listo, setListo] = useState(false);
  const [cargado, setCargado] = useState(false);
  // Cada pin es un <div> de Leaflet; su contenido se dibuja con React (portal).
  const [nodos, setNodos] = useState<Array<{ reporte: Report; nodo: HTMLElement }>>([]);

  const conUbicacion = reportes.filter((r) => r.coords);
  const elegido = conUbicacion.find((r) => r.id === seleccionado) ?? null;
  const cerca = punto ? conUbicacion.filter((r) => distancia(punto, r.coords!) <= RADIO_CERCA) : [];

  // Crear el mapa (una sola vez).
  useEffect(() => {
    let cancelado = false;
    let observador: ResizeObserver | null = null;

    (async () => {
      const L = await import("leaflet");
      if (cancelado || !contenedor.current || mapa.current) return;

      const m = L.map(contenedor.current, {
        center: ATE_CENTER,
        zoom: 14,
        zoomControl: false,
        scrollWheelZoom: false,
      });
      L.control.zoom({ position: "bottomright" }).addTo(m);
      const tiles = crearTilesOscuros(L);
      tiles.addTo(m);
      // El mapa entra desenfocado y se aclara cuando cargan los primeros tiles.
      tiles.once("load", () => setCargado(true));
      window.setTimeout(() => setCargado(true), 2500);

      // Tocar el mapa (fuera de un pin) cierra el panel del reporte.
      m.on("click", () => alSeleccionar.current(null));

      capaRuta.current = L.layerGroup().addTo(m);
      capaPines.current = L.layerGroup().addTo(m);
      mapa.current = m;

      observador = new ResizeObserver(() => mapa.current?.invalidateSize());
      observador.observe(contenedor.current);
      setListo(true);
    })();

    return () => {
      cancelado = true;
      observador?.disconnect();
      mapa.current?.remove();
      mapa.current = null;
      capaPines.current = null;
      capaRuta.current = null;
      pinPunto.current = null;
      circuloPrecision.current = null;
    };
  }, []);

  // Pines de los reportes.
  const firma = conUbicacion.map((r) => `${r.id}:${r.coords?.lat},${r.coords?.lng}`).join("|");
  useEffect(() => {
    if (!listo || !mapa.current || !capaPines.current) return;
    let vivo = true;
    (async () => {
      const L = await import("leaflet");
      if (!vivo || !mapa.current || !capaPines.current) return;
      capaPines.current.clearLayers();
      marcadores.current.clear();
      const nuevos: Array<{ reporte: Report; nodo: HTMLElement }> = [];
      for (const r of conUbicacion) {
        if (!r.coords) continue;
        const nodo = document.createElement("div");
        const marcador = L.marker([r.coords.lat, r.coords.lng], {
          icon: L.divIcon({ className: "", html: nodo, iconSize: [44, 58], iconAnchor: [22, 22] }),
          keyboard: false,
        });
        marcador.on("click", () => alSeleccionar.current(r.id));
        marcador.addTo(capaPines.current);
        marcadores.current.set(r.id, marcador);
        nuevos.push({ reporte: r, nodo });
      }
      setNodos(nuevos);

      // Primer encuadre: que se vean todos los reportes de Ate.
      if (!encuadrado.current && nuevos.length && !punto) {
        encuadrado.current = true;
        const limites = L.latLngBounds(nuevos.map(({ reporte }) => [reporte.coords!.lat, reporte.coords!.lng]));
        mapa.current.fitBounds(limites, { padding: [60, 60], maxZoom: 15 });
      }
    })();
    return () => {
      vivo = false;
    };
    // `firma` resume la lista: solo se redibuja si cambian los reportes o su ubicación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, firma]);

  // Punto del vecino: punto naranja con la etiqueta "Tú" y, si el GPS es impreciso, un
  // círculo con el margen de error. No recibe clics, así no tapa un reporte que esté en
  // el mismo lugar (por ejemplo, uno que el mismo vecino hizo ahí).
  useEffect(() => {
    if (!listo || !mapa.current) return;
    let vivo = true;
    (async () => {
      const L = await import("leaflet");
      if (!vivo || !mapa.current) return;
      pinPunto.current?.remove();
      circuloPrecision.current?.remove();
      pinPunto.current = null;
      circuloPrecision.current = null;
      if (!punto) return;

      if (punto.precision && punto.precision > 25) {
        circuloPrecision.current = L.circle([punto.lat, punto.lng], {
          radius: punto.precision,
          color: "#ff7a2f",
          weight: 1,
          opacity: 0.5,
          fillColor: "#ff7a2f",
          fillOpacity: 0.08,
          interactive: false,
        }).addTo(mapa.current);
      }
      pinPunto.current = L.marker([punto.lat, punto.lng], {
        icon: L.divIcon({
          className: "",
          html:
            '<span class="relative block size-16">' +
            '<span class="absolute inset-0 rounded-full bg-[#ff7a2f]/15 ring-1 ring-[#ff7a2f]/40"></span>' +
            '<span class="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#ff7a2f]"></span>' +
            '<span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-md bg-[#ff7a2f] px-1.5 py-px text-[10px] font-bold text-[#1c1a17] shadow">Tú</span>' +
            "</span>",
          iconSize: [64, 64],
          iconAnchor: [32, 32],
        }),
        keyboard: false,
        interactive: false,
        zIndexOffset: -500,
      }).addTo(mapa.current);

      // Encuadre: tu punto y los reportes cercanos. Si no hay ninguno cerca, se acerca
      // a tu punto según qué tan preciso sea el GPS.
      const cercanos = conUbicacion.filter((r) => distancia(punto, r.coords!) <= RADIO_CERCA);
      if (cercanos.length) {
        const limites = L.latLngBounds([
          [punto.lat, punto.lng],
          ...cercanos.map((r) => [r.coords!.lat, r.coords!.lng] as [number, number]),
        ]);
        mapa.current.flyToBounds(limites, { padding: [70, 70], maxZoom: 16, duration: 0.8 });
      } else {
        const zoom = !punto.precision || punto.precision < 150 ? 16 : punto.precision < 1000 ? 15 : 13;
        mapa.current.flyTo([punto.lat, punto.lng], zoom, { duration: 0.8 });
      }
    })();
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, punto]);

  // Línea desde tu punto hasta el reporte elegido.
  useEffect(() => {
    if (!listo || !mapa.current || !capaRuta.current) return;
    let vivo = true;
    (async () => {
      const L = await import("leaflet");
      if (!vivo || !mapa.current || !capaRuta.current) return;
      capaRuta.current.clearLayers();
      if (!elegido?.coords) return;
      // Esperar a que el mapa tome su nuevo ancho (el panel lo achica) antes de encuadrar.
      await new Promise((r) => window.setTimeout(r, 60));
      if (!vivo || !mapa.current || !capaRuta.current) return;
      mapa.current.invalidateSize();
      if (!punto) {
        mapa.current.panTo([elegido.coords.lat, elegido.coords.lng]);
        return;
      }
      const puntos = curva(punto, elegido.coords);
      L.polyline(puntos, { color: "#4ade80", weight: 12, opacity: 0.16, interactive: false }).addTo(capaRuta.current);
      const linea = L.polyline(puntos, {
        color: "#4ade80",
        weight: 3.5,
        opacity: 0.95,
        lineCap: "round",
        interactive: false,
        className: "ruta-trazo",
      }).addTo(capaRuta.current);
      // Con pathLength=1 la animación de "dibujarse" no depende del largo real.
      linea.getElement()?.setAttribute("pathLength", "1");
      mapa.current.fitBounds(L.latLngBounds(puntos), { padding: [60, 60], maxZoom: 17 });
    })();
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, elegido?.id, punto]);

  // El pin elegido va por encima de los demás (por si hay dos reportes en el mismo sitio).
  useEffect(() => {
    marcadores.current.forEach((m, id) => m.setZIndexOffset(id === seleccionado ? 2000 : 0));
  }, [seleccionado, nodos]);

  // En el celular el panel sale debajo del mapa: se lo muestra en pantalla al abrirlo.
  useEffect(() => {
    if (!elegido || !panel.current) return;
    if (panel.current.getBoundingClientRect().top > window.innerHeight - 80) {
      panel.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [elegido]);

  return (
    <div className={cn("flex flex-col", LADO[lado].fila, className)}>
      <div className={cn("relative isolate min-w-0 overflow-hidden bg-[#121212]", claseMapa)}>
        {/* El desenfoque de entrada va en un div aparte: Leaflet agrega sus propias clases
            al contenedor del mapa y React no debe tocarle el className después. */}
        <div
          className={cn(
            "absolute inset-0 transition-[filter,opacity] duration-700 ease-out",
            cargado ? "opacity-100 [filter:none]" : "opacity-60 [filter:blur(10px)]",
          )}
        >
          <div
            ref={contenedor}
            role="region"
            aria-label="Mapa oscuro con los reportes de Ate y tu punto marcado"
            className="mapa-oscuro absolute inset-0"
          />
        </div>

        {nodos.map(({ reporte, nodo }, i) =>
          createPortal(
            <PinReporte reporte={reporte} orden={i} activo={reporte.id === seleccionado} />,
            nodo,
            reporte.id,
          ),
        )}

        <p className="pointer-events-none absolute left-4 top-4 z-[500] flex items-center gap-2 rounded-full border border-white/10 bg-[#141311]/90 px-3 py-1.5 text-xs font-semibold text-white">
          <span className="size-2 rounded-full bg-[#4ade80]" />
          {conUbicacion.length} {conUbicacion.length === 1 ? "reporte" : "reportes"} en el mapa
          {punto && <span className="text-[#ff9a5c]">· {cerca.length} cerca de ti</span>}
        </p>

        {pie && <div className="absolute bottom-3 left-3 right-14 z-[500]">{pie}</div>}
      </div>

      {elegido && (
        <PanelReporte
          refPanel={panel}
          reporte={elegido}
          metros={punto && elegido.coords ? distancia(punto, elegido.coords) : null}
          esMio={Boolean(idPropio && elegido.reporterId === idPropio)}
          accion={accionPanel?.(elegido)}
          onCerrar={() => onSeleccionar(null)}
          className={LADO[lado].panel}
        />
      )}
    </div>
  );
}

export function PinReporte({ reporte, orden, activo }: { reporte: Report; orden: number; activo: boolean }) {
  const Icono = CATEGORIAS[reporte.category].icon;
  const color = COLOR_ESTADO[reporte.status];
  return (
    <span
      className="pin-aparece flex w-11 cursor-pointer flex-col items-center"
      style={{ animationDelay: `${Math.min(orden, 12) * 110}ms` }}
      title={`${reporte.category} · ${reporte.address}`}
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] shadow-[0_6px_16px_rgba(0,0,0,0.55)] transition-transform duration-200",
          activo ? "scale-110 ring-4 ring-[#4ade80]" : "ring-2 ring-[#141311] hover:scale-105",
        )}
      >
        <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
      </span>
      <span className="mt-1 flex items-center gap-1 whitespace-nowrap rounded-md border border-white/10 bg-[#141311] px-1.5 py-0.5 text-[10px] font-semibold text-white">
        <span className="size-1.5 rounded-full" style={{ background: color }} />
        {reporte.status}
      </span>
    </span>
  );
}

/** Panel con el detalle y el seguimiento del reporte elegido (va al costado del mapa). */
function PanelReporte({
  refPanel,
  reporte,
  metros,
  esMio,
  accion,
  onCerrar,
  className,
}: {
  refPanel: React.Ref<HTMLElement>;
  accion?: ReactNode;
  reporte: Report;
  metros: number | null;
  esMio: boolean;
  onCerrar: () => void;
  className?: string;
}) {
  const Icono = CATEGORIAS[reporte.category].icon;
  const historial = reporte.history ?? [{ status: reporte.status, date: reporte.date ?? "—" }];
  const fechas = new Map<ReportStatus, string>();
  historial.forEach((h) => fechas.set(h.status, h.date));
  const pasos = ALL_STATUSES.filter((s) => s !== "Vencido" || fechas.has("Vencido") || reporte.status === "Vencido");

  return (
    <aside
      ref={refPanel}
      key={reporte.id}
      aria-label={`Reporte ${reporte.code}`}
      className={cn(
        "panel-entra w-full border-t border-white/10 bg-[#161513] text-white [scrollbar-color:rgb(255_255_255_/_0.18)_transparent] [scrollbar-width:thin]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <p className="font-mono text-xs font-semibold text-sun">{reporte.code}</p>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar el detalle del reporte"
          className="grid size-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-ring"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="space-y-5 px-5 py-5">
        <ReportPhoto report={reporte} caption className="aspect-video w-full" />

        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
              <Icono aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
            </span>
            <h3 className="text-lg font-extrabold leading-tight">{reporte.category}</h3>
          </div>
          <p className="mt-2 text-[15px] font-semibold">{reporte.address}</p>
          <p className="mt-0.5 text-xs text-white/55">
            {reporte.zone} · {reporte.timeAgo}
          </p>
        </div>

        {reporte.description && (
          <blockquote className="border-l-2 border-sun pl-3 text-sm leading-relaxed text-white/85">
            {reporte.description}
          </blockquote>
        )}

        <dl className="divide-y divide-white/10 rounded-xl border border-white/10 text-sm">
          <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
            <dt className="text-white/55">Estado</dt>
            <dd className="flex items-center gap-1.5 font-semibold">
              <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[reporte.status] }} />
              {reporte.status}
            </dd>
          </div>
          {metros !== null && (
            <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt className="text-white/55">Distancia a tu punto</dt>
              <dd className="font-semibold">{textoDistancia(metros)}</dd>
            </div>
          )}
          {reporte.date && (
            <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt className="text-white/55">Reportado</dt>
              <dd className="font-semibold">{reporte.date}</dd>
            </div>
          )}
        </dl>

        <section aria-label="Seguimiento">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Seguimiento</h4>
          <ol className="mt-3">
            {pasos.map((s, i) => {
              const fecha = fechas.get(s);
              const actual = reporte.status === s;
              const nota = historial.find((h) => h.status === s)?.note;
              const ultimo = i === pasos.length - 1;
              return (
                <li key={s} className="grid grid-cols-[1.5rem_1fr] gap-x-3">
                  <div aria-hidden="true" className="flex flex-col items-center">
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full",
                        actual
                          ? "bg-sun text-[#1c1a17] ring-4 ring-sun/20"
                          : fecha
                            ? "bg-[#4ade80] text-[#0f2f25]"
                            : "ring-1 ring-white/20",
                      )}
                    >
                      {fecha && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    {!ultimo && (
                      <span className={cn("my-1 min-h-4 w-0.5 flex-1 rounded-full", fecha ? "bg-[#4ade80]/60" : "bg-white/10")} />
                    )}
                  </div>
                  <div className={cn("min-w-0", !ultimo && "pb-4")}>
                    <p className={cn("text-sm font-semibold", !fecha && "text-white/45")}>
                      {s}
                      {actual && <span className="ml-2 text-xs font-medium text-sun">Estado actual</span>}
                    </p>
                    <p className="text-xs text-white/50">{fecha ?? "Pendiente"}</p>
                    {nota && <p className="mt-0.5 text-xs text-white/70">{nota}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* El consejo para no duplicar reportes es para vecinos (no se muestra al personal). */}
        {!accion && (
        <p className="rounded-xl bg-white/[0.04] px-3.5 py-3 text-xs leading-relaxed text-white/65">
          {metros !== null && metros < 300
            ? "Está muy cerca de tu punto: revisa si es el mismo problema antes de reportarlo otra vez."
            : "Si es el mismo problema que ves, no hace falta reportarlo otra vez."}
        </p>
        )}

        {esMio && (
          <Link
            href={`/reporte/${reporte.id}`}
            className="flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-sm font-semibold transition-colors hover:bg-white/10 focus-ring"
          >
            Es tu reporte: abrir en Mis reportes
          </Link>
        )}
        {accion}
      </div>
    </aside>
  );
}

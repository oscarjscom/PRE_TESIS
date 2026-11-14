"use client";

// Mapa oscuro de un solo reporte (vista de detalle): mismo estilo que el mapa de reportes
// (tiles oscuros y pin con el ícono del tipo de problema). Solo muestra la ubicación.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { PinReporte, crearTilesOscuros } from "@/components/MapaOscuro";
import type { Report } from "@/lib/reports";
import { cn } from "@/lib/utils";

export function MapaPuntoOscuro({ reporte, className }: { reporte: Report; className?: string }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<LeafletMap | null>(null);
  const [nodo, setNodo] = useState<HTMLElement | null>(null);
  const [cargado, setCargado] = useState(false);
  const lat = reporte.coords?.lat;
  const lng = reporte.coords?.lng;

  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    let cancelado = false;
    let observador: ResizeObserver | null = null;

    (async () => {
      const L = await import("leaflet");
      if (cancelado || !contenedor.current || mapa.current) return;
      const m = L.map(contenedor.current, {
        center: [lat, lng],
        zoom: 16,
        zoomControl: false,
        scrollWheelZoom: false,
      });
      L.control.zoom({ position: "bottomright" }).addTo(m);
      const tiles = crearTilesOscuros(L);
      tiles.addTo(m);
      tiles.once("load", () => setCargado(true));
      window.setTimeout(() => setCargado(true), 2500);

      const elemento = document.createElement("div");
      L.marker([lat, lng], {
        icon: L.divIcon({ className: "", html: elemento, iconSize: [44, 58], iconAnchor: [22, 22] }),
        keyboard: false,
        interactive: false,
      }).addTo(m);
      setNodo(elemento);

      mapa.current = m;
      observador = new ResizeObserver(() => mapa.current?.invalidateSize());
      observador.observe(contenedor.current);
    })();

    return () => {
      cancelado = true;
      observador?.disconnect();
      mapa.current?.remove();
      mapa.current = null;
    };
  }, [lat, lng]);

  return (
    <div className={cn("relative isolate overflow-hidden bg-[#121212]", className)}>
      <div
        className={cn(
          "absolute inset-0 transition-[filter,opacity] duration-700 ease-out",
          cargado ? "opacity-100 [filter:none]" : "opacity-60 [filter:blur(10px)]",
        )}
      >
        <div
          ref={contenedor}
          role="img"
          aria-label={`Mapa con la ubicación del reporte en ${reporte.address}`}
          className="mapa-oscuro absolute inset-0"
        />
      </div>
      {nodo && createPortal(<PinReporte reporte={reporte} orden={0} activo />, nodo)}
    </div>
  );
}

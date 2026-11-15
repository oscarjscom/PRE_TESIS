"use client";

// Mapa oscuro de un solo reporte (vista de detalle): mismo estilo que el mapa de reportes
// (tiles oscuros y pin con el ícono del tipo de problema). Solo muestra la ubicación.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { PinReporte, crearTilesOscuros } from "@/components/MapaOscuro";
import type { Report } from "@/lib/reports";
import { cn } from "@/lib/utils";

export function MapaPuntoOscuro({ reporte, className }: { reporte: Report; className?: string }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<LeafletMap | null>(null);
  const marcador = useRef<Marker | null>(null);
  const [nodo, setNodo] = useState<HTMLElement | null>(null);
  const [cargado, setCargado] = useState(false);
  const lat = reporte.coords?.lat;
  const lng = reporte.coords?.lng;
  // Último punto conocido: el mapa se crea una sola vez con él y luego solo se mueve.
  const punto = useRef<[number, number] | null>(null);
  punto.current = lat !== undefined && lng !== undefined ? [lat, lng] : null;
  const hayPunto = punto.current !== null;

  useEffect(() => {
    if (!hayPunto) return;
    let cancelado = false;
    let observador: ResizeObserver | null = null;

    (async () => {
      const L = await import("leaflet");
      if (cancelado || !contenedor.current || mapa.current || !punto.current) return;
      const [lat, lng] = punto.current;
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
      marcador.current = L.marker([lat, lng], {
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
      marcador.current = null;
    };
  }, [hayPunto]);

  // Al pasar a otro reporte (ej. en la bandeja municipal) no se rehace el mapa: solo se
  // centra en el nuevo punto y se mueve el pin. Antes se destruía y se creaba de nuevo.
  useEffect(() => {
    if (lat === undefined || lng === undefined || !mapa.current || !marcador.current) return;
    mapa.current.setView([lat, lng], 16, { animate: false });
    marcador.current.setLatLng([lat, lng]);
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

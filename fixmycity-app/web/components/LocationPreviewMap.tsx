"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

/** Mini mapa real (no interactivo) para confirmar un único punto GPS, p. ej. el
 * botón "Usar mi ubicación" del formulario de reporte. Usa el mismo Leaflet +
 * tiles de OpenStreetMap que el mapa público (components/ReportsMap.tsx), solo
 * que con un único marcador y sin controles. */
export function LocationPreviewMap({ lat, lng }: { lat: number; lng: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 16,
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        touchZoom: false,
        boxZoom: false,
        keyboard: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);
      // Ícono propio en vez del marcador por defecto de Leaflet: ese default busca
      // marker-icon.png/marker-shadow.png en la raíz del sitio (bug conocido de
      // Leaflet con bundlers) y tira 404. Mismo estilo de pin que el mapa público.
      const icon = L.divIcon({
        className: "",
        html: '<span style="display:block;width:24px;height:24px;border-radius:50% 50% 50% 0;background:#a34a1c;border:2px solid white;transform:rotate(-45deg);box-shadow:0 1px 4px rgba(0,0,0,.5);"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 24],
      });
      markerRef.current = L.marker([lat, lng], { icon }).addTo(map);

      mapRef.current = map;
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Las coordenadas se actualizan con setView/setLatLng más abajo: el mapa
    // solo se crea una vez, con la posición que tenía al montarse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current || !markerRef.current) return;
    mapRef.current.setView([lat, lng], mapRef.current.getZoom());
    markerRef.current.setLatLng([lat, lng]);
  }, [lat, lng, ready]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Mapa con el punto GPS marcado en ${lat.toFixed(5)}, ${lng.toFixed(5)}`}
      className="h-full w-full [&_.leaflet-control-attribution]:text-[8px]"
    />
  );
}

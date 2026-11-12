"use client";

import { useEffect, useRef, useState } from "react";
import type { LatLngBounds, Map as LeafletMap, LayerGroup, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Report, ReportStatus } from "@/lib/reports";

const STATUS_COLOR: Record<ReportStatus, string> = {
  Recibido: "#1d4ed8",
  "En proceso": "#d97706",
  Resuelto: "#157f4f",
  Vencido: "#c0271f",
};

const ATE_CENTER: [number, number] = [-12.0284, -76.9175];

function pinHtml(color: string, selected: boolean) {
  const size = selected ? 24 : 16;
  const ring = selected
    ? `box-shadow:0 0 0 4px ${color}55,0 1px 4px rgba(0,0,0,.5);`
    : "box-shadow:0 1px 4px rgba(0,0,0,.5);";
  return `<span style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid white;${ring}"></span>`;
}

export function ReportsMap({
  reports,
  selectedId,
  onSelectReport,
}: {
  reports: Report[];
  selectedId?: string | null;
  onSelectReport?: (report: Report) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const markersRef = useRef<Map<string, Marker>>(new Map());
  const boundsRef = useRef<LatLngBounds | null>(null);
  const onSelectRef = useRef(onSelectReport);
  onSelectRef.current = onSelectReport;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | null = null;

    (async () => {
      // Leaflet usa window: se carga solo en el navegador.
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: ATE_CENTER,
        zoom: 14,
        scrollWheelZoom: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);

      // Si el mapa se crea oculto (ancho 0), Leaflet calcula mal el encuadre:
      // al hacerse visible se recalcula el tamaño y se vuelve a encuadrar Ate.
      let wasHidden = containerRef.current.clientWidth === 0;
      observer = new ResizeObserver(([entry]) => {
        if (!entry || !mapRef.current) return;
        const { width, height } = entry.contentRect;
        if (width === 0 || height === 0) {
          wasHidden = true;
          return;
        }
        mapRef.current.invalidateSize();
        if (wasHidden) {
          wasHidden = false;
          if (boundsRef.current) mapRef.current.fitBounds(boundsRef.current, { maxZoom: 16 });
          else mapRef.current.setView(ATE_CENTER, 14);
        }
      });
      observer.observe(containerRef.current);

      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const map = mapRef.current;
      const layer = layerRef.current;
      if (!map || !layer) return;
      const L = await import("leaflet");
      layer.clearLayers();
      markersRef.current.clear();

      const withCoords = reports.filter((r) => r.coords);
      withCoords.forEach((r) => {
        const color = STATUS_COLOR[r.status];
        const icon = L.divIcon({
          className: "",
          html: pinHtml(color, r.id === selectedId),
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        const marker = L.marker([r.coords!.lat, r.coords!.lng], {
          icon,
          alt: `${r.code} · ${r.category} · ${r.address}`,
        })
          .on("click", () => onSelectRef.current?.(r))
          .addTo(layer);
        marker
          .getElement()
          ?.setAttribute(
            "aria-label",
            `Reporte ${r.code}: ${r.category} en ${r.address} (${r.status})`,
          );
        markersRef.current.set(r.id, marker);
      });

      if (withCoords.length > 0) {
        const bounds = L.latLngBounds(withCoords.map((r) => [r.coords!.lat, r.coords!.lng])).pad(
          0.35,
        );
        boundsRef.current = bounds;
        map.fitBounds(bounds, { maxZoom: 16 });
      } else {
        boundsRef.current = null;
        map.setView(ATE_CENTER, 14);
      }
    })();
  }, [reports, selectedId, ready]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Mapa de reportes en Ate, Lima. Toca un punto para ver el detalle del reporte."
      className="h-full w-full cursor-pointer [&_.leaflet-control-attribution]:text-[9px]"
    />
  );
}

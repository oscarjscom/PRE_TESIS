"use client";

import { useEffect, useState } from "react";
import { api, API_URL, type ApiZone } from "./api";

// Zonas para el modo demostración (sin API) o mientras llega la respuesta real.
// Mismos nombres que sembró `db/schema.sql`, para que el selector no quede vacío.
const ZONAS_DEMO: ApiZone[] = [
  { id: "demo-ate-centro", name: "Ate Centro", district_id: "", district_name: null },
  { id: "demo-ate-norte", name: "Ate Norte", district_id: "", district_name: null },
  { id: "demo-ate-sur", name: "Ate Sur", district_id: "", district_name: null },
  { id: "demo-huaycan", name: "Huaycán", district_id: "", district_name: null },
  { id: "demo-santa-clara", name: "Santa Clara", district_id: "", district_name: null },
];

let cache: ApiZone[] | null = null;
let pending: Promise<ApiZone[]> | null = null;

function cargar(): Promise<ApiZone[]> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = (API_URL ? api.listZones() : Promise.resolve(ZONAS_DEMO))
      .then((zones) => (cache = zones.length > 0 ? zones : ZONAS_DEMO))
      .catch(() => (cache = ZONAS_DEMO));
  }
  return pending;
}

/** Hay que llamarla antes de usar `zoneIdFor`/`zoneNameFor` fuera de un componente React. */
export function ensureZonesLoaded(): Promise<ApiZone[]> {
  return cargar();
}

/** Lista reactiva de zonas para selects/filtros: arranca en demo y se actualiza cuando llega la API. */
export function useZones(): ApiZone[] {
  const [zones, setZones] = useState<ApiZone[]>(cache ?? ZONAS_DEMO);
  useEffect(() => {
    let vivo = true;
    cargar().then((z) => {
      if (vivo) setZones(z);
    });
    return () => {
      vivo = false;
    };
  }, []);
  return zones;
}

export function zoneIdFor(zoneName: string): string | undefined {
  return (cache ?? ZONAS_DEMO).find((z) => z.name === zoneName)?.id;
}

export function zoneNameFor(zoneId: string | null | undefined): string {
  if (!zoneId) return "Ate";
  return (cache ?? ZONAS_DEMO).find((z) => z.id === zoneId)?.name ?? "Ate";
}

"use client";

import { usePathname } from "next/navigation";

/**
 * Dirección que ve el vecino, sin el prefijo interno "/movil". Las copias para el celular se
 * sirven desde app/movil/... pero en el navegador la dirección sigue siendo /ciudadano, etc.;
 * si se usara usePathname() tal cual, el servidor y el celular no coincidirían.
 */
export function useRutaMovil(): string {
  const ruta = usePathname() ?? "/";
  if (ruta === "/movil") return "/";
  return ruta.startsWith("/movil/") ? ruta.slice("/movil".length) : ruta;
}

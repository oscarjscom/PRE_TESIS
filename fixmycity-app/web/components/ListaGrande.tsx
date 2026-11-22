"use client";

// Piezas para listas largas del panel municipal (bandeja y cola de prioridad), pensadas para
// cuando hay cientos o miles de expedientes: páginas, nombre de la calle de una dirección para
// agrupar ("Dónde se concentran") y comparación de textos sin tildes ni mayúsculas.

import { ChevronLeft, ChevronRight, MapPin, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

/** Texto para comparar: sin tildes, en minúsculas. */
export const clave = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Nombre de la calle de una dirección ("Av. Nicolás Ayllón 5200, Ate" → "Av. Nicolás Ayllón"). */
export function calleDe(direccion: string): string | null {
  const primera = direccion.split(",")[0]?.trim() ?? "";
  if (!primera || /^punto gps/i.test(primera) || /^-?\d/.test(primera)) return null;
  let calle = primera;
  for (let i = 0; i < 3; i++) {
    calle = calle
      .replace(/\s+(n[°º.]?\s*)?(\d+[\w-]*|s\/n|cdra\.?\s*\d+|cuadra\s*\d+|mz\.?\s*\w+|lt\.?\s*\w+)\s*$/i, "")
      .trim();
  }
  return calle.length >= 3 ? calle : null;
}

export type CalleConCasos = { clave: string; nombre: string; total: number };

/** Calles con más casos en la lista (de mayor a menor). */
export function callesConCasos(lista: { address: string }[]): CalleConCasos[] {
  const m = new Map<string, { nombre: string; total: number }>();
  for (const r of lista) {
    const c = calleDe(r.address);
    if (!c) continue;
    const k = clave(c);
    const v = m.get(k);
    if (v) v.total += 1;
    else m.set(k, { nombre: c, total: 1 });
  }
  return [...m.entries()].map(([k, v]) => ({ clave: k, ...v })).sort((a, b) => b.total - a.total);
}

/** Números de página con "…" (1 … 4 5 6 … 50). */
function paginas(actual: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const lista: (number | "…")[] = [1];
  const desde = Math.max(2, actual - 1);
  const hasta = Math.min(total - 1, actual + 1);
  if (desde > 2) lista.push("…");
  for (let p = desde; p <= hasta; p++) lista.push(p);
  if (hasta < total - 1) lista.push("…");
  lista.push(total);
  return lista;
}

export const selectClass =
  "h-10 rounded-full border border-white/12 bg-[#141311] px-3.5 text-sm text-white outline-none transition-colors hover:border-white/25 focus:border-sun/60";

/** "1–20 de 1.000" */
export function rango(pagina: number, porPagina: number, total: number) {
  if (total === 0) return "Sin resultados con estos filtros";
  const f = (n: number) => n.toLocaleString("es-PE");
  return `${f((pagina - 1) * porPagina + 1)}–${f(Math.min(pagina * porPagina, total))} de ${f(total)}`;
}

export function Paginacion({
  pagina,
  total,
  onCambiar,
  etiqueta = "Páginas",
}: {
  pagina: number;
  total: number;
  onCambiar: (p: number) => void;
  etiqueta?: string;
}) {
  if (total <= 1) return null;
  const ir = (p: number) => {
    onCambiar(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <nav aria-label={etiqueta} className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => ir(pagina - 1)}
        disabled={pagina === 1}
        className="inline-flex h-9 items-center gap-1 rounded-full border border-white/12 px-3 text-sm font-semibold text-white/75 hover:border-white/30 hover:text-white disabled:opacity-35 focus-ring"
      >
        <ChevronLeft aria-hidden="true" className="size-4" /> Anterior
      </button>
      {paginas(pagina, total).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-white/35">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => ir(p)}
            aria-current={p === pagina ? "page" : undefined}
            className={cn(
              "grid h-9 min-w-9 place-items-center rounded-full px-2 text-sm font-semibold tabular-nums focus-ring",
              p === pagina ? "bg-sun text-[#1c1a17]" : "text-white/65 hover:bg-white/[0.07] hover:text-white",
            )}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => ir(pagina + 1)}
        disabled={pagina === total}
        className="inline-flex h-9 items-center gap-1 rounded-full border border-white/12 px-3 text-sm font-semibold text-white/75 hover:border-white/30 hover:text-white disabled:opacity-35 focus-ring"
      >
        Siguiente <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}

/** Celular: botón que muestra u oculta los filtros (así no ocupan la pantalla). */
export function BotonFiltros({
  abiertos,
  activos,
  onAlternar,
}: {
  abiertos: boolean;
  activos: number;
  onAlternar: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAlternar}
      aria-expanded={abiertos}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-ring sm:hidden",
        abiertos || activos > 0 ? "border-sun/60 text-white" : "border-white/12 text-white/75",
      )}
    >
      <SlidersHorizontal aria-hidden="true" className="size-4" />
      Filtros
      {activos > 0 && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[11px] font-bold text-[#1c1a17]">
          {activos}
        </span>
      )}
    </button>
  );
}

/** Fila de calles con más casos (chips). Al tocar una, filtra por esa calle. */
export function ChipsCalles({
  calles,
  valor,
  onCambiar,
  className,
}: {
  calles: CalleConCasos[];
  valor: string | null;
  onCambiar: (c: string | null) => void;
  className?: string;
}) {
  if (calles.length === 0) return null;
  return (
    <div className={cn("flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]", className)}>
      <span className="mr-1 shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">Calles</span>
      {calles.slice(0, 12).map((c) => {
        const on = valor === c.clave;
        return (
          <button
            key={c.clave}
            type="button"
            aria-pressed={on}
            onClick={() => onCambiar(on ? null : c.clave)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-ring",
              on ? "border-sun bg-sun/15 text-white" : "border-white/12 text-white/70 hover:border-white/30 hover:text-white",
            )}
          >
            <MapPin aria-hidden="true" className="size-3" /> {c.nombre}
            <span className="text-white/45">{c.total}</span>
          </button>
        );
      })}
    </div>
  );
}

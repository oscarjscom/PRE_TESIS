"use client";

// Botoncitos de categoría (luz, agua, vereda, pista…) con el mismo ícono que llevan los
// pines del mapa. Sirven para filtrar los reportes del mapa y, en el formulario, para
// ayudar a escribir la descripción. No envían nada al backend: la categoría del reporte
// la sigue decidiendo el clasificador a partir del texto.

import { LayoutGrid } from "lucide-react";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_CATEGORIES, type ReportCategory } from "@/lib/reports";
import { cn } from "@/lib/utils";

/** Nombre corto y cotidiano de cada categoría, como lo diría un vecino. */
export const NOMBRE_CORTO: Record<ReportCategory, string> = {
  Bache: "Pista",
  Vereda: "Vereda",
  Escalón: "Escalera",
  Alumbrado: "Luz",
  Basura: "Basura",
  "Fuga de agua": "Agua",
  Otro: "Otro",
};

export function ChipsCategoria({
  valor,
  onCambiar,
  conTodos = true,
  soloIconos = false,
  className,
  etiqueta = "Filtrar por tipo de problema",
}: {
  valor: ReportCategory | null;
  onCambiar: (categoria: ReportCategory | null) => void;
  /** Muestra el botón "Todos" para quitar el filtro. */
  conTodos?: boolean;
  /** Solo el ícono (el nombre queda como texto oculto y como título). */
  soloIconos?: boolean;
  className?: string;
  etiqueta?: string;
}) {
  const base =
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border text-xs font-semibold transition-colors duration-150 focus-ring";
  const tam = soloIconos ? "size-9 justify-center" : "h-9 px-3";
  const estilo = (activo: boolean) =>
    activo
      ? "border-sun bg-sun text-[#1c1a17]"
      : "border-white/12 bg-[#1a1917] text-white/85 hover:border-white/30 hover:text-white";

  return (
    <div role="group" aria-label={etiqueta} className={cn("flex flex-wrap gap-1.5", className)}>
      {conTodos && (
        <button
          type="button"
          onClick={() => onCambiar(null)}
          aria-pressed={valor === null}
          title="Todos"
          className={cn(base, tam, estilo(valor === null))}
        >
          <LayoutGrid aria-hidden="true" className="size-3.5" />
          <span className={soloIconos ? "sr-only" : undefined}>Todos</span>
        </button>
      )}
      {ALL_CATEGORIES.filter((c) => c !== "Otro").map((c) => {
        const Icono = CATEGORIAS[c].icon;
        const activo = valor === c;
        return (
          <button
            key={c}
            type="button"
            onClick={() => onCambiar(activo && conTodos ? null : c)}
            aria-pressed={activo}
            title={NOMBRE_CORTO[c]}
            className={cn(base, tam, estilo(activo))}
          >
            <Icono aria-hidden="true" className="size-3.5" />
            <span className={soloIconos ? "sr-only" : undefined}>{NOMBRE_CORTO[c]}</span>
          </button>
        );
      })}
    </div>
  );
}

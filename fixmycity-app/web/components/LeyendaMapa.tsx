"use client";

// Leyenda del mapa: qué significa cada ícono (tipo de problema) y cada color (estado del
// reporte). Usa los mismos íconos y colores que los pines de MapaOscuro.

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_CATEGORIES, ALL_STATUSES } from "@/lib/reports";
import { cn } from "@/lib/utils";

const QUE_ES: Record<string, string> = {
  Bache: "Baches y huecos en la pista",
  Vereda: "Veredas rotas o levantadas",
  Escalón: "Escaleras y gradas dañadas",
  Alumbrado: "Postes de luz apagados",
  Basura: "Basura o desmonte",
  "Fuga de agua": "Fugas de agua o desagüe",
  Otro: "Otros problemas de la vía",
};

export function LeyendaMapa({ className }: { className?: string }) {
  return (
    <section
      className={cn("rounded-2xl border border-white/10 bg-[#161513] p-4 text-white sm:p-5", className)}
      aria-labelledby="leyenda-mapa"
    >
      <h3 id="leyenda-mapa" className="font-bloque text-sm uppercase tracking-wide text-sun">
        Leyenda del mapa
      </h3>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
            Ícono = tipo de problema
          </p>
          <ul className="mt-2.5 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {ALL_CATEGORIES.map((c) => {
              const Icono = CATEGORIAS[c].icon;
              return (
                <li key={c} className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#141311]">
                    <Icono aria-hidden="true" className="size-4" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-sm font-semibold">{NOMBRE_CORTO[c]}</span>
                    <span className="block truncate text-xs text-white/55">{QUE_ES[c]}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:border-l lg:border-white/10 lg:pl-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
            Color = estado
          </p>
          <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 lg:grid-cols-1">
            {ALL_STATUSES.map((s) => (
              <li key={s} className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: COLOR_ESTADO[s] }} />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * Leyenda compacta para poner sobre el mapa (esquina superior derecha): ícono = tipo de
 * problema y color = estado, en un cuadro chico que se puede plegar. En celular empieza
 * plegada para no tapar el mapa.
 */
export function LeyendaCompacta({ className }: { className?: string }) {
  const [abierta, setAbierta] = useState(true);
  useEffect(() => {
    if (window.innerWidth < 768) setAbierta(false);
  }, []);

  return (
    <section
      aria-label="Leyenda del mapa"
      className={cn(
        "overflow-hidden rounded-2xl border border-white/10 bg-[#141311]/95 text-white shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)]",
        abierta ? "w-[14.5rem]" : "w-auto",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-sun focus-ring"
      >
        Leyenda
        <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", abierta && "rotate-180")} />
      </button>
      {abierta && (
        <div className="space-y-3 border-t border-white/10 px-3.5 pb-3.5 pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">Ícono = tipo</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-2">
              {ALL_CATEGORIES.map((c) => {
                const Icono = CATEGORIAS[c].icon;
                return (
                  <li key={c} className="flex items-center gap-1.5 text-[12px] font-semibold">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                      <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.3} />
                    </span>
                    {NOMBRE_CORTO[c]}
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">Color = estado</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-2">
              {ALL_STATUSES.map((st) => (
                <li key={st} className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <span className="size-2.5 shrink-0 rounded-full ring-1 ring-white/20" style={{ background: COLOR_ESTADO[st] }} />
                  {st}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

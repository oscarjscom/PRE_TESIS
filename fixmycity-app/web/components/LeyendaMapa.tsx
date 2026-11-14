// Leyenda del mapa: qué significa cada ícono (tipo de problema) y cada color (estado del
// reporte). Usa los mismos íconos y colores que los pines de MapaOscuro.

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

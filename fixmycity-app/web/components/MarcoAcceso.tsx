// Marco de las pantallas de acceso (iniciar sesión y crear cuenta), con la estética
// oscura de FixMyCity: ventana dividida en dos, el formulario a la izquierda y un panel
// de la marca a la derecha (en celular, el panel va debajo). Es solo diseño.

import type { ReactNode } from "react";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { cn } from "@/lib/utils";

/** Botón principal amarillo con borde y sombra dura, como los de la barra. */
export const BOTON_ACCESO =
  "w-full rounded-xl border-2 border-[#1c1a17] bg-sun font-bloque text-sm uppercase tracking-wide text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-sun hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] disabled:translate-x-0 disabled:translate-y-0 disabled:opacity-60";

export function MarcoAcceso({
  titulo,
  descripcion,
  aviso,
  lateral,
  pie,
  children,
}: {
  titulo: string;
  descripcion: string;
  /** Aviso arriba del formulario (modo demostración, datos de prueba…). */
  aviso?: ReactNode;
  /** Panel de la derecha. */
  lateral: ReactNode;
  /** Enlaces debajo del formulario. */
  pie?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-12">
      <div className="zona-oscura grid overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)] md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <section className="bg-[#161513] px-5 py-7 sm:px-8 sm:py-9">
          <h1 className="text-[28px] font-extrabold leading-tight sm:text-[32px]">{titulo}</h1>
          <p className="mt-1.5 text-[15px] text-white/60">{descripcion}</p>
          {aviso && <div className="mt-5">{aviso}</div>}
          <div className="mt-6">{children}</div>
          {pie && <div className="mt-6 space-y-1.5 text-center text-sm text-white/60">{pie}</div>}
        </section>

        <aside className="grid-navy relative isolate overflow-hidden border-t border-white/10 px-5 py-7 sm:px-8 sm:py-9 md:border-l md:border-t-0">
          <MarcaAgua className="bottom-10" />
          {lateral}
        </aside>
      </div>
    </main>
  );
}

/** Lista con checks: se marca cada punto cuando ya está listo. */
export function ListaChecks({
  items,
  className,
}: {
  items: Array<{ texto: ReactNode; detalle?: ReactNode; hecho: boolean; etiqueta?: string }>;
  className?: string;
}) {
  return (
    <ol className={cn("space-y-3", className)}>
      {items.map((p, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors duration-300",
              p.hecho ? "bg-[#4ade80] text-[#0f2f25]" : "text-white/50 ring-1 ring-white/20",
            )}
          >
            {p.hecho ? (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3}>
                <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              i + 1
            )}
          </span>
          <span className="min-w-0">
            <span className={cn("block text-sm font-semibold", !p.hecho && "text-white/75")}>
              {p.texto}
              {p.etiqueta && (
                <span className="ml-2 rounded-full border border-white/15 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-white/55">
                  {p.etiqueta}
                </span>
              )}
              <span className="sr-only">{p.hecho ? " (listo)" : " (pendiente)"}</span>
            </span>
            {p.detalle && <span className="mt-0.5 block text-[13px] leading-relaxed text-white/55">{p.detalle}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

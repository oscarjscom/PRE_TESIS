// Plantilla de las páginas de estado (404 y error): número grande con una línea de color,
// el mensaje y los botones a la izquierda, y el robot inspector flotando entre esferas a la
// derecha. Las animaciones son solo de CSS (transform), así que no ponen pesada la página.

import type { ReactNode } from "react";
import { RobotDetective } from "@/components/RobotDetective";
import { RobotInspector } from "@/components/RobotInspector";
import { RobotMecanico } from "@/components/RobotMecanico";
import { cn } from "@/lib/utils";

/** Botón principal amarillo con borde y sombra dura (mismo estilo que la barra de arriba). */
export const BOTON_ESTADO =
  "inline-flex h-12 items-center gap-2 rounded-xl border-2 border-[#1c1a17] bg-sun px-5 font-bloque text-sm uppercase text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring";

/** Botón secundario con borde claro. */
export const BOTON_ESTADO_SECUNDARIO =
  "inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-semibold text-white/85 transition-colors hover:border-white/40 hover:text-white focus-ring";

// Cada página tiene su personaje, con su emoción y su color:
// inspector alegre (404), mecánico preocupado (error) y detective confundido (expediente).
const PERSONAJES = {
  inspector: {
    dibujo: <RobotInspector className="rotate-3" />,
    linea: "bg-gradient-to-r from-sun to-[#e2462b]",
    luz: "bg-[radial-gradient(closest-side,rgb(255_194_26_/_0.16),transparent)]",
  },
  mecanico: {
    dibujo: <RobotMecanico className="-rotate-3" />,
    linea: "bg-gradient-to-r from-[#ff6b5b] to-sun",
    luz: "bg-[radial-gradient(closest-side,rgb(255_107_91_/_0.18),transparent)]",
  },
  detective: {
    dibujo: <RobotDetective className="-rotate-2" />,
    linea: "bg-gradient-to-r from-[#38d3f5] to-sun",
    luz: "bg-[radial-gradient(closest-side,rgb(56_211_245_/_0.16),transparent)]",
  },
} as const;

// Esferas que flotan alrededor del robot: posición, tamaño y ritmo distintos.
const ESFERAS = [
  { pos: "left-[6%] top-[14%]", tam: "size-14", dur: "9s", ret: "0s" },
  { pos: "left-[18%] top-[62%]", tam: "size-8", dur: "7s", ret: "-2s" },
  { pos: "right-[10%] top-[8%]", tam: "size-10", dur: "8s", ret: "-4s" },
  { pos: "right-[4%] top-[48%]", tam: "size-16", dur: "11s", ret: "-1s" },
  { pos: "right-[22%] bottom-[6%]", tam: "size-7", dur: "6s", ret: "-3s" },
  { pos: "left-[34%] bottom-[2%]", tam: "size-11", dur: "10s", ret: "-5s" },
  { pos: "left-[2%] bottom-[24%]", tam: "size-5", dur: "7s", ret: "-6s" },
];

export function PaginaEstado({
  codigo,
  titulo,
  texto,
  acciones,
  personaje = "inspector",
  className,
}: {
  codigo: string;
  titulo: string;
  texto: string;
  acciones: ReactNode;
  personaje?: keyof typeof PERSONAJES;
  className?: string;
}) {
  const p = PERSONAJES[personaje];
  return (
    <section
      className={cn(
        "relative isolate flex items-center overflow-hidden bg-[#0f0e0d] text-white",
        className,
      )}
    >
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10 opacity-70" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:py-20">
        <div className="animate-rise">
          <p className="font-bloque text-[6.5rem] leading-none text-[#f3f1ed] sm:text-[8.5rem]">{codigo}</p>
          <span
            aria-hidden="true"
            className={cn("mt-4 block h-1.5 w-44 rounded-full", p.linea)}
          />
          <h1 className="mt-7 max-w-md text-3xl font-extrabold leading-tight sm:text-4xl">{titulo}</h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/60 sm:text-base">{texto}</p>
          <div className="mt-8 flex flex-wrap gap-3">{acciones}</div>
        </div>

        <div aria-hidden="true" className="relative mx-auto h-[22rem] w-full max-w-md sm:h-[28rem]">
          {/* Luz detrás del robot */}
          <div
            className={cn("absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2", p.luz)}
          />
          {ESFERAS.map((e, i) => (
            <span
              key={i}
              className={cn(
                "absolute rounded-full bg-[radial-gradient(circle_at_32%_30%,#8a847c,#2a2826_55%,#141311)] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.8)] motion-safe:animate-[flotar_var(--dur)_ease-in-out_infinite]",
                e.pos,
                e.tam,
              )}
              style={{ ["--dur" as string]: e.dur, animationDelay: e.ret }}
            />
          ))}
          <div className="absolute inset-x-0 top-1/2 mx-auto w-56 -translate-y-1/2 sm:w-64">
            <div className="motion-safe:animate-[flotar_7s_ease-in-out_infinite]">
              {p.dibujo}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

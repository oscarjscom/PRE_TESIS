// Fondo técnico de cada vista: patrones de plano superpuestos, una palabra gigante
// de contorno y marcas de obra (engranaje, mira, tuerca, regla...) que flotan despacio.
// Todo es decorativo: no recibe clics, se oculta a lectores de pantalla y queda detrás
// del contenido. El contenedor padre debe ser `relative isolate`.

import {
  Compass,
  Cog,
  Crosshair,
  Gauge,
  Hexagon,
  Plus,
  Radar,
  Ruler,
  TriangleAlert,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Shape = {
  Icon: LucideIcon;
  className: string;
  size: string;
  motion: string;
  /** Solo se muestra desde pantallas medianas. */
  wide?: boolean;
};

const ACCENTS = [
  "text-tech-1",
  "text-tech-2",
  "text-tech-3",
  "text-tech-4",
  "text-tech-5",
] as const;
const WORD_STROKES = [
  "[-webkit-text-stroke-color:var(--color-tech-1)]",
  "[-webkit-text-stroke-color:var(--color-tech-2)]",
  "[-webkit-text-stroke-color:var(--color-tech-3)]",
  "[-webkit-text-stroke-color:var(--color-tech-4)]",
  "[-webkit-text-stroke-color:var(--color-tech-5)]",
] as const;

const FLOAT = "animate-[tech-float_7s_ease-in-out_infinite]";
const FLOAT_REVERSE = "animate-[tech-float-reverse_6s_ease-in-out_infinite]";
const SPIN = "animate-[tech-spin_28s_linear_infinite]";

const SHAPES: Shape[] = [
  { Icon: Cog, className: "right-[6%] top-[14%]", size: "size-24", motion: SPIN },
  { Icon: Crosshair, className: "left-[4%] top-[34%]", size: "size-16", motion: FLOAT },
  { Icon: Hexagon, className: "right-[10%] top-[52%]", size: "size-20", motion: FLOAT_REVERSE, wide: true },
  { Icon: Plus, className: "left-[12%] top-[68%]", size: "size-10", motion: FLOAT, wide: true },
  { Icon: Ruler, className: "right-[3%] top-[78%]", size: "size-16", motion: FLOAT_REVERSE },
  { Icon: TriangleAlert, className: "left-[3%] top-[10%]", size: "size-12", motion: FLOAT_REVERSE, wide: true },
  { Icon: Radar, className: "left-[46%] top-[88%]", size: "size-14", motion: SPIN, wide: true },
  { Icon: Wrench, className: "right-[38%] top-[6%]", size: "size-12", motion: FLOAT, wide: true },
  { Icon: Gauge, className: "left-[60%] top-[42%]", size: "size-14", motion: FLOAT_REVERSE, wide: true },
  { Icon: Compass, className: "left-[28%] top-[92%]", size: "size-12", motion: FLOAT },
];

export function Backdrop({
  word,
  accent = 0,
  shapes = 6,
  className,
}: {
  /** Palabra gigante de fondo (una sola, en mayúsculas). */
  word?: string;
  /** Acento (0 a 4) con el que arranca la rotación de colores de esta vista. */
  accent?: number;
  /** Cantidad de marcas de obra visibles. */
  shapes?: number;
  className?: string;
}) {
  const start = ((accent % 5) + 5) % 5;
  const chosen = SHAPES.slice(start % SHAPES.length).concat(SHAPES).slice(0, shapes);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <div className="pattern-mesh absolute inset-0" />
      <div className="pattern-grid absolute inset-0 opacity-90" />
      <div className="pattern-dots absolute inset-0 opacity-70 [mask-image:linear-gradient(180deg,black,transparent_70%)]" />
      <div className="pattern-stripes absolute inset-x-0 top-0 h-48 [mask-image:linear-gradient(180deg,black,transparent)]" />

      {word && (
        <p
          className={cn(
            "absolute -right-6 top-20 select-none font-display text-[clamp(7rem,21vw,19rem)] font-black uppercase leading-none tracking-tighter text-transparent [-webkit-text-stroke-width:2px]",
            "opacity-[0.16]",
            WORD_STROKES[start],
          )}
        >
          {word}
        </p>
      )}

      {chosen.map(({ Icon, className: position, size, motion, wide }, index) => (
        <Icon
          key={index}
          strokeWidth={2.5}
          className={cn(
            "absolute opacity-25",
            wide && "hidden md:block",
            position,
            size,
            motion,
            ACCENTS[(start + index) % ACCENTS.length],
          )}
        />
      ))}
    </div>
  );
}

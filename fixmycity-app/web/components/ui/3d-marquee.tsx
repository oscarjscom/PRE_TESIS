"use client";

// Basado en "3D Marquee" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: recibe fotos con srcSet y texto alternativo (no solo URLs),
// líneas de cuadrícula pensadas para fondo oscuro, sin modo oscuro propio y sin movimiento
// si la persona pidió reducir el movimiento.

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type MarqueeImage = {
  src: string;
  srcSet?: string;
  alt: string;
  /** Las fotos repetidas se ocultan a lectores de pantalla para no leerlas dos veces. */
  decorative?: boolean;
};

export const ThreeDMarquee = ({
  images,
  className,
  sizes = "26rem",
}: {
  images: MarqueeImage[];
  className?: string;
  sizes?: string;
}) => {
  const reducedMotion = useReducedMotion();
  // Reparte las fotos en 4 columnas del mismo tamaño.
  const chunkSize = Math.ceil(images.length / 4);
  const chunks = Array.from({ length: 4 }, (_, colIndex) => {
    const start = colIndex * chunkSize;
    return images.slice(start, start + chunkSize);
  });

  return (
    <div
      className={cn("mx-auto block h-[600px] overflow-hidden rounded-2xl max-sm:h-96", className)}
    >
      <div className="flex size-full items-center justify-center">
        <div className="size-[1720px] shrink-0 scale-50 sm:scale-75 lg:scale-100">
          <div
            style={{ transform: "rotateX(55deg) rotateY(0deg) rotateZ(-45deg)" }}
            className="relative right-[50%] top-96 grid size-full origin-top-left transform-3d grid-cols-4 gap-8"
          >
            {chunks.map((subarray, colIndex) => (
              <motion.div
                animate={reducedMotion ? undefined : { y: colIndex % 2 === 0 ? 100 : -100 }}
                transition={{
                  duration: colIndex % 2 === 0 ? 10 : 15,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                key={colIndex + "marquee"}
                className="flex flex-col items-start gap-8"
              >
                <GridLineVertical className="-left-4" offset="80px" />
                {subarray.map((image, imageIndex) => (
                  <div className="relative" key={imageIndex + image.src}>
                    <GridLineHorizontal className="-top-4" offset="20px" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <motion.img
                      whileHover={reducedMotion ? undefined : { y: -10 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      src={image.src}
                      srcSet={image.srcSet}
                      sizes={sizes}
                      alt={image.decorative ? "" : image.alt}
                      aria-hidden={image.decorative || undefined}
                      decoding="async"
                      className="aspect-[970/700] rounded-lg border-2 border-ink/80 object-cover ring-1 ring-white/10 hover:shadow-2xl"
                      width={970}
                      height={700}
                    />
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const GridLineHorizontal = ({ className, offset }: { className?: string; offset?: string }) => {
  return (
    <div
      aria-hidden="true"
      style={
        {
          "--background": "#ffffff",
          "--color": "rgba(255, 255, 255, 0.28)",
          "--height": "1px",
          "--width": "5px",
          "--fade-stop": "90%",
          "--offset": offset || "200px",
          maskComposite: "exclude",
        } as React.CSSProperties
      }
      className={cn(
        "absolute left-[calc(var(--offset)/2*-1)] h-[var(--height)] w-[calc(100%+var(--offset))]",
        "bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)]",
        "[background-size:var(--width)_var(--height)]",
        "[mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)]",
        "[mask-composite:exclude]",
        "z-30",
        className,
      )}
    />
  );
};

const GridLineVertical = ({ className, offset }: { className?: string; offset?: string }) => {
  return (
    <div
      aria-hidden="true"
      style={
        {
          "--background": "#ffffff",
          "--color": "rgba(255, 255, 255, 0.28)",
          "--height": "5px",
          "--width": "1px",
          "--fade-stop": "90%",
          "--offset": offset || "150px",
          maskComposite: "exclude",
        } as React.CSSProperties
      }
      className={cn(
        "absolute top-[calc(var(--offset)/2*-1)] h-[calc(100%+var(--offset))] w-[var(--width)]",
        "bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)]",
        "[background-size:var(--width)_var(--height)]",
        "[mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)]",
        "[mask-composite:exclude]",
        "z-30",
        className,
      )}
    />
  );
};

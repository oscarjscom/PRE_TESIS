"use client";

// Sección "Cada reporte cuida un rincón de Ate": antes era un muro de fotos en
// movimiento; ahora es una sola foto grande que va cambiando, con el título encima en
// grande, como la carátula de un afiche. Mismo set de fotos de Ate (lib/fotos-portada.ts),
// composición propia: no copia el logo, los colores ni el diseño de ningún juego.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Backdrop } from "@/components/ui/backdrop";
import { FOTOS, fotoSrc, fotoSrcSet, type FotoId } from "@/lib/fotos-portada";

// Las fotos con más fuerza visual para la carátula (de noche, en movimiento, gran formato).
const PORTADA_IDS: FotoId[] = ["avenida", "bache-avenida", "escalon", "fuga", "basura"];
const ROTAR_MS = 5000;

export function LandingPoster() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % PORTADA_IDS.length), ROTAR_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const foto = FOTOS[PORTADA_IDS[index]];

  return (
    <section
      aria-labelledby="poster-titulo"
      className="landing-dark relative isolate h-[32rem] w-full overflow-hidden bg-ink sm:h-[38rem] md:h-[46rem]"
    >
      {/* Orden de abajo hacia arriba: 1) la foto (-z-20), 2) las marcas de obra que
          giran/flotan (Backdrop, -z-10, encima de la foto), 3) el texto (z-10, siempre
          arriba de todo). Antes la foto no tenía z-index propio y, sin querer, tapaba
          las marcas de obra en vez de dejarlas verse encima. */}
      <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <AnimatePresence>
          <motion.img
            key={foto.id}
            src={fotoSrc(foto)}
            srcSet={fotoSrcSet(foto)}
            sizes="100vw"
            alt={foto.alt}
            initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: "position" in foto ? foto.position : "center" }}
          />
        </AnimatePresence>
        {/* Degradados fijos (no animados) para que el título siempre se lea, sea cual
            sea la foto de turno. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/10 to-transparent" />
      </div>

      <Backdrop word="OBRAS" accent={1} shapes={4} />

      {/* mx-auto + el mismo ancho máximo que las otras dos secciones, para que el
          título empiece exactamente a la misma distancia del borde (antes, en
          pantallas anchas, el texto quedaba pegado a la esquina izquierda real de
          la pantalla en vez de alinearse con el resto). */}
      <div className="relative z-10 mx-auto flex h-full w-[min(100%,90rem)] flex-col justify-end px-5 pb-10 sm:px-8 md:pb-16">
        <p className="landing-eyebrow !text-tech-2">Distrito de Ate · Lima</p>
        <h2
          id="poster-titulo"
          className="mt-3 max-w-4xl font-display text-5xl font-black leading-[0.95] tracking-tight text-balance text-white [text-shadow:4px_4px_0_var(--color-tech-1)] md:text-8xl"
        >
          Cada reporte cuida <span className="text-gradient-tech">un rincón de Ate.</span>
        </h2>
        <p className="mt-5 max-w-2xl text-base text-[#edf1f8]/85 md:text-xl">
          Baches, veredas, alumbrado, basura y fugas de agua: lo que ven los vecinos llega a la
          municipalidad con foto, ubicación y seguimiento.
        </p>
      </div>
    </section>
  );
}

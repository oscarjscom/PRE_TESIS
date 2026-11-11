"use client";

// Fondo tipo "carátula" para la sección de arriba del inicio ("Una ciudad más
// cuidada"): fotos de calles y malecones cuidados de Ate/Lima, rotando detrás del
// texto y el carrusel de categorías, con un degradado fijo para que todo se siga
// leyendo bien encima.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FOTOS, fotoSrc, fotoSrcSet, type FotoId } from "@/lib/fotos-portada";

const IDS: FotoId[] = ["ciudad-plaza", "ciudad-malecon"];
const ROTAR_MS = 6000;

export function HeroBackdrop() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % IDS.length), ROTAR_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const foto = FOTOS[IDS[index]];

  return (
    // -z-20: por debajo de las marcas de obra que giran (Backdrop va justo encima,
    // en -z-10); antes la foto no tenía z-index propio y las tapaba por completo.
    <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
      <AnimatePresence>
        <motion.img
          key={foto.id}
          src={fotoSrc(foto)}
          srcSet={fotoSrcSet(foto)}
          sizes="100vw"
          alt=""
          initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: "position" in foto ? foto.position : "center" }}
        />
      </AnimatePresence>
      {/* Degradados fijos (no animados), más suaves que antes para que la foto se vea
          más: solo lo justo para que el texto de la izquierda se siga leyendo bien. */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink/55" />
    </div>
  );
}

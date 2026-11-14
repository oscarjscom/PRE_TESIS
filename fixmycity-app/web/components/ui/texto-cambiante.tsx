"use client";

// Palabra que cambia dentro de una cajita, con desenfoque al entrar y salir.
// Efecto inspirado en "Layout Text Flip" de Aceternity UI, adaptado a la marca.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export function TextoCambiante({
  palabras,
  duracion = 2600,
  className,
}: {
  palabras: string[];
  duracion?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const quieto = useReducedMotion() ?? false;

  useEffect(() => {
    if (quieto || palabras.length < 2) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % palabras.length), duracion);
    return () => window.clearInterval(id);
  }, [quieto, palabras.length, duracion]);

  return (
    <motion.span
      layout
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className={cn(
        "relative inline-flex overflow-hidden rounded-2xl bg-white/[0.07] px-4 py-1 align-middle ring-1 ring-white/15 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={palabras[i]}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 44, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="inline-block whitespace-nowrap"
        >
          {palabras[i]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

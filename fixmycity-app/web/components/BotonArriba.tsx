"use client";

// Botón flotante para volver al inicio de la página. Aparece cuando ya se bajó más de una
// pantalla y desaparece al volver arriba. En celular va encima de la barra de pestañas.

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function BotonArriba() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cuadro = 0;
    const revisar = () => {
      cuadro = 0;
      setVisible(window.scrollY > window.innerHeight * 0.9);
    };
    const alMover = () => {
      if (!cuadro) cuadro = window.requestAnimationFrame(revisar);
    };
    revisar();
    window.addEventListener("scroll", alMover, { passive: true });
    return () => {
      window.removeEventListener("scroll", alMover);
      if (cuadro) window.cancelAnimationFrame(cuadro);
    };
  }, []);

  const subir = () => {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={subir}
      aria-label="Volver arriba"
      title="Volver arriba"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        "fixed bottom-24 right-4 z-40 grid size-12 place-items-center rounded-xl border-2 border-[#1c1a17] bg-sun text-[#1c1a17] shadow-[4px_4px_0_0_rgba(28,26,23,0.85)] transition-[opacity,transform,box-shadow] duration-300 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_rgba(28,26,23,0.85)] focus-ring md:bottom-6 md:right-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ArrowUp aria-hidden="true" className="size-5" strokeWidth={2.6} />
    </button>
  );
}

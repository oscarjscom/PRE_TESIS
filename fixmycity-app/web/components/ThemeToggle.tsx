"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Tema = "claro" | "oscuro";

const CLAVE = "fmc-tema";

/** Script que corre antes de pintar la página para evitar el parpadeo del tema. */
export const TEMA_INICIAL = `try{var t=localStorage.getItem("${CLAVE}");document.documentElement.dataset.theme=t==="oscuro"?"oscuro":"claro"}catch(e){}`;

export function ThemeToggle() {
  const [tema, setTema] = useState<Tema>("claro");

  useEffect(() => {
    setTema(document.documentElement.dataset.theme === "oscuro" ? "oscuro" : "claro");
  }, []);

  const cambiar = () => {
    const siguiente: Tema = tema === "claro" ? "oscuro" : "claro";
    setTema(siguiente);
    document.documentElement.dataset.theme = siguiente;
    try {
      localStorage.setItem(CLAVE, siguiente);
    } catch {
      // Sin almacenamiento el tema vale solo para esta visita.
    }
  };

  const Icono = tema === "claro" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={cambiar}
      aria-label={tema === "claro" ? "Cambiar a tema oscuro" : "Cambiar a tema claro"}
      className="fixed bottom-4 left-4 z-[1200] inline-flex h-11 items-center gap-2 rounded-md border-2 border-tech-3 bg-[#070b16] px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#edf1f8] shadow-[3px_3px_0_var(--color-tech-1)] hover:bg-[#0f1e3d] focus-ring"
    >
      <Icono aria-hidden="true" className="size-4 text-tech-3" />
      <span>{tema === "claro" ? "Tema oscuro" : "Tema claro"}</span>
    </button>
  );
}

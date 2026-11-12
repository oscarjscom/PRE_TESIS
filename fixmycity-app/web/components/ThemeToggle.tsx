"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Tema = "claro" | "oscuro";

export const CLAVE = "fmc-tema";

/** Script que corre antes de pintar la página para evitar el parpadeo del tema. */
export const TEMA_INICIAL = `try{document.documentElement.dataset.theme=localStorage.getItem("${CLAVE}")==="oscuro"?"oscuro":"claro"}catch(e){}`;

/** Botón de ícono para alternar entre tema claro y oscuro. Va dentro de las barras. */
export function ThemeToggle({ className }: { className?: string }) {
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
      title={tema === "claro" ? "Tema oscuro" : "Tema claro"}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-on-navy-muted transition-colors hover:bg-white/10 hover:text-white focus-ring",
        className,
      )}
    >
      <Icono aria-hidden="true" className="size-[18px]" />
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";

type Tema = "claro" | "oscuro";

export const CLAVE = "fmc-tema";

/** Páginas públicas, sin cuenta, que siempre se ven en tema claro y no tienen botón
 * para cambiarlo: el inicio, los reportes públicos y la guía de cómo reportar. Las fotos
 * de esas vistas no se leen bien en oscuro. */
export const SIEMPRE_CLARO = ["/", "/reportes", "/como-funciona"];

/** Script que corre antes de pintar la página para evitar el parpadeo del tema. */
export const TEMA_INICIAL = `try{var t=localStorage.getItem("${CLAVE}");document.documentElement.dataset.theme=(${JSON.stringify(SIEMPRE_CLARO)}.indexOf(location.pathname)!==-1)?"claro":(t==="oscuro"?"oscuro":"claro")}catch(e){}`;

/** Fuerza el tema claro mientras el componente que lo usa está montado (para las
 * páginas de SIEMPRE_CLARO) y, al desmontarse, restaura el tema que la persona tenía
 * guardado, para no afectar al resto de la aplicación. */
export function useTemaClaroFijo() {
  useEffect(() => {
    document.documentElement.dataset.theme = "claro";
    return () => {
      try {
        const guardado = localStorage.getItem(CLAVE);
        document.documentElement.dataset.theme = guardado === "oscuro" ? "oscuro" : "claro";
      } catch {
        document.documentElement.dataset.theme = "claro";
      }
    };
  }, []);
}

export function ThemeToggle() {
  const pathname = usePathname();
  const [tema, setTema] = useState<Tema>("claro");

  useEffect(() => {
    setTema(document.documentElement.dataset.theme === "oscuro" ? "oscuro" : "claro");
  }, []);

  // En estas páginas el tema queda fijo en claro (cada vista lo fuerza en un efecto
  // propio) y no hay botón: recién aparece al entrar a una vista con cuenta, como
  // Ciudadano o Municipalidad.
  if (pathname && SIEMPRE_CLARO.includes(pathname)) return null;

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
      className="fixed bottom-4 left-4 z-[1200] inline-flex size-11 items-center justify-center gap-2 rounded-full border-2 border-tech-3 bg-[#070b16] font-mono text-[11px] font-bold uppercase tracking-wider text-[#edf1f8] shadow-[3px_3px_0_var(--color-tech-1)] hover:bg-[#0f1e3d] focus-ring sm:h-11 sm:w-auto sm:justify-start sm:rounded-md sm:px-3"
    >
      <Icono aria-hidden="true" className="size-4 shrink-0 text-tech-3" />
      <span className="hidden sm:inline">{tema === "claro" ? "Tema oscuro" : "Tema claro"}</span>
    </button>
  );
}

"use client";

// Efecto de "capas" del inicio (idea tomada de strike.uno): cada sección queda fija al
// llegar a su final y la siguiente sube y la tapa, con esquinas redondeadas y sombra;
// la sección que queda debajo se oscurece mientras la cubren.
//
// Cómo funciona:
// - Cada <Capa> es `position: sticky` con `top = min(0, alto de pantalla - alto de la capa)`:
//   si la sección es más alta que la pantalla, primero se recorre entera y recién al final
//   se queda fija. Cada capa tiene un z-index mayor que la anterior.
// - Un solo listener de scroll (pasivo) con requestAnimationFrame calcula cuánto tapa la
//   capa siguiente y lo guarda en la variable CSS --dim (0 a 0.6) de la capa de abajo.
// - Con "reducir movimiento" activado, las capas vuelven a ser secciones normales (CSS).

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EVENTO_SECCION } from "@/components/secciones-inicio";
import { cn } from "@/lib/utils";

export function Capa({
  id,
  nombre,
  className,
  children,
}: {
  /** Ancla para saltar a la sección (#id). */
  id: string;
  /** Nombre que se muestra en el indicador "Estás viendo". */
  nombre: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div id={id} aria-hidden="true" className="capa-ancla" />
      <div data-capa={id} data-nombre={nombre} className={cn("capa", className)}>
        {children}
      </div>
    </>
  );
}

/** Activa el efecto en las <Capa> que haya dentro de `ref` y devuelve la capa visible. */
export function useCapas(ref: React.RefObject<HTMLElement | null>) {
  const [activa, setActiva] = useState({ id: "", nombre: "" });

  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    const capas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-capa]"));
    if (!capas.length) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cuadro = 0;
    let ultima = "";

    // Orden de apilado y punto donde cada capa se queda fija.
    const medir = () => {
      const alto = window.innerHeight;
      capas.forEach((c, i) => {
        c.style.zIndex = String(i + 1);
        c.style.top = quieto.matches ? "" : `${Math.min(0, alto - c.offsetHeight)}px`;
      });
      calcular();
    };

    const calcular = () => {
      cuadro = 0;
      const alto = window.innerHeight;
      const rects = capas.map((c) => c.getBoundingClientRect());
      const tops = rects.map((r) => r.top);
      capas.forEach((c, i) => {
        const siguiente = rects[i + 1];
        const tapado = siguiente === undefined ? 0 : Math.min(1, Math.max(0, 1 - siguiente.top / alto));
        c.style.setProperty("--dim", quieto.matches ? "0" : (tapado * 0.6).toFixed(3));
        // Si alguna capa de encima tapa toda la parte visible de esta, esta no se ve: deja
        // de dibujarse y pausa sus animaciones (ahorra mucho trabajo al navegador). Se
        // revisan todas las capas de encima, no solo la siguiente, y se deja un margen de
        // 2 px porque las medidas vienen con decimales (888.75 vs 889).
        const desde = Math.max(rects[i].top, 0);
        const hasta = Math.min(rects[i].bottom, alto);
        const cubierta =
          !quieto.matches &&
          hasta > desde &&
          rects.some((r, j) => j > i && r.top <= desde + 2 && r.bottom >= hasta - 2);
        if (cubierta) c.dataset.tapada = "";
        else delete c.dataset.tapada;
      });
      // La capa visible es la última cuyo borde superior ya pasó el 40 % de la pantalla.
      let visible = capas[0];
      tops.forEach((t, i) => {
        if (t <= alto * 0.4) visible = capas[i];
      });
      const id = visible.dataset.capa ?? "";
      if (id !== ultima) {
        ultima = id;
        setActiva({ id, nombre: visible.dataset.nombre ?? "" });
        // Avisa a la barra de arriba para que marque la sección visible.
        window.dispatchEvent(new CustomEvent(EVENTO_SECCION, { detail: { id } }));
      }
    };

    const alMover = () => {
      if (!cuadro) cuadro = window.requestAnimationFrame(calcular);
    };
    const alCambiarTamano = () => window.requestAnimationFrame(medir);

    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alCambiarTamano, { passive: true });
    quieto.addEventListener("change", medir);
    // Las capas cambian de alto cuando cargan imágenes o fuentes: se vuelve a medir.
    const observador = new ResizeObserver(alCambiarTamano);
    capas.forEach((c) => observador.observe(c));

    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alCambiarTamano);
      quieto.removeEventListener("change", medir);
      observador.disconnect();
      window.dispatchEvent(new CustomEvent(EVENTO_SECCION, { detail: { id: "" } }));
      if (cuadro) window.cancelAnimationFrame(cuadro);
    };
  }, [ref]);

  return activa;
}

/** Indicador fijo abajo a la izquierda: muestra la sección visible y permite saltar a otra. */
export function IndicadorSeccion({
  activa,
  secciones,
}: {
  activa: { id: string; nombre: string };
  secciones: { id: string; nombre: string }[];
}) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const ir = (id: string) => {
    setAbierto(false);
    const ancla = document.getElementById(id);
    if (!ancla) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: ancla.offsetTop, behavior: quieto ? "auto" : "smooth" });
  };

  if (!activa.nombre) return null;

  return (
    <div ref={caja} className="fixed bottom-5 left-5 z-40 hidden md:block">
      {abierto && (
        <ul
          role="menu"
          aria-label="Secciones del inicio"
          className="mb-2 w-60 animate-fade rounded-2xl border border-white/10 bg-[#141311]/95 p-1.5 text-on-navy shadow-pop"
        >
          {secciones.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                role="menuitem"
                onClick={() => ir(s.id)}
                aria-current={s.id === activa.id ? "location" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors focus-ring",
                  s.id === activa.id ? "bg-white/12 font-semibold text-white" : "text-on-navy hover:bg-white/8",
                )}
              >
                <span className="w-5 font-mono text-xs text-sun">{String(i + 1).padStart(2, "0")}</span>
                {s.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className="flex items-center gap-3 rounded-full border border-white/15 bg-[#141311]/95 py-2 pl-2 pr-4 text-on-navy shadow-pop transition-colors hover:bg-navy focus-ring"
      >
        <span aria-hidden="true" className="relative grid size-8 place-items-center rounded-full bg-sun">
          <span className="size-2 rounded-full bg-[#1c1a17]" />
          <span className="absolute inset-0 animate-ping rounded-full bg-sun/40 motion-reduce:hidden" />
        </span>
        <span className="text-left leading-tight">
          <small className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-on-navy-muted">
            Estás viendo
          </small>
          <span aria-live="polite" className="text-sm font-bold text-white">
            {activa.nombre}
          </span>
        </span>
      </button>
    </div>
  );
}

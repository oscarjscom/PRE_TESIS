"use client";

// Portada de la app móvil: tres celulares flotando con las pantallas principales
// (mapa para reportar, descripción del problema y seguimiento). Al bajar por la página
// los celulares se separan y suben un poco (efecto de scroll). Las pantallas son
// capturas de la web en tamaño de celular (public/images/app); todavía no hay app
// publicada en las tiendas, por eso dicen "Próximamente".

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BotonInstalarApp } from "@/components/pwa";
import { cn } from "@/lib/utils";

// Colores fijos del marco del celular: se ve igual en tema claro y oscuro.
const C = {
  navy: "#141311",
  texto: "#f3f1ed",
  fondo: "#141311",
};

/* ---------- Celular ---------- */

function Celular({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative h-[34rem] w-[17rem] shrink-0 rounded-[2.6rem] border-[7px] border-[#070b16] bg-[#070b16] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.75)]",
        className,
      )}
    >
      <div aria-hidden="true" className="absolute left-1/2 top-2 z-30 h-5 w-20 -translate-x-1/2 rounded-full bg-[#070b16]" />
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem]"
        style={{ background: C.fondo, color: C.texto }}
      >
        <div
          className="flex items-center justify-between px-5 pb-1 pt-2.5 text-[10px] font-bold text-white"
          style={{ background: C.navy }}
        >
          <span>9:41</span>
          <span className="tracking-widest">●●● 5G</span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Pantalla del celular: captura real de la web en tamaño móvil (diseño actual). */
function Pantalla({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={560}
      height={1120}
      loading="lazy"
      decoding="async"
      className="min-h-0 w-full flex-1 object-cover object-top"
    />
  );
}

/** Flecha dibujada a mano (estilo plumón) que apunta al QR. Solo en computadora. */
function FlechaQr() {
  return (
    <span aria-hidden="true" className="relative hidden h-[86px] w-[120px] shrink-0 md:block">
      <span className="absolute -top-1 left-1 -rotate-6 font-marcador text-lg leading-none text-[#ff8a1f]">
        ¡o escanéalo!
      </span>
      <svg viewBox="0 0 120 70" className="absolute bottom-0 left-0 h-[62px] w-[120px] text-sun" fill="none">
        <path
          className="flecha-qr"
          d="M6 22 C 30 8, 52 52, 84 40 S 104 30, 112 36"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="flecha-qr flecha-qr-punta"
          d="M98 26 L 113 36 L 100 49"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/* ---------- Sección: la app en tres celulares flotando ---------- */

const BENEFICIOS = [
  { titulo: "Foto y ubicación", texto: "Marca el punto en el mapa y adjunta una foto del problema." },
  { titulo: "Seguimiento real", texto: "Mira cada cambio de estado de tu expediente, paso a paso." },
  { titulo: "Avisos en el celular", texto: "Recibe una notificación cuando tu reporte avance o se resuelva." },
];


export function AppCelulares() {
  const ref = useRef<HTMLDivElement>(null);
  const quieto = useReducedMotion() ?? false;

  // Efecto de scroll: mientras la sección cruza la pantalla, los celulares laterales
  // se abren hacia los costados y el central sube un poco.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const abrir = useTransform(scrollYProgress, [0, 0.5], quieto ? [0, 0] : [60, 0]);
  const abrirNeg = useTransform(abrir, (v) => -v);
  const subir = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [40, -40]);
  const girarIzq = useTransform(scrollYProgress, [0, 0.5], quieto ? [-7, -7] : [0, -7]);
  const girarDer = useTransform(scrollYProgress, [0, 0.5], quieto ? [7, 7] : [0, 7]);

  return (
    <section
      ref={ref}
      aria-labelledby="app-titulo"
      className="relative isolate overflow-hidden border-t border-navy-line bg-navy text-on-navy"
    >
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
      <div
        className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[0.9fr_1.1fr]"
      >
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sun">App móvil · vista previa</p>
          <h2 id="app-titulo" className="mt-2 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Lleva el reporte <span className="text-sun">en tu bolsillo.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-on-navy-muted sm:text-lg">
            Reporta desde la calle, en el momento en que ves el problema. La app guarda tu ubicación y
            tu foto, y te avisa cuando tu expediente cambia de estado.
          </p>
          <ul className="mt-7 space-y-4">
            {BENEFICIOS.map((b, i) => (
              <li key={b.titulo} className="flex gap-3.5">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-sun font-display text-xs font-extrabold text-sun-ink">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-on-navy-muted">
                  <strong className="block text-base text-white">{b.titulo}</strong>
                  {b.texto}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-8 font-display text-2xl font-extrabold text-white">Instala nuestra app</p>
          <p className="mt-1 text-sm text-on-navy-muted">
            Desde el navegador, sin tienda: tu misma cuenta y tus mismos reportes.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-5">
            <BotonInstalarApp />
            {/* En computadora: flecha a mano y el QR para abrir la web en el celular e instalarla. */}
            <FlechaQr />
            <figure className="hidden -rotate-2 flex-col items-center gap-1.5 rounded-2xl border-2 border-[#1c1a17] bg-sun p-2.5 text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.85)] md:flex">
              <img
                src="/images/qr-app.svg"
                alt="Código QR para abrir FixMyCity en tu celular e instalar la app"
                width={124}
                height={124}
                loading="lazy"
                className="size-[124px] rounded-lg border-2 border-[#1c1a17]"
              />
              <figcaption className="font-bloque text-[11px] leading-none">Escanéalo</figcaption>
            </figure>
          </div>
        </div>

        <div
          role="img"
          aria-label="Vista previa de la app: mapa con reportes cercanos, pantalla para describir el problema con foto y seguimiento del expediente."
          className="relative mx-auto h-[30rem] w-full max-w-[38rem] sm:h-[32rem]"
        >
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(163_74_28_/_0.45),transparent)]"
          />
          {/* Celular izquierdo */}
          <motion.div style={{ x: abrirNeg, rotate: girarIzq }} className="absolute left-0 top-12 hidden sm:block">
            <div className="animate-[flotar_8s_ease-in-out_infinite_reverse]">
              <div className="origin-top-left scale-[0.72]">
                <Celular>
                  <Pantalla src="/images/app/movil-descripcion.jpg" />
                </Celular>
              </div>
            </div>
          </motion.div>
          {/* Celular derecho */}
          <motion.div style={{ x: abrir, rotate: girarDer }} className="absolute right-0 top-12 hidden sm:block">
            <div className="animate-[flotar_9s_ease-in-out_infinite_reverse]">
              <div className="origin-top-right scale-[0.72]">
                <Celular>
                  <Pantalla src="/images/app/movil-seguimiento.jpg" />
                </Celular>
              </div>
            </div>
          </motion.div>
          {/* Celular central, adelante */}
          <motion.div style={{ y: subir }} className="absolute inset-x-0 top-0 z-10 flex justify-center">
            <div className="animate-[flotar_7s_ease-in-out_infinite]">
              <div className="origin-top scale-[0.85]">
                <Celular>
                  <Pantalla src="/images/app/movil-mapa.jpg" />
                </Celular>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

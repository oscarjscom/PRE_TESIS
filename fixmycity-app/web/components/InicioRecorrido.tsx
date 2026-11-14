"use client";

// Recorrido del inicio con efecto "sticky scroll reveal" (idea tomada de Aceternity UI):
// al bajar por la página, el paso activo se ilumina a la izquierda y la ventana de la
// derecha se queda fija mientras muestra la captura real de esa pantalla de la app.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { cn } from "@/lib/utils";

type Paso = {
  etiqueta: string;
  titulo: string;
  texto: string;
  imagen: string;
  alt: string;
  brillo: string;
  /** Persona que señala hacia la captura: foto recortada (Pexels) o ilustración (Open Peeps, CC0). */
  foto: string;
  ilustracion: string;
};

// Cambia a "ilustracion" para usar los dibujos en lugar de las fotos.
const ESTILO_PERSONA: "foto" | "ilustracion" = "ilustracion";

const PASOS: Paso[] = [
  {
    etiqueta: "Paso 1 · Ubica",
    titulo: "Marca dónde está el problema",
    texto: "Escribe la dirección o usa tu ubicación. El mapa te muestra el punto exacto antes de seguir.",
    imagen: "/images/inicio/paso-1-ubicacion.jpg",
    alt: "Pantalla Reportar un problema, paso Ubicación: dirección escrita y el punto marcado en el mapa.",
    brillo: "#a34a1c",
    foto: "/images/inicio/persona-1.webp",
    ilustracion: "/images/inicio/ilustracion-1.svg",
  },
  {
    etiqueta: "Paso 2 · Describe",
    titulo: "Cuenta qué pasa y agrega una foto",
    texto: "Descríbelo con tus palabras, adjunta una foto y revisa tu reporte antes de enviarlo.",
    imagen: "/images/inicio/paso-2-reporte.jpg",
    alt: "Pantalla Foto y envío: foto del bache y el resumen del reporte con ubicación y descripción.",
    brillo: "#f59e0b",
    foto: "/images/inicio/persona-2.webp",
    ilustracion: "/images/inicio/ilustracion-2.svg",
  },
  {
    etiqueta: "Paso 3 · La municipalidad",
    titulo: "Lo recibe ordenado por urgencia",
    texto:
      "Cada reporte llega a la bandeja municipal con su foto, su ubicación y una urgencia sugerida, para atender primero lo más grave.",
    imagen: "/images/inicio/paso-3-municipalidad.jpg",
    alt: "Bandeja municipal: lista de expedientes con urgencia y estado, y el detalle del reporte con su foto.",
    brillo: "#16a34a",
    foto: "/images/inicio/persona-3.webp",
    ilustracion: "/images/inicio/ilustracion-3.svg",
  },
  {
    etiqueta: "Paso 4 · Sigue",
    titulo: "Sigues tu caso hasta el final",
    texto: "Con tu código de expediente ves cada cambio de estado: recibido, en proceso y resuelto.",
    imagen: "/images/inicio/paso-4-seguimiento.jpg",
    alt: "Detalle del expediente: foto, mapa y seguimiento con los estados Recibido y En proceso.",
    brillo: "#78716c",
    foto: "/images/inicio/persona-4.webp",
    ilustracion: "/images/inicio/ilustracion-4.svg",
  },
];

/** Marco con bordes redondeados y sombra para la captura (sin barra de navegador). */
function Ventana({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/15 bg-[#1a1917] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]",
        className,
      )}
    >
      <div className="relative aspect-[16/10] bg-canvas">{children}</div>
    </div>
  );
}

export function InicioRecorrido() {
  const ref = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);

  // El paso activo es el que tiene su centro más cerca del centro de la pantalla.
  useEffect(() => {
    const calcular = () => {
      const pasos = ref.current?.querySelectorAll<HTMLElement>("[data-paso]");
      if (!pasos?.length) return;
      const centro = window.innerHeight / 2;
      let mejor = 0;
      let distancia = Infinity;
      pasos.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - centro);
        if (d < distancia) {
          distancia = d;
          mejor = i;
        }
      });
      setActivo((prev) => (prev === mejor ? prev : mejor));
    };
    // Se calcula una sola vez por cuadro, aunque lleguen muchos eventos de scroll.
    let cuadro = 0;
    const alMover = () => {
      if (!cuadro)
        cuadro = window.requestAnimationFrame(() => {
          cuadro = 0;
          calcular();
        });
    };
    calcular();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      if (cuadro) window.cancelAnimationFrame(cuadro);
    };
  }, []);

  return (
    <section aria-labelledby="recorrido-titulo" className="relative isolate overflow-clip bg-navy text-on-navy">
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
      <MarcaAgua className="top-10" />
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 md:pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sun">Cómo funciona</p>
        <h2 id="recorrido-titulo" className="mt-2 max-w-2xl text-3xl font-extrabold text-white sm:text-5xl">
          Del aviso del vecino a la solución
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-on-navy-muted sm:text-lg">
          Así se ve un reporte de principio a fin en FixMyCity. Desliza para ver cada pantalla.
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 sm:px-6 md:pb-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
        {/* Pasos (columna que se desplaza) */}
        {/* El relleno inferior deja que la captura siga fija hasta que el último paso quede centrado */}
        <div ref={ref} className="lg:pb-[22vh]">
          <ol className="relative">
            <span aria-hidden="true" className="absolute bottom-10 left-[19px] top-10 hidden w-px bg-navy-line lg:block" />
            {PASOS.map((p, i) => {
              const on = i === activo;
              return (
                <li
                  key={p.titulo}
                  data-paso={i}
                  className="relative flex py-10 lg:min-h-[72vh] lg:items-center lg:py-0"
                >
                  <div className="flex w-full gap-5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 hidden size-10 shrink-0 place-items-center rounded-full border font-display text-sm font-extrabold transition-colors duration-500 lg:mt-[1.4rem] lg:grid",
                      on ? "border-sun bg-sun text-sun-ink" : "border-navy-line bg-navy text-on-navy-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className={cn("w-full max-w-md transition-opacity duration-500", on ? "lg:opacity-100" : "lg:opacity-30")}>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sun">{p.etiqueta}</p>
                    <h3 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{p.titulo}</h3>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-on-navy-muted">{p.texto}</p>

                    {/* Persona señalando hacia la captura, en el espacio libre bajo el texto */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none mt-6 hidden justify-center transition-[opacity,transform] duration-700 ease-out lg:flex",
                        on ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0",
                      )}
                    >
                      <div className="animate-[flotar_8s_ease-in-out_infinite]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ESTILO_PERSONA === "foto" ? p.foto : p.ilustracion}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={cn(
                            "w-auto max-w-full object-contain",
                            ESTILO_PERSONA === "foto"
                              ? "h-64 drop-shadow-[0_0_1px_rgba(255,255,255,0.22)] [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,black_78%,transparent),linear-gradient(to_right,transparent,black_14%)] xl:h-72"
                              : "h-52 [mask-image:linear-gradient(to_bottom,black_82%,transparent)] xl:h-56",
                          )}
                        />
                      </div>
                    </div>

                    {/* En celular y tablet la captura va debajo de cada paso */}
                    <Ventana className="mt-6 lg:hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.imagen}
                        alt={p.alt}
                        width={1920}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover object-top"
                      />
                    </Ventana>
                  </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <Link
            href="/#preguntas"
            className="mt-2 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-sun underline-offset-4 hover:underline focus-ring lg:ml-[60px]"
          >
            Ver la guía completa
          </Link>
        </div>

        {/* Ventana fija con la captura del paso activo (solo pantallas grandes) */}
        <div className="hidden lg:block">
          <div className="sticky top-24 flex h-[calc(100vh-6rem)] items-center">
            <div
              aria-hidden="true"
              style={{ background: `radial-gradient(closest-side, ${PASOS[activo].brillo}55, transparent)` }}
              className="absolute left-1/2 top-1/2 size-[40rem] -translate-x-1/2 -translate-y-1/2"
            />
            <div className="relative w-full">
              <div className="animate-[flotar_9s_ease-in-out_infinite]">
                <Ventana>
                  {PASOS.map((p, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={p.imagen}
                      src={p.imagen}
                      alt={i === activo ? p.alt : ""}
                      aria-hidden={i === activo ? undefined : true}
                      width={1920}
                      height={1200}
                      decoding="async"
                      className={cn(
                        "absolute inset-0 size-full object-cover object-top transition-[opacity,transform] duration-500 ease-out",
                        i === activo ? "scale-100 opacity-100" : "scale-[1.03] opacity-0",
                      )}
                    />
                  ))}
                </Ventana>
              </div>
              <div className="mt-6 flex justify-center gap-1.5" aria-hidden="true">
                {PASOS.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 rounded-full bg-white transition-all duration-500",
                      i === activo ? "w-6 opacity-100" : "w-1.5 opacity-40",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

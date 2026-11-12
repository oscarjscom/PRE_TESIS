"use client";

// Página pública con los pasos para reportar: capturas reales de la vista Ciudadano,
// cada una con un recuadro rojo señalando la parte de la pantalla de la que habla ese
// paso. Antes vivían dentro de la portada ("Atención vecinal"); ahora tienen su propia
// vista enlazada desde la navegación, para no saturar el inicio de cuadros y botones.

import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { useTemaClaroFijo } from "@/components/ThemeToggle";
import { Backdrop } from "@/components/ui/backdrop";

const PASOS = [
  {
    numero: "01",
    titulo: "Indica dónde está el problema",
    texto: "Escribe la dirección o comparte tu ubicación: el mapa marca el punto exacto dentro de Ate.",
    imagen: "/images/guia/paso-1-ubicacion.png",
  },
  {
    numero: "02",
    titulo: "Describe qué está pasando",
    texto: "Cuenta qué ocurre, con tus palabras. Si puedes, más abajo puedes adjuntar una foto (no es obligatoria).",
    imagen: "/images/guia/paso-2-descripcion.png",
  },
  {
    numero: "03",
    titulo: "Recibe tu expediente",
    texto: "Al enviar el reporte, te damos un código de expediente. Guárdalo para consultar su estado más adelante.",
    imagen: "/images/guia/paso-3-expediente.png",
  },
];

export function ComoFuncionaView() {
  // Vista pública, siempre en tema claro: no tiene botón para cambiarlo.
  useTemaClaroFijo();

  const reducedMotion = useReducedMotion();

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="PASOS" accent={2} shapes={6} />
      <AppNav
        actions={[
          { name: "Volver al inicio", icon: ArrowLeft, href: "/" },
          { name: "Reportar", icon: ArrowRight, href: "/ciudadano", variant: "solid" },
        ]}
      />

      <main className="page-content mx-auto w-full max-w-3xl px-4 py-10 sm:px-8 md:py-16">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">Guía rápida</p>
        <h1 className="mt-2 font-display text-4xl font-black leading-tight md:text-5xl">
          Cómo reportar en Ate
        </h1>
        <p className="mt-4 max-w-2xl text-base text-ink/75 md:text-lg">
          Tres pasos, sin perder el hilo: así se ve la aplicación mientras la usas.
        </p>

        <ol className="mt-10 grid gap-10">
          {PASOS.map((paso, index) => (
            <motion.li
              key={paso.numero}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: reducedMotion ? 0 : index * 0.12, ease: "easeOut" }}
              className="grid gap-4 border-b border-ink/10 pb-10 last:border-b-0 sm:grid-cols-[auto_1fr] sm:items-start"
            >
              <span className="font-display text-4xl font-black leading-none text-signal">
                {paso.numero}
              </span>
              <div>
                <h2 className="text-lg font-bold md:text-xl">{paso.titulo}</h2>
                <p className="mt-1 text-base text-ink/75">{paso.texto}</p>

                {/* Captura real de la vista Ciudadano con un recuadro rojo señalando la
                    parte de la pantalla de la que habla este paso. */}
                <div className="relative mt-4 max-w-xl">
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 rounded-lg border-[3px] border-destructive"
                    animate={
                      reducedMotion
                        ? undefined
                        : { boxShadow: ["0 0 0 0 rgba(192,51,42,0.35)", "0 0 0 6px rgba(192,51,42,0)"] }
                    }
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                  <span className="absolute -left-3 -top-3 z-10 grid size-7 place-items-center rounded-full border-2 border-paper bg-destructive font-mono text-xs font-extrabold text-white">
                    {index + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={paso.imagen}
                    alt={`Captura de la aplicación: ${paso.titulo.toLowerCase()}`}
                    className="w-full rounded-lg border border-ink/15 shadow-document"
                  />
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </main>
      <AppFooter />
    </div>
  );
}

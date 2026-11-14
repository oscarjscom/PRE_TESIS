"use client";

// Portada del inicio tal como estaba antes del estilo "pegatina". Se guarda para poder
// volver a ella cambiando PORTADA_NUEVA a false en components/views/LandingView.tsx.

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CarruselFotos } from "@/components/CarruselFotos";
import { Button } from "@/components/ui/button";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { TextoCambiante } from "@/components/ui/texto-cambiante";

export function PortadaAnterior() {
  return (
    <>
        {/* Portada: sube detrás de la barra flotante para que no quede una franja clara */}
        <section className="relative isolate -mt-16 overflow-hidden bg-navy pt-16 text-on-navy">
          <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
          <MarcaAgua className="top-[24%]" />
          <div
            aria-hidden="true"
            className="absolute -right-40 -top-40 -z-10 size-[36rem] rounded-full bg-brand-solid/25 blur-3xl"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="animate-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-navy-line bg-white/5 px-3 py-1.5 text-xs font-semibold text-on-navy">
                <span aria-hidden="true" className="size-2 rounded-full bg-sun" />
                Distrito de Ate · Lima
              </p>
              <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-[3.5rem]">
                <span className="sr-only">Una ciudad más cuidada empieza con un aviso.</span>
                <span aria-hidden="true">
                  Una ciudad más cuidada empieza{" "}
                  <span className="mt-2 inline-flex flex-wrap items-center gap-x-3 gap-y-2">
                    con
                    <TextoCambiante
                      palabras={["un aviso", "tu reporte", "una foto", "un clic"]}
                      className="text-sun"
                    />
                  </span>
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-on-navy-muted">
                ¿Un bache, una vereda rota, un poste apagado o basura acumulada? Repórtalo a la
                Municipalidad de Ate y sigue el avance de tu caso.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg">
                  <Link href="/ciudadano">
                    Reportar un problema
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-navy-line bg-white/5 text-white hover:border-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/#mapa">Ver mapa de reportes</Link>
                </Button>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-navy-muted">
                {["Gratis para el vecino", "Menos de un minuto", "Seguimiento público"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <ShieldCheck aria-hidden="true" className="size-4 text-sun" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Carrusel infinito de fotos (no se detiene, ni con el mouse encima) */}
            <CarruselFotos className="h-[24rem] animate-rise [animation-delay:120ms] sm:h-[30rem] lg:h-[34rem]" />
          </div>
        </section>
    </>
  );
}

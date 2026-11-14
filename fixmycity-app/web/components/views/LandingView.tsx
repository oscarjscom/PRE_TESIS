"use client";

import Link from "next/link";
import { useRef } from "react";
import { AppCelulares } from "@/components/AppCelulares";
import { Capa, IndicadorSeccion, useCapas } from "@/components/capas";
import { InicioRecorrido } from "@/components/InicioRecorrido";
import { MapaReportes } from "@/components/MapaReportes";
import { PreguntasFrecuentes } from "@/components/PreguntasFrecuentes";
import { QueReportar } from "@/components/QueReportar";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { SECCIONES_INICIO } from "@/components/secciones-inicio";
import { PortadaAnterior } from "@/components/PortadaAnterior";
import { CintaFixMyCity, PortadaPegatina } from "@/components/PortadaPegatina";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

// Interruptor de la portada: true = estilo "pegatina"; false = la portada anterior.
const PORTADA_NUEVA = true;

export function LandingView() {
  const capas = useRef<HTMLDivElement>(null);
  const activa = useCapas(capas);

  return (
    <SiteShell>
      <div ref={capas}>
      {/* Portada: PORTADA_NUEVA = false vuelve a la versión anterior */}
      <Capa id="inicio" nombre="Tu barrio" className="capa-primera">
        {PORTADA_NUEVA ? <PortadaPegatina /> : <PortadaAnterior />}
      </Capa>

      {/* Recorrido: la cinta amarilla va pegada a su borde superior y "barre" la portada */}
      <Capa id="como-funciona" nombre="Cómo funciona" className="bg-navy">
        <div className="bg-navy pb-2 pt-9">
          <CintaFixMyCity />
        </div>
        <InicioRecorrido />
      </Capa>

      {/* Mapa de reportes: lo que antes era la página /reportes */}
      <Capa id="mapa" nombre="Mapa de reportes" className="bg-navy">
        <div className="zona-oscura relative isolate bg-navy">
          <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
          <MarcaAgua className="top-16" />
          <MapaReportes />
        </div>
      </Capa>

      {/* Descarga nuestra app: tres celulares flotando */}
      <Capa id="app" nombre="App del vecino" className="bg-navy">
        <AppCelulares />
      </Capa>

      {/* Qué se puede reportar */}
      <Capa id="categorias" nombre="Qué puedes reportar" className="bg-[#1d1c1a]">
        <QueReportar />
      </Capa>

      {/* Qué significa cada estado y preguntas frecuentes */}
      <Capa id="preguntas" nombre="Preguntas frecuentes" className="bg-navy">
        <PreguntasFrecuentes />
      </Capa>

      {/* Cierre */}
      <Capa id="reportar" nombre="Reporta ahora" className="bg-navy">
      <section className="relative isolate mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#1d1c1a] px-6 py-10 text-on-navy sm:px-10 sm:py-12">
            <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                  ¿Viste algo que necesita arreglo?
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-on-navy-muted">
                  Tu reporte ayuda a que Ate sepa dónde actuar primero.
                </p>
              </div>
              <Button asChild variant="accent" size="lg">
                <Link href="/ciudadano">
                  Reportar ahora
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
      </Capa>
      </div>

      <IndicadorSeccion activa={activa} secciones={[...SECCIONES_INICIO]} />
    </SiteShell>
  );
}

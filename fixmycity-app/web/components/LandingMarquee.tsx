"use client";

// Sección "Cada reporte cuida un rincón de Ate": muro de fotos en perspectiva que se
// desplaza solo (reemplaza al efecto parallax anterior). Las fotos y sus créditos están
// en lib/fotos-portada.ts. Las fotos repetidas se marcan como decorativas.

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Backdrop } from "@/components/ui/backdrop";
import { ThreeDMarquee, type MarqueeImage } from "@/components/ui/3d-marquee";
import { FOTOS, fotoSrc, fotoSrcSet, type FotoId } from "@/lib/fotos-portada";

// El muro necesita unas 8 fotos por columna para llenar la diagonal; con 11 fotos distintas se
// repiten en un orden (de 3 en 3) que evita que una foto aparezca dos veces en la misma columna
// o una junto a otra. El navegador descarga cada archivo una sola vez.
const IDS: FotoId[] = [
  "bache", "vereda", "escalon", "alumbrado", "basura", "fuga",
  "otro", "cuadrilla", "acera", "bache-avenida", "avenida",
];
const ORDEN: FotoId[] = Array.from({ length: 32 }, (_, k) => IDS[(k * 3) % IDS.length]);

const vistas = new Set<FotoId>();
const IMAGENES: MarqueeImage[] = ORDEN.map((id) => {
  const foto = FOTOS[id];
  const decorative = vistas.has(id);
  vistas.add(id);
  return { src: fotoSrc(foto), srcSet: fotoSrcSet(foto), alt: foto.alt, decorative };
});

const CREDITOS = Object.values(FOTOS);

export function LandingMarquee() {
  return (
    <section
      aria-labelledby="marquee-titulo"
      className="landing-dark relative isolate overflow-hidden bg-ink"
    >
      <Backdrop word="OBRAS" accent={1} shapes={4} />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-8 pt-16 sm:px-8 md:pt-24">
        <p className="landing-eyebrow !text-tech-2">Distrito de Ate · Lima</p>
        <h2
          id="marquee-titulo"
          className="mt-4 max-w-3xl font-display text-4xl font-black leading-[1.02] tracking-tight text-balance text-white [text-shadow:3px_3px_0_var(--color-tech-1)] md:text-7xl"
        >
          Cada reporte cuida <span className="text-gradient-tech">un rincón de Ate.</span>
        </h2>
        <p className="mt-6 max-w-2xl text-base text-[#edf1f8]/85 md:mt-8 md:text-xl">
          Baches, veredas, alumbrado, basura y fugas de agua: lo que ven los vecinos llega a la
          municipalidad con foto, ubicación y seguimiento.
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-3 sm:px-8">
        <div className="rounded-3xl border-4 border-tech-1 bg-[#0b1530]/80 p-2 shadow-[8px_8px_0_var(--color-tech-3),16px_16px_0_var(--color-tech-2)]">
          <ThreeDMarquee images={IMAGENES} />
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-6 px-5 pb-16 pt-14 sm:px-8 md:pb-24">
        <Link href="/ciudadano" className="landing-primary-action">
          Reporta el tuyo <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <details className="max-w-xl text-xs text-[#edf1f8]/80">
          <summary className="cursor-pointer font-mono uppercase tracking-wider focus-ring">
            Créditos de las fotografías (otras ciudades)
          </summary>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {CREDITOS.map((foto) => (
              <li key={foto.id}>
                <a
                  href={foto.source}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline-offset-2 hover:underline focus-ring"
                >
                  {foto.credit} <ArrowUpRight aria-hidden="true" size={11} />
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}

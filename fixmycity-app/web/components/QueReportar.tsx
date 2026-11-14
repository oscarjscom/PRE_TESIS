// Sección "Qué puedes reportar" con estilo de muro (como el portafolio de strike.uno):
// cada categoría es una foto instantánea pegada con cinta sobre un muro de ladrillos, con
// su foto dentro de un marco de color. Todo es estático (sin animaciones), para que el
// scroll siga fluido.

import Link from "next/link";
import { Camera } from "lucide-react";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { Reveal } from "@/components/ui/motion";
import { CATEGORIAS } from "@/lib/categorias";
import type { ReportCategory } from "@/lib/reports";
import { cn } from "@/lib/utils";

const TARJETAS: Array<{
  categoria: ReportCategory;
  foto: string;
  marco: string;
  giro: string;
  meta: string;
}> = [
  { categoria: "Bache", foto: "bache", marco: "#c6f432", giro: "-rotate-2", meta: "Pistas y avenidas" },
  { categoria: "Vereda", foto: "vereda", marco: "#4ade80", giro: "rotate-1", meta: "Zonas peatonales" },
  { categoria: "Escalón", foto: "escalon", marco: "#ffc21a", giro: "-rotate-1", meta: "Escaleras y gradas" },
  { categoria: "Alumbrado", foto: "alumbrado", marco: "#38d3f5", giro: "rotate-2", meta: "Postes y luminarias" },
  { categoria: "Basura", foto: "basura", marco: "#ff7a59", giro: "-rotate-1", meta: "Desmonte y residuos" },
  { categoria: "Fuga de agua", foto: "fuga", marco: "#ff4fa3", giro: "rotate-1", meta: "Red de agua y desagüe" },
];

function Cinta({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute z-10 h-6 w-20 bg-[#f3f1ed]/75 shadow-sm", className)}
    />
  );
}

export function QueReportar() {
  return (
    <section
      aria-labelledby="que-reportar"
      className="muro-ladrillo relative isolate overflow-hidden text-on-navy"
    >
      <MarcaAgua className="top-1/3" />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2
            id="que-reportar"
            className="font-bloque text-4xl leading-none text-[#f3f1ed] [text-shadow:4px_4px_0_rgb(0_0_0_/_0.5)] sm:text-6xl"
          >
            Qué puedes
            <br />
            reportar
          </h2>
          <p className="max-w-md rounded-xl border border-white/10 bg-[#141311]/90 px-5 py-4 text-sm leading-relaxed text-on-navy-muted sm:text-[15px]">
            No necesitas elegir la categoría: la app la sugiere a partir de lo que describes.{" "}
            <strong className="text-white">Tú cuentas el problema. Nosotros lo ordenamos.</strong>
          </p>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {TARJETAS.map(({ categoria, foto, marco, giro, meta }, i) => {
            const { plural, ejemplo } = CATEGORIAS[categoria];
            return (
              <li key={categoria}>
                <Reveal delay={(i % 3) * 0.06}>
                  <article className={cn("relative mx-auto max-w-sm", giro)}>
                    <Cinta className="-left-3 -top-2 -rotate-[30deg]" />
                    <Cinta className="-right-3 -top-2 rotate-[30deg]" />
                    <div className="rounded-sm bg-[#f3f1ed] p-3 pb-5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)]">
                      <div className="rounded-md p-2" style={{ background: marco }}>
                        <div className="relative aspect-[4/3] overflow-hidden rounded bg-[#1c1a17]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/images/parallax/${foto}-420.webp`}
                            alt=""
                            width={420}
                            height={315}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                          />
                          <div className="absolute inset-x-3 bottom-3">
                            <p className="text-[11px] font-semibold" style={{ color: marco }}>
                              Categoría · Ate
                            </p>
                            <p className="font-display text-2xl font-extrabold leading-tight text-white sm:text-[1.7rem]">
                              {plural}
                            </p>
                          </div>
                        </div>
                      </div>
                      <h3 className="mt-4 px-1 font-bloque text-sm uppercase leading-snug text-[#1c1a17]">
                        {ejemplo.replace(/\.$/, "")}
                      </h3>
                      <p className="mt-1.5 px-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c2410c]">
                        {meta} · Con foto
                      </p>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <Link
          href="/ciudadano"
          className="mt-14 inline-flex items-center gap-2.5 rounded-xl border-2 border-[#1c1a17] bg-[#38d3f5] px-5 py-3 font-bloque text-sm uppercase text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.9)] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.9)] focus-ring"
        >
          <Camera aria-hidden="true" className="size-4" /> Reportar un problema
        </Link>
      </div>
    </section>
  );
}

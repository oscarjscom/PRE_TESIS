"use client";

// Portada del inicio con estilo "pegatina": el título va en una etiqueta roja con la
// palabra que cambia escrita a plumón, las fotos van en un marco de foto instantánea con
// cinta adhesiva y pegatinas, las cifras tienen aspecto de marcador digital y una cinta
// con palabras de FixMyCity cruza la parte de abajo. La versión anterior está en
// components/PortadaAnterior.tsx (interruptor PORTADA_NUEVA en LandingView.tsx).

import Link from "next/link";
import { Camera, MapPinned } from "lucide-react";
import { CarruselFotos } from "@/components/CarruselFotos";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { TextoCambiante } from "@/components/ui/texto-cambiante";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const ROJO = "#e2462b";

const CINTA = [
  "Reporta en un minuto",
  "Baches",
  "Veredas",
  "Alumbrado",
  "Limpieza",
  "Fugas de agua",
  "Lo urgente va primero",
  "Seguimiento público",
  "Municipalidad de Ate",
];

function Pegatina({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "absolute z-20 rounded-lg border-2 border-[#1c1a17] px-2.5 py-1 font-bloque text-xs leading-none shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] sm:text-sm",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Cifra({
  valor,
  antes,
  despues,
  etiqueta,
  color,
}: {
  valor: string;
  antes?: string;
  despues?: string;
  etiqueta: string;
  color: string;
}) {
  return (
    <div className="px-4 py-5 sm:px-6">
      <p className="flex items-end gap-1 leading-none" style={{ color }}>
        {antes && <span className="pb-1 font-bloque text-lg">{antes}</span>}
        <span className="relative font-digital text-4xl sm:text-5xl">
          {/* Dígitos "apagados" de fondo, como en un marcador real */}
          <span aria-hidden="true" className="absolute inset-0 text-white/[0.06]">
            {"8".repeat(valor.length)}
          </span>
          <span className="relative" style={{ textShadow: `0 0 18px ${color}99` }}>
            {valor}
          </span>
        </span>
        {despues && <span className="pb-1 font-bloque text-lg">{despues}</span>}
      </p>
      <p className="mt-3 font-mono text-[11px] uppercase leading-snug tracking-wider text-on-navy-muted">
        {etiqueta}
      </p>
    </div>
  );
}

export function PortadaPegatina() {
  const { reports } = useReports();
  const total = String(reports.length);

  const boton =
    "inline-flex items-center gap-2.5 rounded-xl border-2 border-[#1c1a17] px-5 py-3 font-mono text-sm font-bold uppercase tracking-wider text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.9)] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.9)] focus-ring";

  return (
    <section className="relative isolate -mt-16 overflow-hidden bg-navy pt-16 text-on-navy">
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
      <MarcaAgua className="top-[20%]" />
      {/* Brillos de color desenfocados */}
      <div aria-hidden="true" className="absolute -right-56 top-0 -z-10 size-[36rem] bg-[radial-gradient(closest-side,rgb(255_194_26_/_0.2),transparent)]" />
      <div aria-hidden="true" className="absolute -left-48 top-1/3 -z-10 size-[32rem] bg-[radial-gradient(closest-side,rgb(226_70_43_/_0.18),transparent)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-10 pt-12 sm:px-6 md:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* Texto */}
        <div className="animate-rise">
          <p className="inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-[#1c1a17] bg-[#f3f1ed] px-3 py-1 font-bloque text-xs text-[#1c1a17] shadow-[3px_3px_0_0_rgba(0,0,0,0.5)]">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ background: ROJO }} />
            Distrito de Ate · Lima
          </p>

          {/* Título como pegatina: franja roja y la palabra que cambia escrita a plumón */}
          <h1 className="mt-6 w-fit max-w-full">
            <span className="sr-only">Una ciudad más cuidada empieza con un aviso.</span>
            <span
              aria-hidden="true"
              className="block -rotate-2 rounded-2xl border-2 border-[#1c1a17] p-2.5 pb-3 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.85),6px_6px_0_0_rgba(0,0,0,0.35)]"
              style={{ background: ROJO }}
            >
              <span className="block px-3 pt-2 text-center font-bloque text-2xl leading-none text-white sm:text-[2rem]">
                Una ciudad más cuidada
              </span>
              <span className="mt-1.5 block text-center text-sm font-semibold text-white/90 sm:text-base">
                empieza con
              </span>
              <span className="mt-3 flex min-h-[5.5rem] items-center justify-center rounded-xl bg-[#f3f1ed] px-6 py-3 sm:min-h-[6.5rem]">
                <TextoCambiante
                  palabras={["un aviso", "tu reporte", "una foto", "un clic"]}
                  className="rounded-none bg-transparent px-0 py-0 font-marcador text-5xl text-[#1c1a17] shadow-none ring-0 backdrop-blur-none sm:text-6xl"
                />
              </span>
            </span>
          </h1>

          <p className="mt-9 font-bloque text-xl leading-tight text-white sm:text-2xl">
            Tu barrio reporta <span className="text-sun">&amp;</span> Ate lo resuelve
          </p>
          <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "#ff7a59" }}>
            Baches · Veredas · Alumbrado · Limpieza · Fugas de agua
          </p>
          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-on-navy-muted sm:text-lg">
            ¿Un bache, una vereda rota, un poste apagado o basura acumulada? Repórtalo a la
            Municipalidad de Ate y sigue el avance de tu caso.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/ciudadano" className={cn(boton, "bg-sun")}>
              <Camera aria-hidden="true" className="size-4" /> Reportar un problema
            </Link>
            <Link href="/#mapa" className={cn(boton, "bg-[#4ade80]")}>
              <MapPinned aria-hidden="true" className="size-4" /> Ver mapa de reportes
            </Link>
          </div>
        </div>

        {/* Fotos dentro de un marco de foto instantánea, inclinado y con pegatinas */}
        <div className="relative mx-auto w-full max-w-[28rem] animate-rise [animation-delay:120ms] lg:max-w-none">
          <div className="relative rotate-[3deg]">
            <span
              aria-hidden="true"
              className="absolute -top-4 left-1/2 z-20 h-8 w-36 -translate-x-1/2 -rotate-3 bg-[#f3f1ed]/70 shadow-sm"
            />
            <div className="rounded-md bg-[#f3f1ed] p-3 pb-16 shadow-[0_34px_70px_-24px_rgba(0,0,0,0.9)]">
              <div className="overflow-hidden rounded-sm bg-[#1c1a17]">
                <CarruselFotos className="h-[22rem] rounded-none [mask-image:none] sm:h-[26rem] lg:h-[30rem]" />
              </div>
              <p aria-hidden="true" className="absolute bottom-4 right-6 font-marcador text-2xl text-[#1c1a17] sm:text-3xl">
                Así está Ate hoy
              </p>
            </div>
          </div>

          <Pegatina className="-left-3 top-10 -rotate-[8deg] bg-sun text-[#1c1a17] sm:-left-6">Baches</Pegatina>
          <Pegatina className="-right-2 top-24 rotate-[7deg] bg-[#38d3f5] text-[#1c1a17] sm:-right-5">Veredas</Pegatina>
          <Pegatina className="-left-2 bottom-28 -rotate-[5deg] text-white sm:-left-7" style={{ background: ROJO }}>
            ¡Repórtalo!
          </Pegatina>
          <Pegatina className="-right-1 bottom-40 rotate-[10deg] bg-[#4ade80] text-[#1c1a17] sm:-right-4">Alumbrado</Pegatina>
        </div>
      </div>

      {/* Cifras con aspecto de marcador digital */}
      <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="grid grid-cols-2 divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-black/45 lg:grid-cols-4 lg:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-white/10 lg:[&>*:nth-child(-n+2)]:border-b-0 [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-white/10 lg:[&>*:nth-child(odd)]:border-r-0">
          <Cifra antes="S/" valor="0" etiqueta="Costo para el vecino" color="#ff5a45" />
          <Cifra valor="60" despues="s" etiqueta="O menos para enviar un reporte" color="#ffb020" />
          <Cifra valor="100" despues="%" etiqueta="De reportes con seguimiento público" color="#3ee07b" />
          <Cifra valor={total} despues="+" etiqueta="Reportes registrados en Ate" color="#38d3f5" />
        </div>
      </div>

    </section>
  );
}

/** Cinta amarilla con palabras de FixMyCity, en movimiento continuo. En el inicio va pegada
 *  al borde superior de la sección que sigue a la portada, así "barre" la pantalla. */
export function CintaFixMyCity({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative -mx-[5%] -rotate-2 border-y-2 border-[#1c1a17] bg-sun py-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)]",
        className,
      )}
    >
      <div className="flex w-max animate-[cinta-infinita_38s_linear_infinite] whitespace-nowrap">
        {[...CINTA, ...CINTA].map((t, i) => (
          <span key={i} className="flex items-center font-bloque text-lg text-[#1c1a17] sm:text-xl">
            <span className="px-6">{t}</span>
            <span className="text-sm">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

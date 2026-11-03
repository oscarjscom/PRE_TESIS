"use client";

// Efecto de scroll adaptado del componente "Hero Parallax" de Aceternity UI
// (https://ui.aceternity.com/components/hero-parallax). Contenido, colores y
// comportamiento con "reducir movimiento" propios de FixMyCity.
// Datos y créditos de las fotografías: lib/fotos-portada.ts

import Link from "next/link";
import { useRef } from "react";
import {
  ArrowUpRight,
  ChevronsUp,
  CircleHelp,
  Construction,
  Droplets,
  Footprints,
  HardHat,
  Lightbulb,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Backdrop } from "@/components/ui/backdrop";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { FOTOS, fotoSrc, fotoSrcSet, type FotoId } from "@/lib/fotos-portada";

type PhotoTile = {
  kind: "photo";
  id: FotoId;
  title: string;
  hint: string;
  icon: LucideIcon;
};
type CtaTile = {
  kind: "cta";
  id: string;
  title: string;
  hint: string;
  href: string;
};
export type ParallaxTile = PhotoTile | CtaTile;

export const PARALLAX_TILES: ParallaxTile[] = [
  {
    kind: "photo",
    id: "bache",
    title: "Bache",
    hint: "Huecos y hundimientos en la pista",
    icon: Construction,
  },
  {
    kind: "photo",
    id: "vereda",
    title: "Vereda",
    hint: "Veredas rotas o levantadas",
    icon: Footprints,
  },
  {
    kind: "photo",
    id: "escalon",
    title: "Escalón",
    hint: "Escaleras y gradas en mal estado",
    icon: ChevronsUp,
  },
  {
    kind: "photo",
    id: "alumbrado",
    title: "Alumbrado",
    hint: "Postes y luminarias sin luz",
    icon: Lightbulb,
  },
  {
    kind: "photo",
    id: "basura",
    title: "Basura",
    hint: "Desmonte y residuos acumulados",
    icon: Trash2,
  },
  {
    kind: "photo",
    id: "fuga",
    title: "Fuga de agua",
    hint: "Tuberías rotas y agua en la calle",
    icon: Droplets,
  },
  {
    kind: "photo",
    id: "otro",
    title: "Otro",
    hint: "Cualquier problema urbano",
    icon: CircleHelp,
  },
  {
    kind: "photo",
    id: "cuadrilla",
    title: "Atención en campo",
    hint: "Las cuadrillas reparan lo que se reporta",
    icon: HardHat,
  },
  {
    kind: "photo",
    id: "acera",
    title: "Aceras quebradas",
    hint: "El daño crece si nadie avisa",
    icon: Footprints,
  },
  {
    kind: "photo",
    id: "bache-avenida",
    title: "Baches en avenidas",
    hint: "Un riesgo para quien maneja y camina",
    icon: Construction,
  },
  {
    kind: "photo",
    id: "avenida",
    title: "Calles con luz",
    hint: "Un buen alumbrado también cuida",
    icon: Lightbulb,
  },
  {
    kind: "cta",
    id: "reportar",
    title: "Reporta el tuyo",
    hint: "Toma una foto, marca el lugar y sigue el avance.",
    href: "/ciudadano",
  },
];

// El navegador elige la versión que corresponde a su pantalla: un celular descarga
// la de 960 px y una pantalla grande o con zoom puede pedir 1920 px o 3840 px.
const SIZES = "(min-width: 1024px) 26rem, (min-width: 640px) 24rem, 18rem";

function Header() {
  return (
    <div className="relative isolate mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-32">
      <Backdrop word="OBRAS" accent={1} shapes={4} className="!-inset-x-[50vw]" />
      <p className="landing-eyebrow !text-tech-2">Distrito de Ate · Lima</p>
      <h2 className="mt-4 max-w-3xl font-display text-4xl leading-[1.02] tracking-tight text-paper text-balance md:text-7xl">
        Cada reporte cuida un rincón de Ate.
      </h2>
      <p className="mt-6 max-w-2xl text-base text-paper/80 md:mt-8 md:text-xl">
        Baches, veredas, alumbrado, basura y fugas de agua: lo que ven los vecinos llega a la
        municipalidad con foto, ubicación y seguimiento.
      </p>
    </div>
  );
}

function TileCard({ tile, fill = false }: { tile: ParallaxTile; fill?: boolean }) {
  const size = fill ? "aspect-[4/3] w-full" : "h-52 w-72 sm:h-64 sm:w-96 md:h-80 md:w-[26rem]";
  const base = `relative shrink-0 overflow-hidden rounded-lg ${size}`;

  if (tile.kind === "photo") {
    const foto = FOTOS[tile.id];
    const Icon = tile.icon;
    return (
      <div className={`${base} bg-steel`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fotoSrc(foto)}
          srcSet={fotoSrcSet(foto)}
          sizes={fill ? "(min-width: 1024px) 24rem, 100vw" : SIZES}
          alt={foto.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            objectPosition: "position" in foto ? foto.position : undefined,
          }}
        />
        <div className="absolute left-4 top-4 grid size-9 place-items-center rounded-md bg-ink/80 text-tech-2 backdrop-blur-sm md:size-10">
          <Icon aria-hidden="true" className="size-5 md:size-6" strokeWidth={1.7} />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/70 to-transparent p-4 pt-16 md:p-5 md:pt-20">
          <p className="font-display text-2xl leading-none text-paper md:text-4xl">{tile.title}</p>
          <p className="mt-1.5 text-xs text-paper/85 md:text-sm">{tile.hint}</p>
          <a
            href={foto.source}
            target="_blank"
            rel="noreferrer"
            className="mt-2 block text-[10px] text-paper/70 underline-offset-2 hover:underline focus-ring"
          >
            Foto: {foto.credit}
          </a>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={tile.href}
      className={`${base} group flex flex-col justify-between border-4 border-tech-3 bg-ink p-5 text-paper focus-ring md:p-7`}
    >
      <ArrowUpRight
        aria-hidden="true"
        className="size-8 text-tech-3 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none md:size-10"
      />
      <div>
        <p className="font-display text-3xl leading-none text-tech-3 md:text-5xl">
          {tile.title}
        </p>
        <p className="mt-2 text-sm text-paper/85 md:mt-3 md:text-base">{tile.hint}</p>
      </div>
    </Link>
  );
}

function TileRow({
  tiles,
  translate,
  reverse = false,
  last = false,
}: {
  tiles: ParallaxTile[];
  translate: MotionValue<number>;
  reverse?: boolean;
  last?: boolean;
}) {
  return (
    <motion.div
      className={`flex gap-6 md:gap-10 ${reverse ? "flex-row-reverse" : "flex-row"} ${last ? "" : "mb-6 md:mb-10"}`}
    >
      {tiles.map((tile) => (
        <motion.div
          key={tile.id}
          style={{ x: translate }}
          whileHover={{ y: -16 }}
          className="relative rounded-xl p-1.5"
        >
          <GlowingEffect
            variant="brand"
            spread={40}
            borderWidth={2}
            glow
            disabled={false}
            proximity={64}
            inactiveZone={0.01}
          />
          <TileCard tile={tile} />
        </motion.div>
      ))}
    </motion.div>
  );
}

export function LandingParallax({ tiles = PARALLAX_TILES }: { tiles?: ParallaxTile[] }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const spring = { stiffness: 300, damping: 30 };
  const translateX = useSpring(useTransform(scrollYProgress, [0, 1], [0, 700]), spring);
  const translateXReverse = useSpring(useTransform(scrollYProgress, [0, 1], [0, -700]), spring);
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 0.2], [15, 0]), spring);
  const opacity = useSpring(useTransform(scrollYProgress, [0, 0.2], [0.2, 1]), spring);
  const rotateZ = useSpring(useTransform(scrollYProgress, [0, 0.2], [20, 0]), spring);
  const translateY = useSpring(useTransform(scrollYProgress, [0, 0.2], [-500, 300]), spring);

  const rowSize = Math.ceil(tiles.length / 3);
  const rows = [
    tiles.slice(0, rowSize),
    tiles.slice(rowSize, rowSize * 2),
    tiles.slice(rowSize * 2),
  ];

  // Con "reducir movimiento" no hay efecto: se muestran las tarjetas en una cuadrícula.
  if (reducedMotion) {
    return (
      <section aria-label="Tipos de problemas que se reportan" className="landing-dark bg-ink">
        <Header />
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 pb-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {tiles.map((tile) => (
            <TileCard key={tile.id} tile={tile} fill />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      aria-label="Tipos de problemas que se reportan"
      className="landing-dark relative flex h-[165vh] flex-col self-auto overflow-hidden bg-ink antialiased md:h-[215vh] [perspective:1000px] [transform-style:preserve-3d]"
    >
      <Header />
      <motion.div style={{ rotateX, rotateZ, translateY, opacity }}>
        <TileRow tiles={rows[0] ?? []} translate={translateX} reverse />
        <TileRow tiles={rows[1] ?? []} translate={translateXReverse} />
        <TileRow tiles={rows[2] ?? []} translate={translateX} reverse last />
      </motion.div>
    </section>
  );
}

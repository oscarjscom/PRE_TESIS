// Carrusel infinito de la portada: tres columnas de fotos inclinadas que se desplazan
// sin detenerse (ni al pasar el mouse), recuperado del muro de fotos del front anterior.
// Solo CSS: cada columna repite su lista dos veces y se mueve la mitad de su alto, así el
// bucle no tiene cortes. Fotos de Wikimedia Commons; créditos en
// public/images/parallax/CREDITOS.md.

import { cn } from "@/lib/utils";

type Foto = { id: string; etiqueta: string; alt: string; credito: string };

const FOTOS: Foto[] = [
  { id: "bache", etiqueta: "Bache", alt: "Un bache con basura dentro, en el pavimento de una calle", credito: "Aletsssss · CC BY 4.0" },
  { id: "alumbrado", etiqueta: "Alumbrado", alt: "Calle de noche con postes de alumbrado público encendidos", credito: "PattayaPatrol · CC BY-SA 4.0" },
  { id: "vereda", etiqueta: "Vereda", alt: "Vereda destruida por las raíces de un árbol, con losetas sueltas", credito: "NaBUru38 · CC BY-SA 4.0" },
  { id: "basura", etiqueta: "Basura", alt: "Bolsas de basura acumuladas en la esquina de una calle", credito: "Martín Vasco · CC BY-SA 4.0" },
  { id: "fuga", etiqueta: "Fuga de agua", alt: "Zanja abierta en una calle para reparar una tubería de agua reventada", credito: "Jordiferrer · CC BY-SA 4.0" },
  { id: "escalon", etiqueta: "Escalera", alt: "Escalera de concreto desgastada, con la pintura levantada", credito: "PattayaPatrol · CC BY-SA 4.0" },
  { id: "cuadrilla", etiqueta: "Cuadrilla", alt: "Cuadrilla de trabajadores reparando el asfalto de una calle", credito: "Kevin Teague · CC BY 2.0" },
  { id: "bache-avenida", etiqueta: "Bache", alt: "Bache en el asfalto de una avenida con una moto pasando", credito: "Autor desconocido · CC0" },
  { id: "acera", etiqueta: "Vereda", alt: "Acera de concreto quebrada alrededor de una tapa de registro", credito: "Bobjgalindo · CC BY 4.0" },
  { id: "avenida", etiqueta: "Alumbrado", alt: "Avenida de noche con una fila de postes de alumbrado encendidos", credito: "PattayaPatrol · CC BY-SA 4.0" },
  { id: "otro", etiqueta: "Calle", alt: "Calle de una ciudad peruana con casas de adobe", credito: "H.dav.are · CC BY-SA 4.0" },
];

// Cada columna empieza en una foto distinta para que no se vean iguales lado a lado.
const COLUMNAS = [0, 4, 8].map((inicio) =>
  Array.from({ length: 6 }, (_, k) => FOTOS[(inicio + k * 2) % FOTOS.length]),
);
const VELOCIDAD = ["46s", "38s", "52s"];

function Tarjeta({ foto, decorativa }: { foto: Foto; decorativa: boolean }) {
  return (
    <figure className="relative overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/parallax/${foto.id}-960.jpg`}
        alt={decorativa ? "" : foto.alt}
        aria-hidden={decorativa || undefined}
        title={`Foto: ${foto.credito}`}
        width={960}
        height={640}
        decoding="async"
        className="aspect-[4/5] w-full object-cover"
      />
      <figcaption
        aria-hidden="true"
        className="absolute bottom-2.5 left-2.5 rounded-full bg-navy/95 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15"
      >
        {foto.etiqueta}
      </figcaption>
    </figure>
  );
}

export function CarruselFotos({ className }: { className?: string }) {
  const vistas = new Set<string>();
  return (
    <div
      role="region"
      aria-label="Fotos de problemas que se pueden reportar: baches, veredas, alumbrado, basura y fugas de agua"
      className={cn(
        "relative overflow-hidden rounded-3xl [contain:strict] [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]",
        className,
      )}
    >
      <div className="flex h-full items-center justify-center [perspective:1400px]">
        <div
          className="grid w-[118%] shrink-0 grid-cols-3 gap-4"
          style={{ transform: "rotateX(18deg) rotateZ(-10deg)" }}
        >
          {COLUMNAS.map((fotos, c) => (
            <div key={c} className="h-[42rem] overflow-hidden">
              <div
                className="flex flex-col will-change-transform animate-[carrusel-infinito_linear_infinite] [&>*]:mb-4"
                style={{
                  animationDuration: VELOCIDAD[c],
                  animationDirection: c === 1 ? "reverse" : "normal",
                }}
              >
                {[...fotos, ...fotos].map((foto, k) => {
                  const clave = `${foto.id}-${k}`;
                  const decorativa = vistas.has(foto.id);
                  vistas.add(foto.id);
                  return <Tarjeta key={clave} foto={foto} decorativa={decorativa} />;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="absolute bottom-2 right-3 text-[10px] text-on-navy-muted/70">
        Fotos: Wikimedia Commons
      </p>
    </div>
  );
}

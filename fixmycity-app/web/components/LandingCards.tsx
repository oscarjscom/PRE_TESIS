"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Card, Carousel, PhotoImage, type CardData } from "@/components/ui/apple-cards-carousel";
import { FOTOS, type FotoId } from "@/lib/fotos-portada";

type Categoria = {
  foto: FotoId;
  category: string;
  title: string;
  description: string;
};

const CATEGORIAS: Categoria[] = [
  {
    foto: "bache",
    category: "Bache",
    title: "Huecos y hundimientos en la pista",
    description:
      "Huecos, hundimientos o pistas desgastadas que ponen en riesgo a quien maneja, a quien va en moto y a quien camina. Indica la dirección o marca el punto y, si puedes, adjunta una foto.",
  },
  {
    foto: "vereda",
    category: "Vereda",
    title: "Veredas rotas o levantadas",
    description:
      "Veredas rotas, hundidas o levantadas que dificultan el paso, sobre todo a personas mayores, a quien usa bastón o silla de ruedas y a niñas y niños.",
  },
  {
    foto: "escalon",
    category: "Escalón",
    title: "Escaleras y gradas en mal estado",
    description: "Escaleras y gradas públicas con escalones rotos, sueltos o sin baranda.",
  },
  {
    foto: "alumbrado",
    category: "Alumbrado",
    title: "Postes y luminarias sin luz",
    description:
      "Postes y luminarias apagados o dañados. El alumbrado de las vías públicas lo atiende la empresa de distribución eléctrica; tu reporte ayuda a ubicar el punto exacto.",
  },
  {
    foto: "basura",
    category: "Basura",
    title: "Desmonte y residuos acumulados",
    description:
      "Desmonte, bolsas y residuos acumulados en la vía pública, que afectan la salud y la limpieza del barrio.",
  },
  {
    foto: "fuga",
    category: "Fuga de agua",
    title: "Tuberías rotas y agua en la calle",
    description:
      "Tuberías rotas o agua que brota hacia la calle. Estas fugas las atiende Sedapal; el reporte sirve para avisar y dar seguimiento.",
  },
  {
    foto: "otro",
    category: "Otro",
    title: "Cualquier problema urbano",
    description:
      "Cualquier otro problema de infraestructura urbana que no encaje en las categorías anteriores.",
  },
];

function ModalContent({ categoria }: { categoria: Categoria }) {
  const photo = FOTOS[categoria.foto];
  return (
    <div className="grid gap-6 md:gap-8">
      <PhotoImage
        photo={photo}
        alt={photo.alt}
        sizes="(min-width: 1024px) 60rem, 100vw"
        className="max-h-[70vh] w-full rounded-xl object-cover"
      />
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="max-w-2xl text-base text-ink/85 md:text-lg">{categoria.description}</p>
          <a
            href={photo.source}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs text-ink/65 underline-offset-2 hover:underline focus-ring"
          >
            Foto: {photo.credit} <ArrowUpRight aria-hidden="true" size={12} />
          </a>
        </div>
        <Link href="/ciudadano" className="landing-primary-action justify-self-start md:justify-self-end">
          Reportar este problema <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function LandingCards() {
  const cards: CardData[] = CATEGORIAS.map((c) => ({
    photo: FOTOS[c.foto],
    category: c.category,
    title: c.title,
    content: <ModalContent categoria={c} />,
  }));

  return (
    <div className="min-w-0">
      <p className="landing-eyebrow mb-3">Lo que puedes reportar</p>
      <Carousel
        label="Tipos de problemas que puedes reportar"
        items={cards.map((card, index) => (
          <Card key={card.category} card={card} index={index} />
        ))}
      />
      <p className="mt-3 text-xs text-paper/75">
        Fotografías de referencia de otras ciudades; no documentan reportes de Ate.
      </p>
    </div>
  );
}

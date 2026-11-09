"use client";

import { Card, Carousel, type CardData } from "@/components/ui/apple-cards-carousel";
import { FOTOS, type FotoId } from "@/lib/fotos-portada";

type Categoria = {
  foto: FotoId;
  category: string;
  title: string;
};

const CATEGORIAS: Categoria[] = [
  { foto: "bache", category: "Bache", title: "Huecos y hundimientos en la pista" },
  { foto: "vereda", category: "Vereda", title: "Veredas rotas o levantadas" },
  { foto: "escalon", category: "Escalón", title: "Escaleras y gradas en mal estado" },
  { foto: "alumbrado", category: "Alumbrado", title: "Postes y luminarias sin luz" },
  { foto: "basura", category: "Basura", title: "Desmonte y residuos acumulados" },
  { foto: "fuga", category: "Fuga de agua", title: "Tuberías rotas y agua en la calle" },
  { foto: "otro", category: "Otro", title: "Cualquier problema urbano" },
];

export function LandingCards() {
  const cards: CardData[] = CATEGORIAS.map((c) => ({
    photo: FOTOS[c.foto],
    category: c.category,
    title: c.title,
  }));

  return (
    <div className="min-w-0">
      <p className="landing-eyebrow mb-3">Lo que puedes reportar</p>
      <Carousel
        label="Tipos de problemas que puedes reportar"
        items={cards.map((card) => (
          <Card key={card.category} card={card} />
        ))}
      />
    </div>
  );
}

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import vitartePhoto from "@/assets/ate-vitarte.jpg";
import prialePhoto from "@/assets/ate-priale.jpg";
import huaycanPhoto from "@/assets/ate-huaycan-plaza.png";
import huaycanAgencyPhoto from "@/assets/ate-huaycan-agency.jpg";

const slides = [
  {
    src: vitartePhoto,
    alt: "Vista urbana de Vitarte, distrito de Ate",
    place: "Vitarte",
    detail: "Ate · Lima",
    credit: "Municipalidad de Ate · CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Ciudad_Vitarte-Ate-Lima.jpg",
    position: "center 58%",
  },
  {
    src: prialePhoto,
    alt: "Camino entre las laderas de Ate-Priale",
    place: "Ate-Priale",
    detail: "Ate · Lima",
    credit: "Erick.chachi · CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Ate_Preale.jpg",
    position: "center 62%",
  },
  {
    src: huaycanPhoto,
    alt: "Espacio público de la plaza de armas de Huaycán",
    place: "Plaza de Huaycán",
    detail: "Huaycán · Ate",
    credit: "Santi Chuco · CC BY 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Plaza_de_armas_de_Huayc%C3%A1n.png",
    position: "center 55%",
  },
  {
    src: huaycanAgencyPhoto,
    alt: "Agencia municipal de Huaycán, en el distrito de Ate",
    place: "Agencia municipal",
    detail: "Huaycán · Ate",
    credit: "Santi Chuco · CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Agencia_Municipal_de_Huayc%C3%A1n.jpg",
    position: "center 52%",
  },
];

const AUTOPLAY_DELAY = 6800;

export function LandingCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (isHovered || isFocused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((activeIndex + 1) % slides.length);
    }, AUTOPLAY_DELAY);
    return () => window.clearInterval(timer);
  }, [activeIndex, isHovered, isFocused, reducedMotion]);

  const activeSlide = slides[activeIndex];
  if (!activeSlide) return null;

  return (
    <figure
      className="landing-photo"
      aria-roledescription="carrusel"
      aria-label="Lugares de Ate"
      role="region"
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsFocused(false);
      }}
    >
      <div className="landing-carousel-stage">
        <img
          className="landing-carousel-base"
          src={activeSlide.src}
          alt=""
          aria-hidden="true"
          width={1920}
          height={1080}
          fetchPriority={activeSlide === slides[0] ? "high" : undefined}
          style={{ objectPosition: activeSlide.position }}
        />
        <span className="sr-only">{activeSlide.alt}</span>
      </div>
      <div className="landing-photo-shade" />
      <div className="landing-carousel-topline" aria-hidden="true">
        <span className="landing-carousel-location">
          <MapPin size={14} />
          {activeSlide.detail}
        </span>
        <span className="landing-carousel-count">
          {String(activeIndex + 1).padStart(2, "0")}
          <span>/</span>
          {String(slides.length).padStart(2, "0")}
        </span>
      </div>
      <figcaption className="landing-photo-caption">
        <span>
          <span className="landing-carousel-place">{activeSlide.place}</span>
          <a
            className="landing-carousel-credit"
            href={activeSlide.source}
            target="_blank"
            rel="noreferrer"
          >
            Foto: {activeSlide.credit}
          </a>
          <span className="landing-carousel-note">Imagen contextual, no evidencia de reportes</span>
        </span>
      </figcaption>
      <div className="landing-carousel-controls" aria-label="Controles del carrusel">
        <div className="landing-carousel-pagination" role="group" aria-label="Elegir fotografía">
          {slides.map((slide, index) => (
            <button
              key={slide.place}
              type="button"
              className={`landing-carousel-dot${index === activeIndex ? " is-active" : ""}`}
              aria-label={`Mostrar ${slide.place}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => {
                if (index === activeIndex) return;
                setActiveIndex(index);
              }}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}

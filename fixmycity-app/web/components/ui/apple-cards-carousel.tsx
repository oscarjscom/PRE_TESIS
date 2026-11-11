"use client";

// Basado en "Apple Cards Carousel" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: colores de la marca, tarjetas más compactas, imágenes con
// srcSet (el navegador elige 960, 1920 o 3840 px) y textos en español. Las tarjetas son
// solo imágenes que avanzan solas: sin botón, sin "ver detalle" y sin ventana al hacer
// clic (se sacó porque se sentía pesado).

import React, { useEffect, useRef, useState, type ReactElement } from "react";
import { motion, useReducedMotion } from "motion/react";
import { fotoSrc, fotoSrcSet, type FotoPortada } from "@/lib/fotos-portada";
import { cn } from "@/lib/utils";

type CarouselProps = {
  items: ReactElement[];
  /** Nombre de la región para lectores de pantalla. */
  label: string;
};

export type CardData = {
  photo: FotoPortada;
  title: string;
  category: string;
};

// Desplazamiento automático: velocidad en px por segundo.
const AUTOPLAY_SPEED = 38;

// El carrusel es un bucle: la lista se repite tres veces y, al terminar de desplazarse,
// se regresa en silencio a la copia del centro para que nunca tenga principio ni fin.
// Las copias de los lados están ocultas para lectores de pantalla.
const COPIES = 3;

export function Carousel({ items, label }: CarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const count = items.length;
  const visible = useRef(true);

  // Ancho de una copia completa de la lista (incluye el espacio entre tarjetas).
  const setWidth = () => {
    const children = trackRef.current?.children;
    if (!children || children.length < count + 1) return 0;
    return (children[count] as HTMLElement).offsetLeft - (children[0] as HTMLElement).offsetLeft;
  };

  const recenter = () => {
    const el = carouselRef.current;
    const width = setWidth();
    if (!el || width === 0) return;
    if (el.scrollLeft < width * 0.5) el.scrollTo({ left: el.scrollLeft + width, behavior: "instant" });
    else if (el.scrollLeft >= width * 1.5) el.scrollTo({ left: el.scrollLeft - width, behavior: "instant" });
  };

  // Empieza en la copia del centro y se reajusta si cambia el tamaño de la ventana.
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: setWidth(), behavior: "instant" });
    const onResize = () => el.scrollTo({ left: setWidth(), behavior: "instant" });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // Se reajusta cuando el desplazamiento se detiene, para no cortar el movimiento en curso.
  const settleTimer = useRef<ReturnType<typeof setTimeout>>();
  const handleScroll = () => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(recenter, 140);
  };
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // Avanza solo, en bucle, sin reaccionar al mouse ni al teclado: solo se detiene fuera
  // de pantalla, con la pestaña oculta o con "reducir movimiento".
  useEffect(() => {
    const el = carouselRef.current;
    if (!el || reducedMotion) return;

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    observer.observe(el);

    let frame = 0;
    let last = performance.now();
    let position = el.scrollLeft;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      const paused = !visible.current || document.hidden;
      if (paused) {
        position = el.scrollLeft;
      } else {
        const width = setWidth();
        position += AUTOPLAY_SPEED * dt;
        if (width > 0 && position >= width * 1.5) position -= width;
        el.scrollLeft = position;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, reducedMotion]);

  return (
    <div
      className="relative w-full pointer-events-none"
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
    >
      <div
        ref={carouselRef}
        onScroll={handleScroll}
        className="flex w-full overflow-x-auto overscroll-x-contain py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div ref={trackRef} className="flex flex-row justify-start gap-4 pl-1 pr-4">
          {Array.from({ length: COPIES }, (_, copy) =>
            items.map((item, index) => {
              const isClone = copy !== 1;
              return (
                <motion.div
                  key={`card-${copy}-${index}`}
                  aria-hidden={isClone || undefined}
                  initial={reducedMotion || isClone ? false : { opacity: 0, y: 20 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.5, delay: reducedMotion ? 0 : 0.15 * index, ease: "easeOut" },
                  }}
                  className="shrink-0"
                >
                  {item}
                </motion.div>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}

/** Solo la foto que avanza en el carrusel, con el crédito debajo (nunca encima de la
 * imagen): sin botón, sin texto superpuesto y sin ventana al hacer clic. */
export function Card({ card }: { card: CardData }) {
  return (
    <figure className="w-60 shrink-0 sm:w-64 md:w-72">
      <div className="h-[26rem] overflow-hidden rounded-xl bg-steel md:h-[30rem]">
        <PhotoImage
          photo={card.photo}
          alt={card.photo.alt}
          sizes="(min-width: 768px) 18rem, 16rem"
          className="size-full object-cover"
        />
      </div>
    </figure>
  );
}

/** Imagen con srcSet y entrada suave al terminar de cargar. */
export function PhotoImage({
  photo,
  alt,
  sizes,
  className,
  eager = false,
}: {
  photo: FotoPortada;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const [isLoading, setLoading] = useState(true);
  const ref = useRef<HTMLImageElement>(null);

  // Si la imagen ya estaba en caché antes de que React la enganchara, onLoad no se dispara.
  useEffect(() => {
    if (ref.current?.complete) setLoading(false);
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={fotoSrc(photo)}
      srcSet={fotoSrcSet(photo)}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoading(false)}
      className={cn("transition duration-300", isLoading ? "blur-sm" : "blur-0", className)}
      style={{ objectPosition: photo.position }}
    />
  );
}

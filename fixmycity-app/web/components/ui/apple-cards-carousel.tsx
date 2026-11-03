"use client";

// Basado en "Apple Cards Carousel" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: colores de la marca y tarjetas más compactas, imágenes con
// srcSet (el navegador elige 960, 1920 o 3840 px), textos en español, ventana con rol de
// diálogo y foco, tecla Escape solo cuando hay una tarjeta abierta y sin animaciones si
// la persona pidió reducir el movimiento.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { fotoSrc, fotoSrcSet, type FotoPortada } from "@/lib/fotos-portada";

type CarouselProps = {
  items: ReactElement[];
  /** Nombre de la región para lectores de pantalla. */
  label: string;
};

export type CardData = {
  photo: FotoPortada;
  title: string;
  category: string;
  content: ReactNode;
};

// Efecto de enfoque (basado en "Focus Cards" de Aceternity UI): al pasar el mouse o el
// foco del teclado sobre una tarjeta, las demás se desenfocan y se atenúan.
const CarouselContext = createContext<{
  onCardClose: (index: number) => void;
  focused: number | null;
  setFocused: (index: number | null) => void;
  /** Una tarjeta abierta detiene el desplazamiento automático de la lista. */
  hold: (open: boolean) => void;
}>({
  onCardClose: () => {},
  focused: null,
  setFocused: () => {},
  hold: () => {},
});

// Desplazamiento automático: velocidad en px por segundo y pausa tras una acción manual.
const AUTOPLAY_SPEED = 38;
const MANUAL_PAUSE_MS = 4000;

// El carrusel es un bucle: la lista se repite tres veces y, al terminar de desplazarse,
// se regresa en silencio a la copia del centro para que nunca tenga principio ni fin.
// Las copias de los lados se pueden tocar, pero están ocultas para lectores de pantalla
// y fuera del orden del teclado (solo la copia del centro recibe foco).
const COPIES = 3;
const CloneContext = createContext(false);

export function Carousel({ items, label }: CarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [focused, setFocused] = useState<number | null>(null);
  const count = items.length;
  const hovering = useRef(false);
  const holds = useRef(0);
  const pausedUntil = useRef(0);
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

  // Avanza solo, en bucle. Se detiene con el mouse encima, con el foco dentro de la lista, con
  // una tarjeta abierta, tras tocar o usar las flechas, fuera de pantalla y con "reducir movimiento".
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
      const paused =
        hovering.current ||
        holds.current > 0 ||
        !visible.current ||
        document.hidden ||
        now < pausedUntil.current ||
        el.contains(document.activeElement);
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

  const hold = useCallback((open: boolean) => {
    holds.current = Math.max(0, holds.current + (open ? 1 : -1));
  }, []);

  const pauseForManual = () => {
    pausedUntil.current = performance.now() + MANUAL_PAUSE_MS;
  };

  const scrollByPage = (direction: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    pauseForManual();
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  // Al cerrar una tarjeta, la lista vuelve a mostrar esa tarjeta (en la copia del centro).
  const handleCardClose = useCallback(
    (index: number) => {
      const el = carouselRef.current;
      const card = trackRef.current?.children[index + count] as HTMLElement | undefined;
      if (!el || !card) return;
      el.scrollTo({ left: Math.max(0, card.offsetLeft - 16), behavior: "smooth" });
    },
    [count],
  );

  return (
    <CarouselContext.Provider
      value={{
        onCardClose: handleCardClose,
        focused,
        setFocused,
        hold,
      }}
    >
      <div
        className="relative w-full"
        role="region"
        aria-roledescription="carrusel"
        aria-label={label}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        onPointerDown={pauseForManual}
        onWheel={pauseForManual}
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
                    <CloneContext.Provider value={isClone}>{item}</CloneContext.Provider>
                  </motion.div>
                );
              }),
            )}
          </div>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            aria-label="Ver tarjetas anteriores"
            className="relative z-40 flex size-10 items-center justify-center rounded-full border border-ink/15 bg-paper text-ink transition-colors hover:bg-ink hover:text-paper focus-ring"
            onClick={() => scrollByPage(-1)}
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Ver más tarjetas"
            className="relative z-40 flex size-10 items-center justify-center rounded-full border border-ink/15 bg-paper text-ink transition-colors hover:bg-ink hover:text-paper focus-ring"
            onClick={() => scrollByPage(1)}
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </CarouselContext.Provider>
  );
}

export function Card({ card, index }: { card: CardData; index: number }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { onCardClose, focused, setFocused, hold } = useContext(CarouselContext);
  const isClone = useContext(CloneContext);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleClose = () => {
    setOpen(false);
    onCardClose(index);
    triggerRef.current?.focus();
  };

  // Escape, bloqueo del scroll de la página y foco, solo mientras la tarjeta está abierta.
  useEffect(() => {
    if (!open) return;
    hold(true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        onCardClose(index);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      hold(false);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, index, onCardClose, hold]);

  useOutsideClick(containerRef, () => {
    if (open) handleClose();
  });

  const fade = reducedMotion
    ? {}
    : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };

  return (
    <>
      {mounted &&
        createPortal(
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[2000] h-screen overflow-auto">
            <motion.div {...fade} className="fixed inset-0 h-full w-full bg-ink/85 backdrop-blur-lg" />
            <motion.div
              {...fade}
              ref={containerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-[2010] mx-auto my-6 h-fit max-w-5xl rounded-2xl bg-paper p-4 text-ink shadow-2xl md:my-10 md:p-8"
            >
              <button
                ref={closeRef}
                type="button"
                aria-label="Cerrar"
                className="sticky right-0 top-4 z-10 ml-auto flex size-9 items-center justify-center rounded-full bg-ink text-paper focus-ring"
                onClick={handleClose}
              >
                <X aria-hidden="true" className="size-5" />
              </button>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal-strong">
                {card.category}
              </p>
              <h3 id={titleId} className="mt-3 font-display text-3xl leading-none md:text-5xl">
                {card.title}
              </h3>
              <div className="pt-6 md:pt-8">{card.content}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
          document.body,
        )}
      <div
        // El mouse usa pointerType; el toque no activa el efecto para no dejar tarjetas borrosas.
        onPointerEnter={(event) => event.pointerType === "mouse" && setFocused(index)}
        onPointerLeave={() => setFocused(null)}
        onFocus={() => setFocused(index)}
        onBlur={() => setFocused(null)}
        className={cn(
          "relative rounded-2xl p-1 transition-[filter,transform,opacity] duration-300 ease-out",
          focused !== null && focused !== index && "scale-[0.97] opacity-70 blur-[3px]",
        )}
      >
      <GlowingEffect variant="brand" spread={40} borderWidth={2} glow disabled={false} proximity={64} inactiveZone={0.01} />
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        tabIndex={isClone ? -1 : undefined}
        aria-label={`${card.category}: ${card.title}. Abrir`}
        className="group relative z-10 flex h-[26rem] w-60 flex-col items-start justify-start overflow-hidden rounded-xl bg-steel text-left focus-ring sm:w-64 md:h-[30rem] md:w-72"
      >
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-ink/70 via-transparent to-ink/80" />
        <div className="relative z-30 p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal-light">
            {card.category}
          </p>
          <p className="mt-2 max-w-xs font-display text-2xl leading-[1.05] text-paper [text-wrap:balance] md:text-3xl">
            {card.title}
          </p>
        </div>
        <span className="absolute right-4 top-4 z-30 rounded border-2 border-tech-3 bg-ink/80 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-tech-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          Ver detalle
        </span>
        <p className="absolute inset-x-0 bottom-0 z-30 p-6 pt-0 text-[10px] text-paper/75">
          Foto: {card.photo.credit}
        </p>
        <PhotoImage
          photo={card.photo}
          alt={card.photo.alt}
          sizes="(min-width: 768px) 18rem, 16rem"
          className="absolute inset-0 z-10 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </button>
      </div>
    </>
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

"use client";

// Basado en "Resizable Navbar" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: enlaces de Next.js (sin recargar la página), colores de la
// marca, sin modo oscuro, botón de menú accesible, capa de enlaces que no bloquea los
// clics del logo ni del botón, y sin animación si se pidió reducir el movimiento.

import Link from "next/link";
import React, { createContext, useContext, useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 100;
const FLOATING_SHADOW =
  "0 0 0 2px #ffc21a, 5px 7px 0 #2f6bff, 0 18px 40px rgba(0, 0, 0, 0.35)";
const FLAT_SHADOW = "0 0 0 0 rgba(0, 0, 0, 0)";

const NavbarContext = createContext(false);
const useCompact = () => useContext(NavbarContext);

function useSpringTransition() {
  const reducedMotion = useReducedMotion();
  return reducedMotion
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 200, damping: 50 } as const);
}

/** Contenedor fijo arriba: indica a sus hijos si la página ya bajó lo suficiente. */
export function Navbar({ children, className }: { children: React.ReactNode; className?: string }) {
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => setCompact(latest > SCROLL_THRESHOLD));

  return (
    <NavbarContext.Provider value={compact}>
      <header className={cn("landing-dark sticky inset-x-0 top-0 z-[1100] w-full", className)}>
        {children}
        {/* Cinta de precaución: solo cuando la barra ocupa todo el ancho. */}
        <div
          aria-hidden="true"
          className={cn(
            "h-1.5 w-full bg-[repeating-linear-gradient(-45deg,#ffc21a_0_10px,#070b16_10px_20px)] transition-opacity duration-300",
            compact && "opacity-0",
          )}
        />
      </header>
    </NavbarContext.Provider>
  );
}

/** Versión de escritorio: barra completa arriba y píldora flotante al bajar. */
export function NavBody({ children, className }: { children: React.ReactNode; className?: string }) {
  const compact = useCompact();
  const transition = useSpringTransition();

  return (
    <motion.nav
      aria-label="Navegación principal"
      animate={{
        width: compact ? "70%" : "100%",
        y: compact ? 12 : 0,
        minHeight: compact ? 64 : 76,
        borderRadius: compact ? 9999 : 0,
        borderBottomWidth: compact ? 0 : 3,
        boxShadow: compact ? FLOATING_SHADOW : FLAT_SHADOW,
      }}
      transition={transition}
      style={{ minWidth: "800px" }}
      className={cn(
        "relative mx-auto hidden w-full flex-row items-center justify-between self-start border-b-tech-3 bg-ink px-5 text-paper backdrop-blur-md lg:flex xl:px-8",
        compact && "bg-ink/90",
        className,
      )}
    >
      {children}
    </motion.nav>
  );
}

/** Enlaces centrados con un resaltado que sigue al cursor o al foco. */
export function NavItems({
  items,
  className,
}: {
  items: { name: string; link: string }[];
  className?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const id = useId();

  return (
    <ul
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "m-0 hidden min-w-0 flex-1 list-none flex-row items-center justify-center gap-1 p-0 text-sm font-semibold lg:flex",
        className,
      )}
    >
      {items.map((item, idx) => (
        <li key={item.link}>
          <Link
            href={item.link}
            onMouseEnter={() => setHovered(idx)}
            onFocus={() => setHovered(idx)}
            onBlur={() => setHovered(null)}
            className="relative block rounded-full px-4 py-2 text-paper/85 transition-colors hover:text-paper focus-ring"
          >
            {hovered === idx && (
              <motion.span
                layoutId={`${id}-resaltado`}
                className="absolute inset-0 rounded-full bg-paper/15"
              />
            )}
            <span className="relative z-10">{item.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Versión de celular y tableta. */
export function MobileNav({ children, className }: { children: React.ReactNode; className?: string }) {
  const compact = useCompact();
  const transition = useSpringTransition();

  return (
    <motion.nav
      aria-label="Navegación principal"
      animate={{
        width: compact ? "92%" : "100%",
        y: compact ? 10 : 0,
        borderRadius: compact ? 16 : 0,
        borderBottomWidth: compact ? 0 : 3,
        boxShadow: compact ? FLOATING_SHADOW : FLAT_SHADOW,
      }}
      transition={transition}
      className={cn(
        "relative z-50 mx-auto flex w-full flex-col items-center justify-between border-b-tech-3 bg-ink px-4 py-3 text-paper backdrop-blur-md lg:hidden",
        compact && "bg-ink/90",
        className,
      )}
    >
      {children}
    </motion.nav>
  );
}

export function MobileNavHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-[3.25rem] w-full flex-row items-center justify-between", className)}>
      {children}
    </div>
  );
}

export function MobileNavMenu({
  children,
  className,
  id,
  isOpen,
  onClose,
}: {
  children: React.ReactNode;
  className?: string;
  id: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  // La tecla Escape cierra el menú mientras está abierto.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id={id}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className={cn(
            "absolute inset-x-0 top-full z-50 mt-2 flex w-full flex-col items-stretch gap-1 rounded-xl border-2 border-tech-3 bg-ink p-3 shadow-2xl",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MobileNavToggle({
  isOpen,
  onClick,
  controls,
}: {
  isOpen: boolean;
  onClick: () => void;
  controls: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
      aria-expanded={isOpen}
      aria-controls={controls}
      className="grid size-10 place-items-center rounded-md text-paper focus-ring"
    >
      {isOpen ? <X aria-hidden="true" className="size-6" /> : <Menu aria-hidden="true" className="size-6" />}
    </button>
  );
}

/** Marca de FixMyCity (usa los estilos globales .landing-brand). */
export function NavbarLogo() {
  return (
    <Link href="/" className="landing-brand focus-ring" aria-label="FixMyCity Ate, inicio">
      <span className="landing-mark" aria-hidden="true">
        A
      </span>
      <span>
        <span className="block text-lg font-extrabold tracking-tight">FixMyCity</span>
        <span className="landing-brand-caption">Municipalidad de Ate</span>
      </span>
    </Link>
  );
}

/** Botón de acción principal del menú (usa los estilos globales .landing-nav-cta). */
export function NavbarButton({
  href,
  onClick,
  children,
  className,
  variant = "solid",
}: {
  /** Con `href` es un enlace; sin `href` es un botón que ejecuta `onClick`. */
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  /** "outline" es el botón secundario (borde cian, fondo transparente). */
  variant?: "solid" | "outline";
}) {
  const classes = cn(
    "landing-nav-cta focus-ring cursor-pointer",
    variant === "outline" &&
      "!border-tech-2 !bg-transparent !text-paper !shadow-none hover:!bg-tech-2 hover:!text-ink",
    className,
  );
  if (href === undefined) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {children}
      </button>
    );
  }
  return (
    <Link href={href} onClick={onClick} className={classes}>
      {children}
    </Link>
  );
}

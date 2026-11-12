"use client";

// Basado en "Resizable Navbar" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: enlaces de Next.js (sin recargar la página), colores de la
// marca, sin modo oscuro, botón de menú accesible, capa de enlaces que no bloquea los
// clics del logo ni del botón. La barra ya no cambia de tamaño al hacer scroll: se
// queda siempre como la píldora flotante, en todas las vistas.

import Link from "next/link";
import React, { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { LogoCompleto } from "@/components/Logo";
import { cn } from "@/lib/utils";

const FLOATING_SHADOW =
  "0 0 0 2px #ffc21a, 5px 7px 0 #2f6bff, 0 18px 40px rgba(0, 0, 0, 0.35)";

/** Contenedor fijo arriba de la página. */
export function Navbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    // bg-ink: antes la barra de adentro ocupaba el 100% del ancho y tapaba todo este
    // fondo; ahora que siempre es la píldora angosta, sin esto se verían los costados
    // del fondo claro de la página por detrás, arriba de todo.
    <header className={cn("landing-dark sticky inset-x-0 top-0 z-[1100] w-full bg-ink", className)}>
      {children}
    </header>
  );
}

/** Versión de escritorio: siempre la píldora flotante y angosta. */
export function NavBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <nav
      aria-label="Navegación principal"
      style={{ boxShadow: FLOATING_SHADOW }}
      className={cn(
        // translate-y en vez de margin: un margen aquí se filtra hacia el <header> y el
        // <body> (se "come" el espacio de arriba de toda la página); un transform es solo
        // visual y no empuja nada.
        // Ancho escalonado: con 70% fijo, en pantallas de ~1024 px los enlaces se montaban
        // sobre los botones de la derecha.
        "relative mx-auto hidden min-h-16 w-[94%] translate-y-3 flex-row items-center justify-between self-start rounded-full bg-ink/90 px-5 text-paper backdrop-blur-md lg:flex xl:w-[82%] xl:px-8 2xl:w-[70%]",
        className,
      )}
    >
      {children}
    </nav>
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
            className="relative block whitespace-nowrap rounded-full px-4 py-2 text-paper/85 transition-colors hover:text-paper focus-ring"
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

/** Versión de celular y tableta: siempre la píldora flotante y angosta. */
export function MobileNav({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <nav
      aria-label="Navegación principal"
      style={{ boxShadow: FLOATING_SHADOW }}
      className={cn(
        "relative z-50 mx-auto flex w-[92%] translate-y-2.5 flex-col items-center justify-between rounded-2xl bg-ink/90 px-4 py-3 text-paper backdrop-blur-md lg:hidden",
        className,
      )}
    >
      {children}
    </nav>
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

/** Logo completo de FixMyCity, enlaza al inicio. */
export function NavbarLogo() {
  return (
    <Link
      href="/"
      className="landing-brand relative z-20 shrink-0 rounded-md focus-ring"
      aria-label="FixMyCity, Municipalidad de Ate, inicio"
    >
      <LogoCompleto className="h-10 w-auto lg:h-12" />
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
      "!border-tech-2 !bg-transparent !text-paper !shadow-[3px_3px_0_var(--color-tech-2)] hover:!bg-tech-2 hover:!text-ink hover:!shadow-[5px_5px_0_var(--color-tech-2)]",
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

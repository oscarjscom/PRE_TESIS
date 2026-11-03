"use client";

// Barra de navegación de todas las vistas (la misma de la portada): completa arriba, píldora
// flotante al bajar y menú desplegable en el celular. Cada vista indica sus enlaces (centro)
// y sus acciones (derecha); aquí solo se dibuja.

import Link from "next/link";
import { useCallback, useId, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  NavItems,
  Navbar,
  NavbarButton,
  NavbarLogo,
} from "@/components/ui/resizable-navbar";

export type AppNavLink = { name: string; href: string };

export type AppNavAction = {
  name: string;
  icon?: LucideIcon;
  /** Con `href` es un enlace; sin `href` es un botón que ejecuta `onClick`. */
  href?: string;
  onClick?: () => void;
  /** "solid" (ámbar) es la acción principal; "outline" (cian) las demás. */
  variant?: "solid" | "outline";
};

const FILA_MENU =
  "flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left text-base font-semibold text-paper/90 transition-colors hover:bg-paper/10 hover:text-paper focus-ring";

export function AppNav({
  links = [],
  actions = [],
  label,
}: {
  links?: AppNavLink[];
  actions?: AppNavAction[];
  /** Texto corto de contexto, p. ej. "Vista ciudadano" (solo en pantalla ancha). */
  label?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const principal = actions.find((action) => action.variant === "solid");

  return (
    <Navbar>
      <NavBody>
        <NavbarLogo />
        {links.length > 0 ? (
          <NavItems items={links.map(({ name, href }) => ({ name, link: href }))} />
        ) : (
          <div className="flex-1" />
        )}
        <div className="flex items-center gap-3">
          {label && (
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-paper/70 xl:inline">
              {label}
            </span>
          )}
          {actions.map(({ name, icon: Icon, href, onClick, variant }) => (
            <NavbarButton key={name} href={href} onClick={onClick} variant={variant ?? "outline"}>
              {Icon && <Icon size={15} aria-hidden="true" />} {name}
            </NavbarButton>
          ))}
        </div>
      </NavBody>

      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo />
          <div className="flex items-center gap-1">
            {principal && (
              <NavbarButton
                href={principal.href}
                onClick={principal.onClick}
                className="!px-3 !py-2"
              >
                {principal.name}
              </NavbarButton>
            )}
            <MobileNavToggle
              isOpen={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              controls={menuId}
            />
          </div>
        </MobileNavHeader>
        <MobileNavMenu id={menuId} isOpen={menuOpen} onClose={closeMenu}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={closeMenu} className={FILA_MENU}>
              {link.name}
            </Link>
          ))}
          {actions.map(({ name, icon: Icon, href, onClick }) =>
            href === undefined ? (
              <button
                key={name}
                type="button"
                className={FILA_MENU}
                onClick={() => {
                  closeMenu();
                  onClick?.();
                }}
              >
                {Icon && <Icon size={16} aria-hidden="true" />} {name}
              </button>
            ) : (
              <Link key={name} href={href} onClick={closeMenu} className={FILA_MENU}>
                {Icon && <Icon size={16} aria-hidden="true" />} {name}
              </Link>
            ),
          )}
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useId, useState } from "react";
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Music2, Twitter } from "lucide-react";
import { AppShowcase } from "@/components/AppShowcase";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { useTemaClaroFijo } from "@/components/ThemeToggle";
import { LandingCards } from "@/components/LandingCards";
import { LandingPoster } from "@/components/LandingPoster";
import { Backdrop } from "@/components/ui/backdrop";
import { FOTOS } from "@/lib/fotos-portada";
import ColourfulText from "@/components/ui/colourful-text";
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

const NAV_ITEMS = [
  { name: "Reportes públicos", link: "/reportes" },
  { name: "Cómo funciona", link: "/como-funciona" },
  { name: "La app", link: "/#app" },
  { name: "Portal municipal", link: "/municipalidad" },
];

export function LandingView() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // El inicio siempre se ve en tema claro: las fotos no se leen bien en oscuro.
  useTemaClaroFijo();

  return (
    <div className="landing-page min-h-dvh bg-paper text-ink">
      <main className="landing-main">
        <div className="landing-hero-wrap landing-dark relative isolate">
        <div className="relative isolate">
          {/* La foto y las marcas de obra van en este envoltorio de ancho completo (no
              dentro del section, que tiene un ancho máximo de 90rem y se ve centrado):
              así cubren de borde a borde aunque el contenido quede centrado adentro.
              Orden de abajo hacia arriba: la foto (-z-20), las marcas de obra que giran
              (Backdrop, -z-10, encima de la foto) y recién el texto/carrusel (sin
              z-index propio, así que ya quedan arriba de los dos). */}
          <HeroBackdrop />
          <Backdrop word="ATE" accent={0} shapes={7} />

          {/* La barra va aquí adentro (no afuera, junto al <main>) para que esta misma
              foto de fondo se vea también detrás de ella; antes, al quitarle su fondo
              negro de respaldo, se veía un hueco claro ahí arriba (el fondo de
              .landing-page, no esta foto). */}
          <Navbar className="bg-transparent">
            <NavBody>
              <NavbarLogo />
              <NavItems items={NAV_ITEMS.filter((item) => item.link !== "/municipalidad")} />
              <div className="flex items-center gap-3">
                <NavbarButton href="/municipalidad" variant="outline">
                  Portal municipal
                </NavbarButton>
                <NavbarButton href="/ciudadano">
                  Reportar <ArrowRight size={16} aria-hidden="true" />
                </NavbarButton>
              </div>
            </NavBody>
            <MobileNav>
              <MobileNavHeader>
                <NavbarLogo />
                <div className="flex items-center gap-1">
                  <NavbarButton href="/ciudadano" className="!px-3 !py-2">
                    Reportar
                  </NavbarButton>
                  <MobileNavToggle
                    isOpen={menuOpen}
                    onClick={() => setMenuOpen((open) => !open)}
                    controls={menuId}
                  />
                </div>
              </MobileNavHeader>
              <MobileNavMenu id={menuId} isOpen={menuOpen} onClose={closeMenu}>
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.link}
                    href={item.link}
                    onClick={closeMenu}
                    className="rounded-lg px-4 py-3 text-base font-semibold text-paper/90 transition-colors hover:bg-paper/10 hover:text-paper focus-ring"
                  >
                    {item.name}
                  </Link>
                ))}
              </MobileNavMenu>
            </MobileNav>
          </Navbar>

          <section className="landing-hero relative mx-auto grid items-center gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
            <div className="landing-copy">
              <p className="landing-eyebrow">
                <span className="landing-live-dot" />
                Distrito de Ate · Lima
              </p>
              <h1 className="landing-title text-balance">
                Una ciudad más cuidada empieza <ColourfulText text="con un aviso." />
              </h1>
              <p className="landing-description">
                ¿Un bache, una vereda dañada, una luminaria apagada o basura acumulada? Cuéntanos qué
                ocurre en Ate y sigue el avance de tu reporte.
              </p>
              <div className="landing-categories" aria-label="Problemas que puedes reportar">
                <span>Baches</span>
                <span>Veredas</span>
                <span>Alumbrado</span>
                <span>Limpieza pública</span>
              </div>
            </div>

            <LandingCards />
          </section>
        </div>
        <AppShowcase />
        </div>

        <LandingPoster />
      </main>

      <footer className="landing-footer px-5 sm:px-8">
        <div className="landing-footer-row">
          <div>
            <span className="font-bold tracking-tight">
              FixMyCity <span className="font-normal">· Ate</span>
            </span>
            <p className="mt-1">Una herramienta para cuidar el lugar que compartimos.</p>
          </div>
          <div className="landing-footer-social" aria-label="Redes sociales de FixMyCity">
            <a href="#" aria-label="Instagram" className="focus-ring">
              <Instagram aria-hidden="true" size={16} />
            </a>
            <a href="#" aria-label="Facebook" className="focus-ring">
              <Facebook aria-hidden="true" size={16} />
            </a>
            <a href="#" aria-label="TikTok" className="focus-ring">
              <Music2 aria-hidden="true" size={16} />
            </a>
            <a href="#" aria-label="X (Twitter)" className="focus-ring">
              <Twitter aria-hidden="true" size={16} />
            </a>
          </div>
        </div>

        <div className="landing-footer-bottom">
          <span>© {new Date().getFullYear()} FixMyCity · Ate. Todos los derechos reservados.</span>
          <span>Lima, Perú</span>
          {/* Las fotos de ejemplo son de Wikimedia Commons con licencia Creative Commons,
              que exige dar crédito; se juntan aquí, en un solo lugar discreto, en vez de
              repetirlo debajo de cada foto. */}
          <details className="text-xs opacity-80">
            <summary className="cursor-pointer">Créditos de las fotos</summary>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {Object.values(FOTOS).map((foto) => (
                <li key={foto.id}>
                  <a
                    href={foto.source}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline-offset-2 hover:underline focus-ring"
                  >
                    {foto.credit} <ArrowUpRight aria-hidden="true" size={11} />
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </footer>
    </div>
  );
}

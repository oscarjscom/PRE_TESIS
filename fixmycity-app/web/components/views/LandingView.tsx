"use client";

import Link from "next/link";
import { useCallback, useId, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AppShowcase } from "@/components/AppShowcase";
import { LandingCards } from "@/components/LandingCards";
import { LandingMarquee } from "@/components/LandingMarquee";
import { Backdrop } from "@/components/ui/backdrop";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { ReportPhoto } from "@/components/ReportPhoto";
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
import { useReports } from "@/lib/reports-store";

const NAV_ITEMS = [
  { name: "Reportes públicos", link: "/reportes" },
  { name: "La app", link: "/#app" },
  { name: "Portal municipal", link: "/municipalidad" },
];

export function LandingView() {
  const { reports, mode } = useReports();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const recent = reports.slice(0, 3);

  return (
    <div className="landing-page min-h-dvh bg-paper text-ink">
      <Navbar>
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

      <main className="landing-main">
        <div className="landing-hero-wrap landing-dark relative isolate">
        <Backdrop word="ATE" accent={0} shapes={7} />
        <section className="landing-hero mx-auto grid items-center gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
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
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/ciudadano" className="landing-primary-action">
                Reportar un problema <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/reportes" className="landing-secondary-action">
                Explorar reportes <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="landing-categories" aria-label="Problemas que puedes reportar">
              <span>Baches</span>
              <span>Veredas</span>
              <span>Alumbrado</span>
              <span>Limpieza pública</span>
            </div>
          </div>

          <LandingCards />
        </section>
        <AppShowcase />
        </div>

        <LandingMarquee />

        <div className="relative isolate">
        <Backdrop word="PASOS" accent={2} shapes={5} />
        <section className="landing-paths mx-auto px-5 pb-16 pt-16 sm:px-8 md:pb-20 md:pt-24">
          <div className="landing-section-heading">
            <div>
              <p className="landing-eyebrow">Atención vecinal · Ate</p>
              <h2>Reporta y sigue cada paso.</h2>
            </div>
            <p>Ubicación, descripción y seguimiento en un solo flujo para el distrito de Ate.</p>
          </div>
          <div className="landing-community-grid">
            <section className="landing-how-panel relative" aria-labelledby="landing-how-title">
              <GlowingEffect variant="brand" spread={40} borderWidth={2} glow disabled={false} proximity={64} inactiveZone={0.01} />
              <p className="landing-path-number">ASÍ FUNCIONA</p>
              <h3 id="landing-how-title">Tres pasos, sin perder el hilo.</h3>
              <ol className="landing-how-list">
                <li>
                  <span>01</span>
                  <p>Indica la dirección o comparte tu ubicación dentro de Ate.</p>
                </li>
                <li>
                  <span>02</span>
                  <p>Describe el problema y, si puedes, adjunta una foto.</p>
                </li>
                <li>
                  <span>03</span>
                  <p>Recibe un expediente y consulta sus cambios de estado.</p>
                </li>
              </ol>
              <div className="landing-how-links">
                <Link href="/ciudadano" className="landing-primary-action">
                  Crear reporte <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/municipalidad" className="landing-municipal-link">
                  Portal municipal <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <aside className="landing-recent-panel relative" aria-labelledby="landing-recent-title">
              <GlowingEffect variant="brand" spread={40} borderWidth={2} glow disabled={false} proximity={64} inactiveZone={0.01} />
              <div className="landing-recent-heading">
                <div>
                  <p className="landing-path-number">ACTIVIDAD VECINAL</p>
                  <h3 id="landing-recent-title">Reportes recientes</h3>
                </div>
                <Link href="/reportes" aria-label="Ver todos los reportes de Ate">
                  Ver mapa <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <ul className="landing-recent-list">
                {recent.map((report) => (
                  <li key={report.id}>
                    <Link href={`/reporte/${report.id}`} className="landing-recent-row">
                      <ReportPhoto report={report} className="landing-recent-photo" compact />
                      <span className="landing-recent-copy">
                        <span className="landing-recent-meta">
                          {report.zone} · {report.category}
                        </span>
                        <span className="landing-recent-address">{report.address}</span>
                      </span>
                      <span className="landing-recent-status">{report.status}</span>
                    </Link>
                  </li>
                ))}
                {recent.length === 0 && (
                  <li className="landing-recent-note">
                    {mode === "cargando"
                      ? "Cargando reportes…"
                      : "Todavía no hay reportes registrados."}
                  </li>
                )}
              </ul>
              <p className="landing-recent-note">
                {mode === "api"
                  ? "Las fotos de referencia muestran lugares de Ate, no cada incidencia."
                  : "Los expedientes son referenciales. Las fotos muestran lugares de Ate, no cada incidencia."}
              </p>
            </aside>
          </div>
        </section>
        </div>
      </main>

      <footer className="landing-footer px-5 sm:px-8">
        <span className="font-bold tracking-tight">
          FixMyCity <span className="font-normal">· Ate</span>
        </span>
        <span>Una herramienta para cuidar el lugar que compartimos.</span>
        <span>Lima, Perú</span>
      </footer>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { Facebook, Instagram, MapPin, Music2, Twitter } from "lucide-react";
import { LogoCompleto } from "@/components/Logo";

const COLUMNAS = [
  {
    titulo: "Explorar",
    links: [
      { name: "Inicio", href: "/" },
      { name: "Mapa de reportes", href: "/reportes" },
      { name: "Cómo funciona", href: "/como-funciona" },
    ],
  },
  {
    titulo: "Vecinos",
    links: [
      { name: "Reportar un problema", href: "/ciudadano" },
      { name: "Crear cuenta", href: "/registro" },
      { name: "Mi perfil", href: "/perfil" },
    ],
  },
  {
    titulo: "Municipalidad",
    links: [{ name: "Portal municipal", href: "/municipalidad" }],
  },
];

const REDES = [
  { name: "Instagram", icon: Instagram },
  { name: "Facebook", icon: Facebook },
  { name: "TikTok", icon: Music2 },
  { name: "X (Twitter)", icon: Twitter },
];

/** Pie de página común. `children` se muestra en la franja inferior (p. ej. créditos de fotos). */
export function AppFooter({ children }: { children?: ReactNode }) {
  return (
    <footer className="bg-navy text-on-navy-muted">
      <div aria-hidden="true" className="tape h-1.5 w-full" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_2fr]">
        <div>
          <Link
            href="/"
            className="inline-flex rounded-md focus-ring"
            aria-label="FixMyCity, Municipalidad de Ate, inicio"
          >
            <LogoCompleto className="h-11 w-auto" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Una herramienta para cuidar el lugar que compartimos: reporta lo que ves en tu barrio y
            sigue cómo avanza.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm">
            <MapPin aria-hidden="true" size={15} className="text-sun" /> Ate · Lima, Perú
          </p>
          <div className="mt-6 flex items-center gap-2" aria-label="Redes sociales de FixMyCity">
            {REDES.map(({ name, icon: Icon }) => (
              <a
                key={name}
                href="#"
                aria-label={name}
                className="grid size-9 place-items-center rounded-full border border-navy-line text-on-navy-muted transition-colors duration-200 hover:border-sun hover:bg-sun hover:text-sun-ink focus-ring"
              >
                <Icon aria-hidden="true" size={16} />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Enlaces del pie de página" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNAS.map((col) => (
            <div key={col.titulo}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sun">
                {col.titulo}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="rounded text-sm transition-colors duration-200 hover:text-white focus-ring"
                    >
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-navy-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 text-xs sm:px-6">
          <span>© {new Date().getFullYear()} FixMyCity · Ate. Todos los derechos reservados.</span>
          <span>Proyecto académico · TECSUP</span>
          {children}
        </div>
      </div>
    </footer>
  );
}

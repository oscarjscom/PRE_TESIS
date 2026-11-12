import Link from "next/link";
import type { ReactNode } from "react";
import { Facebook, Instagram, MapPin, Music2, Twitter } from "lucide-react";
import { LogoCompleto } from "@/components/Logo";

const COLUMNAS = [
  {
    titulo: "Explorar",
    links: [
      { name: "Inicio", href: "/" },
      { name: "Reportes públicos", href: "/reportes" },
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
    <footer className="relative z-10 mt-auto bg-[#070b16] text-[#edf1f8]/70">
      <div className="h-1.5 w-full bg-[repeating-linear-gradient(-45deg,#ffc21a_0_14px,#070b16_14px_28px)]" />
      <div className="mx-auto grid max-w-[90rem] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_2fr] md:py-14">
        <div>
          <Link
            href="/"
            className="landing-brand rounded-md focus-ring"
            aria-label="FixMyCity, Municipalidad de Ate, inicio"
          >
            <LogoCompleto className="h-12 w-auto" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Una herramienta para cuidar el lugar que compartimos: reporta lo que ves en tu barrio y
            sigue cómo avanza.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#edf1f8]/60">
            <MapPin aria-hidden="true" size={13} className="text-[#ffc21a]" /> Ate · Lima, Perú
          </p>
          <div className="mt-6 flex items-center gap-2.5" aria-label="Redes sociales de FixMyCity">
            {REDES.map(({ name, icon: Icon }) => (
              <a
                key={name}
                href="#"
                aria-label={name}
                className="grid size-9 place-items-center rounded-full border border-[#edf1f8]/25 text-[#edf1f8]/75 transition-colors duration-200 hover:border-[#ffc21a] hover:bg-[#ffc21a] hover:text-[#070b16] focus-ring"
              >
                <Icon aria-hidden="true" size={16} />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Enlaces del pie de página" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNAS.map((col) => (
            <div key={col.titulo}>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffc21a]">
                {col.titulo}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-[#edf1f8]/75 transition-colors duration-200 hover:text-white focus-ring"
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

      <div className="border-t border-[#edf1f8]/10">
        {/* pb-20: deja libre la esquina donde flota el botón de tema (fixed, abajo a la izquierda). */}
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pb-20 pt-5 text-xs sm:px-8">
          <span>© {new Date().getFullYear()} FixMyCity · Ate. Todos los derechos reservados.</span>
          <span className="text-[#edf1f8]/55">Proyecto académico · TECSUP</span>
          {children}
        </div>
      </div>
    </footer>
  );
}

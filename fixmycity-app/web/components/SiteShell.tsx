"use client";

// Marco de las vistas públicas y del vecino: barra superior, contenido, pie de página
// y, en celular, una barra inferior de pestañas como la de una app.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  ClipboardList,
  House,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Plus,
  UserRound,
} from "lucide-react";
import { AppFooter } from "@/components/AppFooter";
import { BotonArriba } from "@/components/BotonArriba";
import { LogoTexto } from "@/components/Logo";
import { IntroMovil } from "@/components/IntroMovil";
import { PlacaUsuario } from "@/components/PlacaUsuario";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { EVENTO_SECCION, SECCIONES_EN_BARRA } from "@/components/secciones-inicio";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

// Botón con borde y sombra dura (mismo estilo para "Mis reportes", "Reportar" y "Panel municipal").
const BOTON_BARRA =
  "hidden items-center gap-2 rounded-lg border-2 border-[#1c1a17] px-4 py-2 font-bloque text-xs uppercase text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring md:inline-flex";

// La barra muestra las secciones del inicio (una sola página con scroll). Fuera del
// inicio, cada enlace lleva a su sección: /#mapa, /#preguntas, etc.
const ENLACES = SECCIONES_EN_BARRA.map((s) => ({
  id: s.id,
  name: s.corto,
  href: s.id === "inicio" ? "/" : `/#${s.id}`,
}));

const PESTANAS = [
  { name: "Inicio", href: "/", icon: House },
  { name: "Mapa", href: "/#mapa", icon: MapIcon },
  { name: "Reportar", href: "/ciudadano", icon: Plus, principal: true },
  { name: "Avisos", href: "/notificaciones", icon: Bell },
  { name: "Perfil", href: "/perfil", icon: UserRound },
];

function activa(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Globo rojo con la cantidad de reportes nuevos (no aparece si no hay ninguno). */
function Globo({ cantidad, className }: { cantidad: number; className?: string }) {
  if (cantidad <= 0) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#e2462b] px-1 font-sans text-[11px] font-bold leading-none text-white ring-2 ring-[#141311]",
        className,
      )}
    >
      {cantidad > 99 ? "99+" : cantidad}
    </span>
  );
}

function MenuCuenta() {
  const { session, logout } = useAuth();
  const { cantidad } = useReportesNuevos();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  if (!session) return null;
  const nombre = session.user.name.trim() || "Vecino";
  const inicial = nombre.charAt(0).toUpperCase() || "V";
  // Solo el primer nombre en la barra; si es muy largo se corta con "…" (el completo sale
  // al pasar el mouse y dentro del menú), así nunca empuja los demás botones.
  const primerNombre = nombre.split(/\s+/)[0];
  const verificado = session.user.identidad_verificada === "verificada";
  const municipal = session.user.role === "administrador";
  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-white/80 hover:bg-white/[0.06] hover:text-white focus-ring";

  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label={`Menú de la cuenta de ${nombre}`}
        title={nombre}
        className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 text-sm font-semibold text-white transition-colors hover:bg-white/[0.06] focus-ring"
      >
        <PlacaUsuario inicial={inicial} verificado={verificado} />
        <span className="hidden max-w-[7.5rem] truncate 2xl:inline">{primerNombre}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 text-white/60 transition-transform", abierto && "rotate-180")}
        />
      </button>
      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 animate-fade rounded-2xl border border-white/10 bg-[#1a1917] p-1.5 text-white shadow-[0_24px_50px_-16px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-center gap-3 border-b border-white/10 px-2.5 pb-3 pt-2">
            <PlacaUsuario inicial={inicial} verificado={verificado} grande />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold" title={nombre}>
                {nombre}
              </p>
              <p className="truncate text-xs text-white/50" title={session.user.email}>
                {session.user.email}
              </p>
              <span
                className={cn(
                  "mt-1 inline-block rounded-full px-2 py-px text-[10px] font-semibold",
                  municipal
                    ? "bg-white/10 text-white/80"
                    : verificado
                      ? "bg-[#4ade80]/15 text-[#4ade80]"
                      : "bg-sun/15 text-sun",
                )}
              >
                {municipal ? "Cuenta municipal" : verificado ? "Vecino verificado" : "Vecino · sin verificar"}
              </span>
            </div>
          </div>
          <div className="pt-1.5">
            <Link href="/perfil" role="menuitem" className={item} onClick={() => setAbierto(false)}>
              <UserRound aria-hidden="true" className="size-4 text-white/50" /> Mi perfil
            </Link>
            {session.user.role === "usuario" && (
              <Link href="/mis-reportes" role="menuitem" className={item} onClick={() => setAbierto(false)}>
                <ClipboardList aria-hidden="true" className="size-4 text-white/50" /> Mis reportes
                {cantidad > 0 && (
                  <span className="ml-auto rounded-full bg-[#e2462b] px-1.5 text-[11px] font-bold text-white">
                    {cantidad}
                  </span>
                )}
              </Link>
            )}
            <Link
              href="/notificaciones"
              role="menuitem"
              className={item}
              onClick={() => setAbierto(false)}
            >
              <Bell aria-hidden="true" className="size-4 text-white/50" /> Notificaciones
            </Link>
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                setAbierto(false);
                logout();
              }}
            >
              <LogOut aria-hidden="true" className="size-4 text-white/50" /> Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteShell({
  children,
  footer,
  sinPie = false,
}: {
  children: ReactNode;
  /** Contenido extra para la franja inferior del pie (créditos, etc.). */
  footer?: ReactNode;
  sinPie?: boolean;
}) {
  const pathname = usePathname();
  const { session, isAdmin, isVecino } = useAuth();
  const { cantidad: nuevos } = useReportesNuevos();
  const etiquetaMisReportes = nuevos > 0 ? `Mis reportes, ${nuevos} con novedades` : "Mis reportes";
  // Sección del inicio que está a la vista (la avisa components/capas.tsx al hacer scroll).
  const [seccion, setSeccion] = useState("");
  useEffect(() => {
    const alCambiar = (e: Event) => setSeccion((e as CustomEvent<{ id: string }>).detail?.id ?? "");
    window.addEventListener(EVENTO_SECCION, alCambiar);
    return () => window.removeEventListener(EVENTO_SECCION, alCambiar);
  }, []);
  const enInicio = pathname === "/";

  return (
    <div className="flex min-h-dvh flex-col bg-canvas pb-16 text-fg md:pb-0">
      <IntroMovil />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-sun focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-sun-ink"
      >
        Saltar al contenido
      </a>

      {/* Barra superior de lado a lado (estilo strike.uno): logo de texto a la izquierda,
          secciones del inicio al centro con subrayado a mano en la activa, y acciones a la
          derecha. Va fija encima del contenido; la portada oscura llega hasta arriba. */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#141311]/95 text-on-navy">
        <div className="relative mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 rounded-md px-1 py-1 focus-ring"
            aria-label="FixMyCity, Municipalidad de Ate, inicio"
          >
            <LogoTexto className="text-[1.6rem] sm:text-[1.75rem]" />
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden min-w-0 xl:flex xl:flex-1 xl:justify-center"
          >
            <ul className="flex items-center gap-1 xl:gap-2">
              {ENLACES.map((e) => {
                const on = enInicio && (seccion ? seccion === e.id : e.id === "inicio");
                return (
                  <li key={e.href}>
                    <Link
                      href={e.href}
                      aria-current={on ? "location" : undefined}
                      className={cn(
                        "relative block whitespace-nowrap rounded-md px-2.5 py-2 text-[12.5px] font-extrabold uppercase tracking-[0.06em] transition-colors focus-ring xl:px-3 xl:text-[13px]",
                        // La sección que se está viendo se pinta de naranja (cambia sola al bajar).
                        on ? "text-[#ff8a1f]" : "text-on-navy-muted hover:text-white",
                      )}
                    >
                      {e.name}
                      {on && (
                        <svg
                          key={seccion}
                          aria-hidden="true"
                          viewBox="0 0 100 8"
                          preserveAspectRatio="none"
                          className="trazo-a-mano absolute inset-x-2 -bottom-0.5 h-2 w-[calc(100%-1rem)] text-[#ff8a1f]/80"
                        >
                          <path
                            d="M1 5 C 12 1, 22 8, 34 4 S 58 1, 70 5 S 90 7, 99 3"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle className="size-9 border border-white/20 text-on-navy hover:border-white/40" />
            {session ? (
              <MenuCuenta />
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.06em] text-on-navy transition-colors hover:border-white/40 hover:text-white focus-ring md:inline-flex"
              >
                <LogIn aria-hidden="true" className="size-3.5" /> Ingresar
              </Link>
            )}
            {/* Los botones de acción solo aparecen con la sesión iniciada. */}
            {isVecino && (
              <>
                <Link
                  href="/mis-reportes"
                  aria-current={activa(pathname, "/mis-reportes") ? "page" : undefined}
                  aria-label={etiquetaMisReportes}
                  title={etiquetaMisReportes}
                  className={cn(BOTON_BARRA, "relative bg-sun px-3 2xl:px-4")}
                >
                  <ClipboardList aria-hidden="true" className="size-4" strokeWidth={2.6} />
                  <span className="hidden 2xl:inline">Mis reportes</span>
                  <Globo cantidad={nuevos} />
                </Link>
                {/* En celular: solo el ícono (la barra de abajo ya tiene "Reportar"). */}
                <Link
                  href="/mis-reportes"
                  aria-label={etiquetaMisReportes}
                  className="relative grid size-9 place-items-center rounded-lg border-2 border-[#1c1a17] bg-sun text-[#1c1a17] shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring md:hidden"
                >
                  <ClipboardList aria-hidden="true" className="size-4" strokeWidth={2.6} />
                  <Globo cantidad={nuevos} />
                </Link>
                <Link
                  href="/ciudadano"
                  aria-current={activa(pathname, "/ciudadano") ? "page" : undefined}
                  className={cn(BOTON_BARRA, "bg-[#4ade80]")}
                >
                  <Plus aria-hidden="true" className="size-4" strokeWidth={3} /> Reportar
                </Link>
              </>
            )}
            {isAdmin && (
              <Link href="/municipalidad" className={cn(BOTON_BARRA, "bg-[#4ade80]")}>
                <LayoutDashboard aria-hidden="true" className="size-4" /> Panel municipal
              </Link>
            )}
            {!session && (
              <Link
                href="/login"
                className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.06em] text-on-navy transition-colors hover:text-white focus-ring md:hidden"
              >
                Ingresar
              </Link>
            )}
          </div>
        </div>
      </header>

      <div id="contenido" className="flex-1 pt-16">
        {children}
      </div>

      {!sinPie && <AppFooter>{footer}</AppFooter>}

      <BotonArriba />

      <nav
        aria-label="Navegación inferior"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
          {PESTANAS.map(({ name, href, icon: Icon, principal }) => {
            const on = activa(pathname, href);
            return (
              <li key={href} className="grid">
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors focus-ring",
                    on ? "text-brand" : "text-fg-subtle",
                  )}
                >
                  {principal ? (
                    <span className="-mt-5 grid size-12 place-items-center rounded-full bg-sun text-sun-ink shadow-pop ring-4 ring-surface">
                      <Icon aria-hidden="true" className="size-6" />
                    </span>
                  ) : (
                    <Icon aria-hidden="true" className="size-[22px]" />
                  )}
                  {name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

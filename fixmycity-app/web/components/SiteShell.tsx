"use client";

// Marco de las vistas públicas y del vecino: barra superior, contenido, pie de página
// y, en celular, una barra inferior de pestañas como la de una app.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  House,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Plus,
  UserPlus,
  UserRound,
} from "lucide-react";
import { AppFooter } from "@/components/AppFooter";
import { LogoCompleto } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const ENLACES = [
  { name: "Inicio", href: "/" },
  { name: "Mapa de reportes", href: "/reportes" },
  { name: "Cómo funciona", href: "/como-funciona" },
];

const PESTANAS = [
  { name: "Inicio", href: "/", icon: House },
  { name: "Mapa", href: "/reportes", icon: MapIcon },
  { name: "Reportar", href: "/ciudadano", icon: Plus, principal: true },
  { name: "Avisos", href: "/notificaciones", icon: Bell },
  { name: "Perfil", href: "/perfil", icon: UserRound },
];

function activa(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function MenuCuenta() {
  const { session, logout } = useAuth();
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
  const inicial = session.user.name.trim().charAt(0).toUpperCase() || "V";
  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-fg hover:bg-surface-2 focus-ring";

  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-sm font-medium text-on-navy transition-colors hover:bg-white/10 focus-ring"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand-solid text-sm font-bold text-white">
          {inicial}
        </span>
        <span className="max-w-28 truncate">{session.user.name.split(" ")[0]}</span>
        <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", abierto && "rotate-180")} />
      </button>
      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade rounded-xl border border-line bg-surface p-1.5 shadow-pop"
        >
          <div className="border-b border-line px-3 pb-2.5 pt-2">
            <p className="truncate text-sm font-semibold text-fg">{session.user.name}</p>
            <p className="truncate text-xs text-fg-subtle">{session.user.email}</p>
          </div>
          <div className="pt-1.5">
            <Link href="/perfil" role="menuitem" className={item} onClick={() => setAbierto(false)}>
              <UserRound aria-hidden="true" className="size-4 text-fg-subtle" /> Mi perfil
            </Link>
            <Link
              href="/notificaciones"
              role="menuitem"
              className={item}
              onClick={() => setAbierto(false)}
            >
              <Bell aria-hidden="true" className="size-4 text-fg-subtle" /> Notificaciones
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
              <LogOut aria-hidden="true" className="size-4 text-fg-subtle" /> Cerrar sesión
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
  const { session, isAdmin } = useAuth();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas pb-16 text-fg md:pb-0">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-sun focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-sun-ink"
      >
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-navy-line bg-navy/95 text-on-navy backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 rounded-md focus-ring"
            aria-label="FixMyCity, Municipalidad de Ate, inicio"
          >
            <LogoCompleto className="h-10 w-auto" />
          </Link>

          <nav aria-label="Navegación principal" className="ml-5 hidden items-center gap-1 md:flex">
            {ENLACES.map((e) => {
              const on = activa(pathname, e.href);
              return (
                <Link
                  key={e.href}
                  href={e.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-ring",
                    on ? "bg-white/12 text-white" : "text-on-navy-muted hover:bg-white/8 hover:text-white",
                  )}
                >
                  {e.name}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            {session ? (
              <MenuCuenta />
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-on-navy-muted transition-colors hover:bg-white/8 hover:text-white focus-ring md:inline-flex"
                >
                  <LogIn aria-hidden="true" className="size-4" /> Ingresar
                </Link>
                <Link
                  href="/registro"
                  className="hidden items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-ring lg:inline-flex"
                >
                  <UserPlus aria-hidden="true" className="size-4" /> Crear cuenta
                </Link>
              </>
            )}
            {isAdmin ? (
              <Button asChild variant="accent" size="sm" className="hidden md:inline-flex">
                <Link href="/municipalidad">
                  <LayoutDashboard aria-hidden="true" /> Panel municipal
                </Link>
              </Button>
            ) : (
              <Button asChild variant="accent" size="sm" className="hidden md:inline-flex">
                <Link href="/ciudadano">
                  <Plus aria-hidden="true" /> Reportar
                </Link>
              </Button>
            )}
            {!session && (
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-sm font-medium text-on-navy transition-colors hover:bg-white/10 focus-ring md:hidden"
              >
                Ingresar
              </Link>
            )}
          </div>
        </div>
      </header>

      <div id="contenido" className="flex-1">
        {children}
      </div>

      {!sinPie && <AppFooter>{footer}</AppFooter>}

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

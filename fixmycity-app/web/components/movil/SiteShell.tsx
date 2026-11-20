"use client";

// Marco de la APP DEL CELULAR (copia independiente de components/SiteShell.tsx: la web no
// usa este archivo). A diferencia de la web:
// - Arriba solo va el logo: nada de "Ingresar" ni menú de cuenta (el perfil está abajo).
// - Abajo, la barra de pestañas de la app (Inicio, Mapa, Reportar, Avisos, Perfil).
// - Sin pie de página ni secciones de la web.
// - Las pantallas privadas piden sesión: sin sesión se va al ingreso, y una cuenta
//   municipal se va a su panel. Todo con las mismas funciones de lib/auth (sin backend nuevo).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Bell, House, Map as MapIcon, Plus, UserRound } from "lucide-react";
import { IntroMovil } from "@/components/IntroMovil";
import { LogoTexto } from "@/components/Logo";
import { useRutaMovil } from "@/components/movil/ruta";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const PESTANAS = [
  { name: "Inicio", href: "/", icon: House },
  { name: "Mapa", href: "/mapa", icon: MapIcon },
  { name: "Reportar", href: "/ciudadano", icon: Plus, principal: true },
  { name: "Avisos", href: "/notificaciones", icon: Bell },
  { name: "Perfil", href: "/perfil", icon: UserRound },
];

function activa(ruta: string, href: string) {
  return href === "/" ? ruta === "/" : ruta === href || ruta.startsWith(`${href}/`);
}

/** Pantalla de espera mientras se revisa la sesión (evita que se vea un instante otra cosa). */
function Esperando() {
  return (
    <div className="grid flex-1 place-items-center py-24" role="status">
      <div className="flex flex-col items-center gap-3">
        <LogoTexto className="text-3xl" />
        <span className="text-xs text-white/50">Cargando…</span>
      </div>
    </div>
  );
}

export function SiteShell({
  children,
  publica = false,
  sinBarra = false,
}: {
  children: ReactNode;
  /** Se aceptan por compatibilidad con la web; en la app no hay pie de página. */
  footer?: ReactNode;
  sinPie?: boolean;
  /** Pantalla que se puede ver sin sesión (ingreso, registro, contraseña, detalle público). */
  publica?: boolean;
  /** Pantalla completa sin barras (ingreso y registro). */
  sinBarra?: boolean;
}) {
  const ruta = useRutaMovil();
  const router = useRouter();
  const { ready, session, isAdmin } = useAuth();
  const { cantidad: novedades } = useReportesNuevos();

  const sinSesion = !publica && ready && !session;
  const esMunicipal = !publica && ready && isAdmin;
  const esperando = !publica && (!ready || sinSesion || esMunicipal);

  useEffect(() => {
    if (sinSesion) router.replace(ruta === "/" ? "/login" : `/login?next=${encodeURIComponent(ruta)}`);
    else if (esMunicipal) router.replace("/municipalidad");
  }, [sinSesion, esMunicipal, ruta, router]);

  return (
    <div
      data-version="movil"
      className={cn(
        "zona-oscura flex min-h-dvh flex-col bg-[#0f0e0d] text-fg",
        !sinBarra && "pb-[calc(4rem+env(safe-area-inset-bottom))]",
      )}
    >
      <IntroMovil />

      {!sinBarra && (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141311]/95 pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-14 max-w-md items-center px-4">
            <Link href="/" className="inline-flex rounded-md px-1 py-1 focus-ring" aria-label="FixMyCity, inicio">
              <LogoTexto className="text-[1.5rem]" />
            </Link>
          </div>
        </header>
      )}

      <div id="contenido" className="flex flex-1 flex-col">
        {esperando ? <Esperando /> : children}
      </div>

      {!sinBarra && (
        <nav
          aria-label="Navegación de la app"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#141311]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
            {PESTANAS.map(({ name, href, icon: Icon, principal }) => {
              const on = activa(ruta, href);
              const conAviso = href === "/notificaciones" && novedades > 0;
              return (
                <li key={href} className="grid">
                  <Link
                    href={href}
                    aria-current={on ? "page" : undefined}
                    aria-label={conAviso ? `${name}, ${novedades} con novedades` : undefined}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-ring",
                      on ? "text-sun" : "text-white/55",
                    )}
                  >
                    {principal ? (
                      <span className="-mt-6 grid size-14 place-items-center rounded-full border-2 border-[#1c1a17] bg-sun text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)]">
                        <Icon aria-hidden="true" className="size-7" strokeWidth={2.6} />
                      </span>
                    ) : (
                      <span className="relative">
                        <Icon aria-hidden="true" className="size-[22px]" strokeWidth={on ? 2.5 : 2} />
                        {conAviso && (
                          <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#e2462b] px-1 text-[10px] font-bold text-white ring-2 ring-[#141311]">
                            {novedades > 9 ? "9+" : novedades}
                          </span>
                        )}
                      </span>
                    )}
                    {name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

"use client";

// INICIO DE LA APP DEL CELULAR (la web usa components/views/LandingView.tsx, la página larga
// de presentación). En la app el vecino ya entró con su cuenta, así que el inicio es su
// tablero: reportar con un toque, cómo van sus reportes, el mapa y sus últimos avisos.
// Lee los mismos datos que la web (useReports, useAuth, useReportesNuevos): sin backend nuevo.

import Link from "next/link";
import { useMemo } from "react";
import { Bell, Camera, ChevronRight, Inbox, MapPin } from "lucide-react";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { COLOR_ESTADO, MapaOscuro } from "@/components/MapaOscuro";
import { SiteShell } from "@/components/movil/SiteShell";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { useAuth } from "@/lib/auth";
import { ALL_CATEGORIES } from "@/lib/reports";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { parseStamp, useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const TARJETA = "rounded-2xl border border-white/10 bg-[#1a1917]";

function Encabezado({ titulo, href, enlace }: { titulo: string; href?: string; enlace?: string }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="text-[15px] font-bold text-white">{titulo}</h2>
      {href && (
        <Link href={href} className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-sun focus-ring">
          {enlace} <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </div>
  );
}

export function LandingView() {
  const { session } = useAuth();
  const { reports, mode } = useReports();
  const { cantidad: novedades, esNuevo } = useReportesNuevos();
  const nombre = session?.user.name.trim().split(/\s+/)[0] || "vecino";

  const mios = useMemo(
    () =>
      session
        ? reports.filter((r) => r.reporterId === session.user.id).sort((a, b) => reportTime(b) - reportTime(a))
        : [],
    [reports, session],
  );
  const enCurso = mios.filter((r) => r.status === "Recibido" || r.status === "En proceso").length;
  const resueltos = mios.filter((r) => r.status === "Resuelto").length;

  // Últimos avisos: los cambios de estado de sus reportes (igual que la pantalla Avisos).
  const avisos = useMemo(
    () =>
      mios
        .flatMap((r) => (r.history ?? []).map((h, i) => ({ key: `${r.id}-${i}`, r, estado: h.status, fecha: h.date, t: parseStamp(h.date)?.getTime() ?? 0 })))
        .sort((a, b) => b.t - a.t)
        .slice(0, 3),
    [mios],
  );

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md space-y-6 px-4 pb-8 pt-5">
        {/* Saludo */}
        <section>
          <p className="text-sm text-white/55">Hola, {nombre}</p>
          <h1 className="text-[26px] font-extrabold leading-tight text-white">¿Qué viste hoy en tu barrio?</h1>
        </section>

        {/* Acción principal */}
        <Link
          href="/ciudadano"
          className="flex items-center gap-4 rounded-3xl border-2 border-[#1c1a17] bg-sun p-5 text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#1c1a17] text-sun">
            <Camera aria-hidden="true" className="size-7" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold leading-tight">Reportar un problema</span>
            <span className="mt-0.5 block text-[13px] font-medium text-[#1c1a17]/75">
              Foto, ubicación y listo. Menos de un minuto.
            </span>
          </span>
          <ChevronRight aria-hidden="true" className="size-6 shrink-0" />
        </Link>

        {/* Mis reportes en números */}
        <section aria-label="Tus reportes">
          <Encabezado titulo="Tus reportes" href="/mis-reportes" enlace="Ver todos" />
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { n: mios.length, t: "Enviados", c: "#f3f1ed" },
              { n: enCurso, t: "En curso", c: COLOR_ESTADO["En proceso"] },
              { n: resueltos, t: "Resueltos", c: COLOR_ESTADO.Resuelto },
            ].map((s) => (
              <Link key={s.t} href="/mis-reportes" className={cn(TARJETA, "px-3 py-3.5 focus-ring")}>
                <span className="block font-display text-3xl font-extrabold leading-none" style={{ color: s.c }}>
                  {mode === "cargando" ? "–" : s.n}
                </span>
                <span className="mt-1.5 block text-xs font-medium text-white/60">{s.t}</span>
              </Link>
            ))}
          </div>
          {novedades > 0 && (
            <Link
              href="/mis-reportes"
              className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#e2462b]/40 bg-[#e2462b]/10 px-3.5 py-2.5 text-sm font-semibold text-[#ff8a7a] focus-ring"
            >
              <span className="size-2 rounded-full bg-[#e2462b]" />
              {novedades} {novedades === 1 ? "reporte tiene" : "reportes tienen"} novedades
              <ChevronRight aria-hidden="true" className="ml-auto size-4" />
            </Link>
          )}
        </section>

        {/* Mapa: vista previa; al tocarla se abre el mapa completo */}
        <section aria-label="Mapa de reportes">
          <Encabezado titulo="Reportes en Ate" href="/mapa" enlace="Abrir mapa" />
          <Link href="/mapa" className="relative block overflow-hidden rounded-2xl border border-white/10 focus-ring">
            <div className="pointer-events-none">
              <MapaOscuro
                reportes={reports}
                punto={null}
                seleccionado={null}
                onSeleccionar={() => undefined}
                claseMapa="h-48"
                idPropio={session?.user.id ?? null}
              />
            </div>
            <span className="absolute bottom-3 right-3 z-[600] inline-flex items-center gap-1.5 rounded-full border-2 border-[#1c1a17] bg-sun px-3 py-1.5 text-xs font-bold text-[#1c1a17]">
              <MapPin aria-hidden="true" className="size-3.5" /> Ver cerca de mí
            </span>
          </Link>
        </section>

        {/* Últimos avisos */}
        <section aria-label="Últimos avisos">
          <Encabezado titulo="Últimos avisos" href="/notificaciones" enlace="Ver avisos" />
          {avisos.length === 0 ? (
            <p className={cn(TARJETA, "flex items-center gap-3 px-4 py-4 text-sm text-white/60")}>
              <Bell aria-hidden="true" className="size-5 shrink-0 text-white/40" />
              Cuando la municipalidad avance tus reportes, te avisamos aquí.
            </p>
          ) : (
            <ul className={cn(TARJETA, "divide-y divide-white/10")}>
              {avisos.map((a) => (
                <li key={a.key}>
                  <Link href={`/reporte/${a.r.id}`} className="flex items-center gap-3 px-4 py-3 focus-ring">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: COLOR_ESTADO[a.estado] }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">
                        {a.estado === "Recibido" ? "Recibimos tu reporte" : `Tu reporte está ${a.estado.toLowerCase()}`}
                      </span>
                      <span className="block truncate text-xs text-white/50">
                        {a.r.address} · {a.fecha}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Reportes recientes */}
        <section aria-label="Reportes recientes">
          <Encabezado titulo="Tus últimos reportes" href={mios.length > 3 ? "/mis-reportes" : undefined} enlace="Ver todos" />
          {mios.length === 0 ? (
            <div className={cn(TARJETA, "px-4 py-5 text-center")}>
              <Inbox aria-hidden="true" className="mx-auto size-7 text-white/40" />
              <p className="mt-2 text-sm text-white/60">
                {mode === "cargando" ? "Cargando tus reportes…" : "Aún no tienes reportes. Tu primer aviso ayuda a todo el barrio."}
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {mios.slice(0, 3).map((r) => {
                const Icono = CATEGORIAS[r.category].icon;
                return (
                  <li key={r.id}>
                    <Link href={`/reporte/${r.id}`} className={cn(TARJETA, "flex items-center gap-3 px-3.5 py-3 focus-ring")}>
                      <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                        <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
                        {esNuevo(r) && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-[#e2462b] ring-2 ring-[#1a1917]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">{r.address}</span>
                        <span className="block truncate text-xs text-white/50">
                          {NOMBRE_CORTO[r.category]} · {r.timeAgo}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-white/80">
                        <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[r.status] }} />
                        {r.status}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Qué se puede reportar: atajos */}
        <section aria-label="Qué puedes reportar">
          <Encabezado titulo="¿Qué puedes reportar?" />
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {ALL_CATEGORIES.map((c) => {
              const Icono = CATEGORIAS[c].icon;
              return (
                <li key={c} className="shrink-0">
                  <Link
                    href="/ciudadano"
                    className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] py-2 pl-2 pr-3.5 text-sm font-semibold text-white/85 focus-ring"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                      <Icono aria-hidden="true" className="size-4" />
                    </span>
                    {NOMBRE_CORTO[c]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </SiteShell>
  );
}

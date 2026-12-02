"use client";

// COPIA PARA EL CELULAR de components/views/NotificacionesView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

// Notificaciones con la estética oscura de FixMyCity, en dos pestañas:
// - "De mis reportes": cada cambio de estado de los reportes del vecino (igual que antes:
//   sale del historial de cada reporte, sin nada nuevo del backend).
// - "De FixMyCity": avisos generales (mantenimiento, novedades). Vienen de la API (GET /api/avisos);
//   el personal los publica desde la sección "Avisos" del panel.

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BellOff,
  CheckCheck,
  CircleCheckBig,
  Clock,
  Eye,
  Route,
  Hammer,
  Inbox,
  LogIn,
  Megaphone,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { TIPOS_AVISO_REPORTE, useAvisosFixMyCity, type TipoAvisoFixMyCity } from "@/components/avisos";
import { DataNotice } from "@/components/DataNotice";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { SiteShell } from "@/components/movil/SiteShell";
import { BOTON_SOL } from "@/components/ui/boton-sol";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { ENTIDADES, type EntidadResponsable, type Report, type ReportCategory, type ReportStatus } from "@/lib/reports";
import { parseStamp, useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const problemLabel: Record<ReportCategory, string> = {
  Bache: "bache",
  Vereda: "vereda dañada",
  Basura: "acumulación de basura",
  Alumbrado: "alumbrado público",
  Escalón: "escalón en mal estado",
  "Fuga de agua": "fuga de agua",
  Otro: "incidencia",
};

const statusCopy: Record<ReportStatus, { title: string; icono: LucideIcon; body: (r: Report) => string }> = {
  Recibido: {
    title: "Reporte recibido",
    icono: Inbox,
    body: (r) => `Registramos tu reporte de ${problemLabel[r.category]} en ${r.address}. La municipalidad lo revisará pronto.`,
  },
  "En proceso": {
    title: "La municipalidad está atendiendo tu reporte",
    icono: Hammer,
    body: (r) =>
      `Revisaron tu reporte de ${problemLabel[r.category]} en ${r.address} y ya lo están atendiendo.`,
  },
  Resuelto: {
    title: "Reporte resuelto",
    icono: CircleCheckBig,
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} fue marcado como resuelto. ¡Gracias por avisar!`,
  },
  Vencido: {
    title: "Plazo de atención superado",
    icono: Clock,
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} superó el plazo de atención y sigue pendiente.`,
  },
};

function copiaDerivado(entidad: EntidadResponsable) {
  return {
    title: `Tu reporte fue derivado a ${ENTIDADES[entidad]}`,
    icono: Route,
    body: (r: Report) =>
      `La municipalidad envió tu reporte de ${problemLabel[r.category]} en ${r.address} a ${ENTIDADES[entidad]}, que es la entidad que lo atiende.`,
  };
}

const COPY_VISTO = {
  title: "La municipalidad vio tu reporte",
  icono: Eye,
  body: (r: Report) =>
    `El personal municipal ya abrió tu reporte de ${problemLabel[r.category]} en ${r.address} y lo está revisando.`,
};

const ICONO_AVISO: Record<TipoAvisoFixMyCity, LucideIcon> = {
  mantenimiento: Wrench,
  novedad: Megaphone,
  importante: Megaphone,
};

interface Notice {
  key: string;
  report: Report;
  /** Aviso "La municipalidad vio tu reporte": no es un cambio de estado. */
  visto?: boolean;
  /** Aviso "Tu reporte fue derivado a …": tampoco es un cambio de estado. */
  derivado?: EntidadResponsable;
  status: ReportStatus;
  date: string;
  time: Date | null;
  note?: string | undefined;
}

function groupLabel(time: Date | null, now: Date) {
  if (!time) return "Anteriores";
  const days = Math.floor((now.getTime() - time.getTime()) / 864e5);
  if (time.toDateString() === now.toDateString()) return "Hoy";
  if (days < 7) return "Esta semana";
  return "Anteriores";
}

const ICONO_TIPO: Record<keyof typeof TIPOS_AVISO_REPORTE, LucideIcon> = {
  recibido: Inbox,
  visto: Eye,
  en_proceso: Hammer,
  resuelto: CircleCheckBig,
  vencido: Clock,
};

export function NotificacionesView() {
  const { reports, mode } = useReports();
  const { avisos: avisosFmc, estado: estadoAvisos, recargar: recargarAvisos } = useAvisosFixMyCity();
  const { session, isVecino } = useAuth();
  const [readKeys, setReadKeys] = useState<Set<string>>(new Set());
  const [pestana, setPestana] = useState<"reportes" | "fixmycity">("reportes");

  const needsLogin = mode === "api" && !isVecino;

  // Con la API conectada, cada vecino ve solo los avisos de sus propios reportes.
  const own = useMemo(
    () =>
      mode === "api"
        ? session
          ? reports.filter((r) => r.reporterId === session.user.id)
          : []
        : reports,
    [mode, session, reports],
  );

  const notices = useMemo<Notice[]>(() => {
    const list: Notice[] = own.flatMap((report) => [
      ...(report.history ?? []).map((h, i) => ({
        key: `${report.id}-${i}`,
        report,
        status: h.status,
        date: h.date,
        time: parseStamp(h.date),
        note: h.note,
      })),
      ...(report.vistoAt
        ? [
            {
              key: `${report.id}-visto`,
              report,
              visto: true,
              status: report.status,
              date: report.vistoAt,
              time: parseStamp(report.vistoAt),
            },
          ]
        : []),
      ...(report.derivadoAt && report.entidadResponsable && report.entidadResponsable !== "municipalidad"
        ? [
            {
              key: `${report.id}-derivado`,
              report,
              derivado: report.entidadResponsable,
              status: report.status,
              date: report.derivadoAt,
              time: parseStamp(report.derivadoAt),
            },
          ]
        : []),
    ]);
    return list.sort((a, b) => (b.time?.getTime() ?? 0) - (a.time?.getTime() ?? 0));
  }, [own]);

  // Los tres avisos más recientes se muestran como no leídos.
  const unread = new Set(
    notices
      .slice(0, 3)
      .map((n) => n.key)
      .filter((k) => !readKeys.has(k)),
  );

  const groups = useMemo(() => {
    const now = new Date();
    const map = new Map<string, Notice[]>();
    notices.forEach((n) => {
      const label = groupLabel(n.time, now);
      map.set(label, [...(map.get(label) ?? []), n]);
    });
    return [...map.entries()];
  }, [notices]);

  const pestanas = [
    { id: "reportes" as const, label: "De mis reportes", cantidad: unread.size },
    { id: "fixmycity" as const, label: "De FixMyCity", cantidad: avisosFmc.length },
  ];

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <h1 className="text-[28px] font-extrabold leading-tight sm:text-[32px]">Notificaciones</h1>
        <p className="mb-5 mt-1.5 text-[15px] text-fg-muted">
          Te avisamos cuando tus reportes avanzan y cuando haya novedades de FixMyCity.
        </p>

        <DataNotice />

        <div className="zona-oscura overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]">
          {/* Pestañas */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#161513] px-4 py-3 sm:px-6">
            <div role="tablist" aria-label="Tipo de notificaciones" className="flex gap-1.5">
              {pestanas.map((p) => {
                const on = pestana === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls={`panel-${p.id}`}
                    onClick={() => setPestana(p.id)}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-ring",
                      on ? "border-sun bg-sun text-[#1c1a17]" : "border-white/12 text-white/75 hover:text-white",
                    )}
                  >
                    {p.label}
                    {p.cantidad > 0 && (
                      <span
                        className={cn(
                          "grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold",
                          on ? "bg-[#1c1a17] text-sun" : "bg-[#e2462b] text-white",
                        )}
                      >
                        {p.cantidad}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {pestana === "reportes" && unread.size > 0 && (
              <button
                type="button"
                onClick={() => setReadKeys(new Set(notices.map((n) => n.key)))}
                className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm font-semibold text-white/70 hover:text-white focus-ring"
              >
                <CheckCheck aria-hidden="true" className="size-4" /> Marcar como leídas
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row">
            {/* Lista */}
            <div
              id={`panel-${pestana}`}
              role="tabpanel"
              className="min-w-0 flex-1 px-4 py-5 sm:px-6"
            >
              {pestana === "reportes" ? (
                needsLogin ? (
                  <EmptyState icon={LogIn} title="Inicia sesión para ver tus avisos">
                    <p>Aquí aparecerán los cambios de estado de tus reportes.</p>
                    <Button asChild size="sm" className={`mt-4 ${BOTON_SOL}`}>
                      <Link href="/login?next=/notificaciones">Iniciar sesión</Link>
                    </Button>
                  </EmptyState>
                ) : notices.length === 0 ? (
                  <EmptyState icon={BellOff} title={mode === "cargando" ? "Cargando avisos…" : "Sin notificaciones"}>
                    {mode !== "cargando" && "Te avisaremos aquí cuando tus reportes cambien de estado."}
                  </EmptyState>
                ) : (
                  groups.map(([label, items]) => (
                    <section key={label} className="mb-7 last:mb-0" aria-labelledby={`grupo-${label}`}>
                      <h2
                        id={`grupo-${label}`}
                        className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50"
                      >
                        {label}
                      </h2>
                      <ul className="space-y-2.5">
                        {items.map((n) => {
                          const copy = n.derivado ? copiaDerivado(n.derivado) : n.visto ? COPY_VISTO : statusCopy[n.status];
                          const isUnread = unread.has(n.key);
                          const Categoria = CATEGORIAS[n.report.category].icon;
                          return (
                            <li key={n.key}>
                              <Link
                                href={`/reporte/${n.report.id}`}
                                onClick={() => setReadKeys((s) => new Set(s).add(n.key))}
                                className={cn(
                                  "relative flex gap-3.5 rounded-2xl border p-4 transition-colors duration-200 focus-ring",
                                  isUnread
                                    ? "border-[#e2462b]/50 bg-[#e2462b]/[0.06] hover:bg-[#e2462b]/[0.1]"
                                    : "border-white/10 bg-[#1a1917] hover:bg-white/[0.05]",
                                )}
                              >
                                <span className="relative shrink-0">
                                  <span
                                    className="grid size-11 place-items-center rounded-xl text-[#1c1a17]"
                                    style={{ background: n.visto || n.derivado ? "#cfc9bd" : COLOR_ESTADO[n.status] }}
                                  >
                                    <copy.icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
                                  </span>
                                  <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#1a1917]">
                                    <Categoria aria-hidden="true" className="size-3" strokeWidth={2.4} />
                                  </span>
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-start justify-between gap-3">
                                    <span className="font-semibold">{copy.title}</span>
                                    {isUnread && (
                                      <span className="shrink-0 rounded-full bg-[#e2462b] px-2 py-0.5 text-[11px] font-bold text-white">
                                        Nuevo
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-1 block text-sm leading-relaxed text-white/70">
                                    {copy.body(n.report)}
                                  </span>
                                  {!n.visto && !n.derivado && n.note && n.status !== "Vencido" && (
                                    <span className="mt-1 block text-sm text-white/70">Nota: {n.note}.</span>
                                  )}
                                  <span className="mt-2 block font-mono text-xs text-white/45">
                                    {n.report.code} · {n.date}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))
                )
              ) : estadoAvisos === "cargando" && avisosFmc.length === 0 ? (
                <EmptyState icon={Megaphone} title="Cargando avisos…" />
              ) : estadoAvisos === "error" && avisosFmc.length === 0 ? (
                <EmptyState icon={Megaphone} title="No pudimos cargar los avisos">
                  <button
                    type="button"
                    onClick={recargarAvisos}
                    className="mt-3 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:border-white/30 hover:text-white focus-ring"
                  >
                    Reintentar
                  </button>
                </EmptyState>
              ) : avisosFmc.length === 0 ? (
                <EmptyState icon={Megaphone} title="Sin avisos de FixMyCity por ahora">
                  Aquí verás los mantenimientos programados y las novedades de la plataforma.
                </EmptyState>
              ) : (
                <ul className="space-y-2.5">
                  {avisosFmc.map((a) => {
                    const Icono = ICONO_AVISO[a.tipo];
                    return (
                      <li
                        key={a.id}
                        className={cn(
                          "flex gap-3.5 rounded-2xl border p-4",
                          a.tipo === "importante" ? "border-sun/50 bg-sun/[0.06]" : "border-white/10 bg-[#1a1917]",
                        )}
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                          <Icono aria-hidden="true" className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold">{a.titulo}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-white/70">{a.mensaje}</span>
                          <span className="mt-2 block font-mono text-xs text-white/45">{a.fecha}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Qué avisos recibe el vecino */}
            <aside
              aria-labelledby="tipos-aviso"
              className="border-t border-white/10 bg-[#161513] px-4 py-5 sm:px-6 lg:w-80 lg:shrink-0 lg:border-l lg:border-t-0"
            >
              <h2 id="tipos-aviso" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                Qué te avisamos
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                {(Object.keys(TIPOS_AVISO_REPORTE) as Array<keyof typeof TIPOS_AVISO_REPORTE>).map((k) => {
                  const t = TIPOS_AVISO_REPORTE[k];
                  const Icono = ICONO_TIPO[k];
                  return (
                    <li key={k} className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-lg",
                          t.disponible ? "bg-white/10 text-white" : "bg-white/5 text-white/40",
                        )}
                      >
                        <Icono aria-hidden="true" className="size-4" />
                      </span>
                      <span className={cn("min-w-0 flex-1", !t.disponible && "text-white/50")}>{t.titulo}</span>
                      {!t.disponible && (
                        <span className="shrink-0 rounded-full border border-white/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/50">
                          Pronto
                        </span>
                      )}
                    </li>
                  );
                })}
                <li className="flex items-center gap-2.5 border-t border-white/10 pt-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sun/15 text-sun">
                    <Wrench aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">Mantenimiento y novedades de FixMyCity</span>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}

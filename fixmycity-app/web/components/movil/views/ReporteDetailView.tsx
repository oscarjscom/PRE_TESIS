"use client";

// COPIA PARA EL CELULAR de components/views/ReporteDetailView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ClipboardList,
  Home,
  Inbox,
  Map as MapIcon,
  MapPinOff,
  MessageSquareText,
  RotateCw,
  TriangleAlert,
} from "lucide-react";
import { CargaExpediente } from "@/components/CargaExpediente";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MapaPuntoOscuro } from "@/components/MapaPuntoOscuro";
import { BOTON_ESTADO, BOTON_ESTADO_SECUNDARIO, PaginaEstado } from "@/components/PaginaEstado";
import { ReportPhoto } from "@/components/ReportPhoto";
import { SiteShell } from "@/components/movil/SiteShell";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { formatStamp } from "@/lib/fechas";
import { ALL_STATUSES, type Report, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type LoadState = "buscando" | "listo" | "no-encontrado" | "error";

export function ReporteDetailView({ id }: { id: string }) {
  const { reports, mode, fetchReport } = useReports();
  const { session } = useAuth();
  const { marcarVisto } = useReportesNuevos();
  const inStore = reports.find((r) => r.id === id || r.code === id) ?? null;
  const [fetched, setFetched] = useState<Report | null>(null);
  const [state, setState] = useState<LoadState>("buscando");

  useEffect(() => {
    if (inStore) {
      setState("listo");
      return;
    }
    if (mode === "cargando") return;
    let active = true;
    setState("buscando");
    fetchReport(id)
      .then((report) => {
        if (!active) return;
        setFetched(report);
        setState(report ? "listo" : "no-encontrado");
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
    // fetchReport cambia con cada lista; basta con reaccionar al id, al modo y a si ya está.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mode, Boolean(inStore)]);

  const report = inStore ?? fetched;

  // Al abrir un reporte propio, deja de contar como novedad en "Mis reportes".
  useEffect(() => {
    if (report && session && report.reporterId === session.user.id) marcarVisto(report);
  }, [report, session, marcarVisto]);

  if (!report) {
    const loading = state === "buscando" || mode === "cargando";
    // El botón principal depende de quién lo ve: vecino con sesión, personal municipal o
    // alguien sin sesión (antes siempre decía "Volver a mis reportes").
    const rol = session?.user.role;
    const principal =
      rol === "usuario"
        ? { href: "/mis-reportes", texto: "Ir a Mis reportes", icono: ClipboardList }
        : rol === "administrador"
          ? { href: "/municipalidad", texto: "Ir a la bandeja", icono: Inbox }
          : { href: "/#mapa", texto: "Ver mapa de reportes", icono: MapIcon };
    const IconoPrincipal = principal.icono;

    return (
      <SiteShell publica>
        <main>
          {loading ? (
            <CargaExpediente />
          ) : state === "error" ? (
            <PaginaEstado
              personaje="mecanico"
              codigo="Ups"
              titulo="No pudimos cargar el expediente."
              texto="Puede ser un problema de conexión. Revisa tu internet e inténtalo de nuevo en un momento."
              className="min-h-[calc(100dvh-4rem)]"
              acciones={
                <>
                  <button type="button" onClick={() => window.location.reload()} className={BOTON_ESTADO}>
                    <RotateCw aria-hidden="true" className="size-4" /> Intentar de nuevo
                  </button>
                  <Link href="/" className={BOTON_ESTADO_SECUNDARIO}>
                    <Home aria-hidden="true" className="size-4" /> Volver al inicio
                  </Link>
                </>
              }
            />
          ) : (
            <PaginaEstado
              personaje="detective"
              codigo="404"
              titulo="No encontramos este expediente."
              texto="Revisa el enlace o el código: puede tener una letra o un número equivocado, o el reporte ya no está disponible."
              className="min-h-[calc(100dvh-4rem)]"
              acciones={
                <>
                  <Link href={principal.href} className={BOTON_ESTADO}>
                    <IconoPrincipal aria-hidden="true" className="size-4" /> {principal.texto}
                  </Link>
                  <Link href="/" className={BOTON_ESTADO_SECUNDARIO}>
                    <Home aria-hidden="true" className="size-4" /> Volver al inicio
                  </Link>
                </>
              }
            />
          )}
        </main>
      </SiteShell>
    );
  }

  const history = report.history ?? [{ status: report.status, date: report.date ?? "—" }];
  const doneMap = new Map<ReportStatus, string>();
  history.forEach((h) => doneMap.set(h.status, h.date));
  const timeline = ALL_STATUSES.filter((s) => s !== "Vencido" || doneMap.has("Vencido"));
  const fueraDeAte = report.verificacionUbicacion === "fuera_jurisdiccion";
  // Solo es "Mis reportes" si el reporte lo hizo el vecino con sesión.
  const esMio = Boolean(session && report.reporterId && report.reporterId === session.user.id);
  const Icono = CATEGORIAS[report.category].icon;
  // Fecha y hora en que se hizo el reporte.
  const creado = report.createdAt ? new Date(report.createdAt) : null;
  const fechaHora =
    creado && !Number.isNaN(creado.getTime())
      ? formatStamp(creado)
      : (history[0]?.date ?? report.date ?? "Sin fecha registrada");

  const fila = "flex items-start justify-between gap-6 px-4 py-3";

  return (
    <SiteShell publica>
      <main className="mx-auto w-full max-w-6xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <Link
          href={esMio ? "/mis-reportes" : "/#mapa"}
          className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-fg-muted hover:text-fg focus-ring"
        >
          {esMio ? "Mis reportes" : "Volver al mapa de reportes"}
        </Link>

        {/* Ventana del reporte: misma estética que la pantalla de reportar. */}
        <article
          aria-labelledby="titulo-reporte"
          className="zona-oscura mt-4 overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]"
        >
          {/* Encabezado */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#161513] px-5 py-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-4 ring-sun/25">
                <Icono aria-hidden="true" className="size-6" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-sun">{report.code}</p>
                <h1 id="titulo-reporte" className="text-2xl font-extrabold leading-tight sm:text-[28px]">
                  {report.category}
                </h1>
                <p className="truncate text-sm text-white/60">{report.address}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold">
                <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[report.status] }} />
                {report.status}
              </span>
              {report.urgency && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold",
                    report.urgency === "Alta"
                      ? "bg-bad-soft text-bad"
                      : report.urgency === "Media"
                        ? "bg-warn-soft text-warn"
                        : "bg-ok-soft text-ok",
                  )}
                >
                  Urgencia {report.urgency.toLowerCase()}
                </span>
              )}
            </div>
          </header>

          <div className="flex flex-col md:flex-row">
            {/* Panel de datos */}
            <div className="space-y-6 bg-[#161513] px-5 py-6 sm:px-6 md:w-[440px] md:shrink-0 md:border-r md:border-white/10">
              <section aria-label="Foto y descripción" className="space-y-4">
                <ReportPhoto report={report} className="aspect-video w-full" caption />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    Comentario del vecino
                  </p>
                  <blockquote className="mt-2 border-l-2 border-sun pl-4 text-[15px] leading-relaxed text-white/90">
                    {report.description?.trim() || "El vecino no dejó un comentario."}
                  </blockquote>
                </div>
              </section>

              <section aria-labelledby="seguimiento">
                <h2 id="seguimiento" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  Seguimiento
                </h2>
                <ol className="mt-4">
                  {timeline.map((s, i) => {
                    const date = doneMap.get(s);
                    const isCurrent = report.status === s;
                    const note = history.find((h) => h.status === s)?.note;
                    const ultimo = i === timeline.length - 1;
                    return (
                      <li key={s} className="grid grid-cols-[2rem_1fr] gap-x-3.5">
                        <div aria-hidden="true" className="flex flex-col items-center">
                          <span
                            className={cn(
                              "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
                              isCurrent
                                ? "bg-sun text-[#1c1a17] ring-4 ring-sun/20"
                                : date
                                  ? "bg-[#4ade80] text-[#0f2f25]"
                                  : "text-white/40 ring-1 ring-white/15",
                            )}
                          >
                            {date ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                          </span>
                          {!ultimo && (
                            <span
                              className={cn(
                                "my-1.5 min-h-5 w-0.5 flex-1 rounded-full",
                                date ? "bg-[#4ade80]/70" : "bg-white/10",
                              )}
                            />
                          )}
                        </div>
                        <div className={cn("min-w-0 pt-1", !ultimo && "pb-5")}>
                          <p className={cn("text-[15px] font-semibold", !date && "text-white/45")}>
                            {s}
                            {isCurrent && <span className="ml-2 text-xs font-semibold text-sun">Estado actual</span>}
                          </p>
                          <p className="text-xs text-white/50">{date ?? "Pendiente"}</p>
                          {note && <p className="mt-1 text-[13px] text-white/70">{note}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {report.avances && report.avances.length > 0 && (
                <section aria-labelledby="avances">
                  <h2
                    id="avances"
                    className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50"
                  >
                    <MessageSquareText aria-hidden="true" className="size-3.5 text-sun" />
                    Avances de la municipalidad
                  </h2>
                  <ul className="mt-3 space-y-3">
                    {report.avances.map((avance, i) => (
                      <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                        <p className="text-xs font-semibold text-white/50">{avance.date}</p>
                        <p className="mt-1 text-sm leading-relaxed text-white/90">{avance.note}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section aria-label="Datos del reporte">
                <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 text-sm">
                  <div className={fila}>
                    <dt className="text-white/55">Tipo</dt>
                    <dd className="flex items-center gap-1.5 text-right font-semibold">
                      <Icono aria-hidden="true" className="size-4" />
                      {NOMBRE_CORTO[report.category] === report.category
                        ? report.category
                        : `${NOMBRE_CORTO[report.category]} · ${report.category}`}
                    </dd>
                  </div>
                  <div className={fila}>
                    <dt className="text-white/55">Fecha y hora</dt>
                    <dd className="text-right font-semibold">
                      {fechaHora}
                      <span className="block text-xs font-normal text-white/50">{report.timeAgo}</span>
                    </dd>
                  </div>
                  <div className={fila}>
                    <dt className="text-white/55">Lugar</dt>
                    <dd className="text-right font-semibold">{report.address}</dd>
                  </div>
                  <div className={fila}>
                    <dt className="text-white/55">Zona</dt>
                    <dd className="text-right font-semibold">{report.zone}</dd>
                  </div>
                  {fueraDeAte && (
                    <div className={fila}>
                      <dt className="text-white/55">Verificación GPS</dt>
                      <dd className="inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn">
                        <TriangleAlert aria-hidden="true" className="size-3.5" />
                        Fuera de Ate ({report.distritoDetectado ?? "distrito no identificado"})
                      </dd>
                    </div>
                  )}
                  {report.coords && (
                    <div className={fila}>
                      <dt className="text-white/55">Coordenadas</dt>
                      <dd className="font-mono text-[13px]">
                        {report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)}
                      </dd>
                    </div>
                  )}
                  <div className={fila}>
                    <dt className="text-white/55">Reportado por</dt>
                    <dd className="text-right font-semibold">{report.reporter ?? "Vecino/a"}</dd>
                  </div>
                  {report.reasoning && (
                    <div className="px-4 py-3">
                      <dt className="text-white/55">Clasificación sugerida</dt>
                      <dd className="mt-1 leading-relaxed text-white/85">{report.reasoning}</dd>
                    </div>
                  )}
                </dl>
              </section>
            </div>

            {/* Mapa oscuro con la ubicación del reporte */}
            <section aria-label="Ubicación en el mapa" className="relative min-h-[22rem] md:min-h-0 md:flex-1">
              {report.coords ? (
                // En escritorio el mapa se queda fijo mientras se baja por el panel de datos,
                // así el pin siempre se ve (antes quedaba al medio de una columna muy alta).
                <div className="absolute inset-0 md:sticky md:inset-auto md:top-16 md:h-[min(42rem,calc(100dvh-4rem))]">
                  <MapaPuntoOscuro reporte={report} className="absolute inset-0" />
                  <p className="pointer-events-none absolute left-4 top-4 z-[500] flex items-center gap-2 rounded-full border border-white/10 bg-[#141311]/90 px-3 py-1.5 text-xs font-semibold text-white">
                    <span className="size-2 rounded-full bg-[#4ade80]" /> Ubicación del reporte
                  </p>
                </div>
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[#121212] p-6 text-center">
                  <div>
                    <MapPinOff aria-hidden="true" className="mx-auto size-8 text-white/40" />
                    <p className="mt-3 text-sm font-semibold text-white/70">Este reporte no tiene punto GPS</p>
                    <p className="mt-1 text-[13px] text-white/50">Se ubica por la dirección: {report.address}</p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}

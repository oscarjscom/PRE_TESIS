"use client";

// Analíticas del panel municipal, en tarjetas tipo dashboard: cifras con su variación, reportes
// por semana (la semana actual resaltada con rayas y su etiqueta), pendientes vs. resueltos por
// tipo, estados, zonas, un resumen en palabras y el tiempo de resolución por tipo.
// Todo se calcula con los reportes que ya trae la app: no hay llamadas nuevas al backend.
// Los gráficos son HTML y CSS (las barras crecen con transform), sin librerías de gráficos.

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { CircleCheckBig, Clock3, Inbox, MapPin, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MuniShell } from "@/components/MuniShell";
import { Callout } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { ALL_CATEGORIES, ALL_STATUSES, type Report } from "@/lib/reports";
import { parseStamp, useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const demoWeeklyTrend = [6, 9, 7, 12, 10, 15, 13, 17];

const DAY = 864e5;
const VERDE = "#4ade80";

// Tarjeta oscura del panel municipal.
const cardClass = "rounded-2xl border border-white/10 bg-[#1a1917]";

function rate(list: Report[]) {
  if (list.length === 0) return 0;
  return Math.round((list.filter((r) => r.status === "Resuelto").length / list.length) * 100);
}

function horasDeResolucion(r: Report): number | null {
  const recibido = parseStamp(r.history?.find((h) => h.status === "Recibido")?.date);
  const resuelto = parseStamp(r.history?.find((h) => h.status === "Resuelto")?.date);
  if (!recibido || !resuelto) return null;
  return (resuelto.getTime() - recibido.getTime()) / 36e5;
}

function formatoHoras(h: number) {
  if (h < 48) return `${Math.max(1, Math.round(h))} h`;
  return `${Math.round(h / 24)} d`;
}

/** Tarjeta de cifra (mismo estilo que las de la bandeja y la cola): ícono en un cuadrito,
 *  brillo suave del color, etiqueta, cifra grande y, a la derecha, su variación. */
function Kpi({
  color,
  icono: Icono,
  etiqueta,
  corta,
  periodo,
  valor,
  claseValor,
  lado,
  pie,
}: {
  color: string;
  icono: LucideIcon;
  etiqueta: string;
  /** Nombre corto para el celular (las 3 cifras van en una fila). */
  corta: string;
  periodo: string;
  valor: string;
  claseValor?: string;
  lado?: ReactNode;
  pie: ReactNode;
}) {
  return (
    <section className="group relative isolate flex min-w-0 flex-col rounded-2xl border border-white/10 p-3 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/20 sm:min-h-[10rem] sm:p-5">
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-2xl opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(120% 90% at 30% -10%, ${color}26, transparent 60%), radial-gradient(80% 70% at 85% 0%, ${color}14, transparent 70%), #1a1917`,
        }}
      />
      <div className="hidden items-start justify-between gap-3 sm:flex">
        <span
          className="grid size-10 place-items-center rounded-xl border border-white/10 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)]"
          style={{ background: `${color}1a`, color }}
        >
          <Icono aria-hidden="true" className="size-5" />
        </span>
        <span className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[11px] font-semibold text-white/55">
          {periodo}
        </span>
      </div>
      <div className="sm:mt-auto sm:pt-5">
        <p className="truncate text-[11px] font-semibold text-white/60 sm:text-[15px] sm:text-white/80"><span className="sm:hidden">{corta}</span>
          <span className="hidden sm:inline">{etiqueta}</span>
        </p>
        <div className="mt-1 flex flex-col items-start gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
          <p
            className={cn(
              "font-display text-[24px] font-extrabold leading-none tabular-nums text-white sm:text-[34px]",
              claseValor,
            )}
          >
            {valor}
          </p>
          {lado}
        </div>
        <div className="mt-2 hidden text-xs text-white/40 sm:block">{pie}</div>
      </div>
    </section>
  );
}

/** Pastilla de variación (↗ +5 / ↘ -3), en verde si es bueno y en rojo si es malo. */
function Pastilla({ diff, sufijo = "", invertir = false }: { diff: number; sufijo?: string; invertir?: boolean }) {
  const sube = diff >= 0;
  const bueno = invertir ? !sube : sube;
  const Icono = sube ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums sm:px-2.5 sm:py-1 sm:text-xs",
        bueno ? "bg-[#4ade80]/15 text-[#4ade80]" : "bg-[#ff6b5b]/15 text-[#ff8a7a]",
      )}
    >
      <Icono aria-hidden="true" className="size-3.5" />
      {sube ? "+" : ""}
      {diff}
      {sufijo}
    </span>
  );
}

function Titulo({ children, detalle }: { children: string; detalle?: string }) {
  return (
    <div>
      <h2 className="text-base font-bold text-white">{children}</h2>
      {detalle && <p className="mt-0.5 text-xs text-white/45">{detalle}</p>}
    </div>
  );
}

/** Barras por semana: la última (semana actual) va con rayas y su etiqueta encima. */
function BarrasSemana({ datos }: { datos: { semana: string; total: number }[] }) {
  const [activa, setActiva] = useState<number | null>(null);
  const max = Math.max(1, ...datos.map((d) => d.total));
  const tope = Math.max(4, Math.ceil((max * 1.3) / 4) * 4);
  const elegida = activa ?? datos.length - 1;
  const d = datos[elegida];
  const anterior = elegida > 0 ? (datos[elegida - 1]?.total ?? 0) : 0;
  const cambio = d ? d.total - anterior : 0;

  return (
    <div className="mt-5 flex gap-3">
      {/* Eje */}
      <div className="flex h-44 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-white/35 sm:h-56">
        {[tope, (tope * 3) / 4, tope / 2, tope / 4, 0].map((v) => (
          <span key={v}>{Math.round(v)}</span>
        ))}
      </div>
      <div className="relative flex-1">
        {/* Líneas guía */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(11rem-1.5rem)] flex-col justify-between sm:h-[calc(14rem-1.5rem)]">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn("block border-t", i === 0 ? "border-dashed border-white/15" : "border-white/[0.06]")}
            />
          ))}
        </div>
        <ul className="relative flex h-44 items-end gap-1.5 sm:h-56 sm:gap-3" onMouseLeave={() => setActiva(null)}>
          {datos.map((x, i) => {
            const actual = i === datos.length - 1;
            const on = i === elegida;
            return (
              <li key={x.semana} className="flex h-full flex-1 flex-col items-center justify-end">
                <button
                  type="button"
                  onMouseEnter={() => setActiva(i)}
                  onFocus={() => setActiva(i)}
                  aria-label={`${x.semana}: ${x.total} reportes`}
                  className="relative flex h-[calc(100%-1.5rem)] w-full max-w-14 items-end focus-ring"
                >
                  {on && (
                    <span
                      className="absolute bottom-[calc(var(--h)+10px)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#0f0e0d] px-2.5 py-1.5 text-left shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]"
                      style={{ "--h": `${(x.total / tope) * 100}%` } as CSSProperties}
                    >
                      <span className="block text-[10px] text-white/45">
                        {x.semana}
                        {actual ? " · esta semana" : ""}
                      </span>
                      <span className="flex items-center gap-1.5 text-[13px] font-bold text-white">
                        {x.total} reportes
                        {i > 0 && (
                          <span
                            className={cn(
                              "rounded px-1 text-[10px]",
                              cambio >= 0 ? "bg-[#4ade80]/15 text-[#4ade80]" : "bg-[#ff6b5b]/15 text-[#ff8a7a]",
                            )}
                          >
                            {cambio >= 0 ? "+" : ""}
                            {cambio}
                          </span>
                        )}
                      </span>
                    </span>
                  )}
                  <span
                    className={cn(
                      "muni-barra block w-full rounded-t-xl rounded-b-md transition-colors duration-300",
                      actual ? "muni-rayas bg-sun" : on ? "bg-sun/70" : "bg-sun/25 hover:bg-sun/45",
                    )}
                    style={
                      {
                        height: `${Math.max((x.total / tope) * 100, x.total > 0 ? 3 : 1.5)}%`,
                        "--i": i,
                      } as CSSProperties
                    }
                  />
                </button>
                <span className={cn("mt-2 h-4 text-[11px] font-semibold", on ? "text-white" : "text-white/40")}>
                  {x.semana}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Pendientes (izquierda) vs. resueltos (derecha) por tipo de problema. */
function Divergentes({
  filas,
}: {
  filas: { categoria: (typeof ALL_CATEGORIES)[number]; pendientes: number; resueltos: number }[];
}) {
  const max = Math.max(1, ...filas.flatMap((f) => [f.pendientes, f.resueltos]));
  return (
    <div className="mt-5">
      <ul className="space-y-3">
        {filas.map((f, i) => (
          <li key={f.categoria} className="grid grid-cols-[4.5rem_1fr] items-center gap-3 text-xs">
            <span className="truncate text-white/60">{NOMBRE_CORTO[f.categoria]}</span>
            <span className="grid grid-cols-2 items-center">
              <span className="flex justify-end border-r border-white/15 pr-0.5">
                <span
                  className={cn(
                    "muni-relleno flex h-5 min-w-0 items-center justify-start rounded-l-full bg-sun/85 text-[10px] font-bold text-[#1c1a17]",
                    f.pendientes > 0 && "pl-2",
                  )}
                  style={
                    { width: `${(f.pendientes / max) * 100}%`, transformOrigin: "right", "--i": i } as CSSProperties
                  }
                >
                  {f.pendientes > 0 && f.pendientes}
                </span>
              </span>
              <span className="flex pl-0.5">
                <span
                  className={cn(
                    "muni-relleno flex h-5 min-w-0 items-center justify-end rounded-r-full text-[10px] font-bold text-[#0f2f25]",
                    f.resueltos > 0 && "pr-2",
                  )}
                  style={{ width: `${(f.resueltos / max) * 100}%`, background: VERDE, "--i": i } as CSSProperties}
                >
                  {f.resueltos > 0 && f.resueltos}
                </span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AnaliticasView() {
  const { reports, mode } = useReports();
  const live = mode === "api";

  const semanas = useMemo(() => {
    if (!live) return demoWeeklyTrend.map((total, i) => ({ semana: `S${i + 1}`, total }));
    const now = Date.now();
    return Array.from({ length: 8 }, (_, i) => {
      const start = now - (8 - i) * 7 * DAY;
      const end = start + 7 * DAY;
      return {
        semana: `S${i + 1}`,
        total: reports.filter((r) => {
          const t = reportTime(r);
          return t >= start && t < end;
        }).length,
      };
    });
  }, [live, reports]);

  const porZona = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r.zone, (counts.get(r.zone) ?? 0) + 1));
    return [...counts.entries()].map(([zona, total]) => ({ zona, total })).sort((a, b) => b.total - a.total);
  }, [reports]);

  const tiempos = useMemo(
    () =>
      ALL_CATEGORIES.map((category) => {
        const horas = reports
          .filter((r) => r.category === category && r.status === "Resuelto")
          .map(horasDeResolucion)
          .filter((h): h is number => h !== null);
        return {
          category,
          promedio: horas.length ? horas.reduce((a, b) => a + b, 0) / horas.length : null,
          muestra: horas.length,
        };
      }),
    [reports],
  );

  const promedioGeneral = useMemo(() => {
    const horas = reports
      .filter((r) => r.status === "Resuelto")
      .map(horasDeResolucion)
      .filter((h): h is number => h !== null);
    return { valor: horas.length ? horas.reduce((a, b) => a + b, 0) / horas.length : null, muestra: horas.length };
  }, [reports]);

  const periodo = useMemo(() => {
    if (!live) {
      const total = reports.length;
      const tasa = rate(reports);
      return { total, tasa, prevTotal: Math.max(1, total - 2), prevTasa: Math.max(0, tasa - 8) };
    }
    const now = Date.now();
    const actual = reports.filter((r) => reportTime(r) >= now - 30 * DAY);
    const previo = reports.filter((r) => {
      const t = reportTime(r);
      return t >= now - 60 * DAY && t < now - 30 * DAY;
    });
    return { total: actual.length, tasa: rate(actual), prevTotal: previo.length, prevTasa: rate(previo) };
  }, [live, reports]);

  const porEstado = ALL_STATUSES.map((estado) => ({
    estado,
    total: reports.filter((r) => r.status === estado).length,
  }));
  const porTipo = ALL_CATEGORIES.map((categoria) => ({
    categoria,
    pendientes: reports.filter((r) => r.category === categoria && r.status !== "Resuelto").length,
    resueltos: reports.filter((r) => r.category === categoria && r.status === "Resuelto").length,
  }))
    .filter((f) => f.pendientes + f.resueltos > 0)
    .sort((a, b) => b.pendientes + b.resueltos - (a.pendientes + a.resueltos));

  // Resumen en palabras (se calcula, no lo escribe una IA).
  const masComun = porTipo[0];
  const estaSemana = semanas[semanas.length - 1]?.total ?? 0;
  const semanaPasada = semanas[semanas.length - 2]?.total ?? 0;
  const resueltosTotal = porEstado.find((e) => e.estado === "Resuelto")?.total ?? 0;
  const maxZona = Math.max(1, ...porZona.map((z) => z.total));

  return (
    <MuniShell
      title="Analíticas"
      description="Cómo evolucionan los reportes del distrito y qué tan rápido se resuelven."
    >
      {!live && (
        <Callout tone="neutral" className="mb-5">
          Indicadores calculados sobre registros de ejemplo; no representan estadísticas reales de la Municipalidad de
          Ate.
        </Callout>
      )}

      <div className="muni-escalon grid gap-3 sm:gap-4 xl:grid-cols-12">
        {/* Cifras: en una fila también en el celular */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 xl:col-span-12">
          <Kpi
            color="#f3f1ed"
            icono={Inbox}
            etiqueta="Reportes recibidos"
          corta="Recibidos"
            periodo={live ? "Últimos 30 días" : "Este periodo"}
            valor={periodo.total.toLocaleString("es-PE")}
            lado={<Pastilla diff={periodo.total - periodo.prevTotal} invertir />}
            pie="Frente a los 30 días anteriores"
          />
          <Kpi
            color="#ffc21a"
            icono={CircleCheckBig}
            etiqueta="Tasa de resolución"
          corta="Resueltos"
            periodo="Resueltos / total"
            valor={`${periodo.tasa}%`}
            claseValor="text-sun"
            lado={<Pastilla diff={periodo.tasa - periodo.prevTasa} sufijo=" pp" />}
            pie="Puntos porcentuales frente al periodo anterior"
          />
          <Kpi
            color="#4ade80"
            icono={Clock3}
            etiqueta="Tiempo promedio"
          corta="Demora"
            periodo="Hasta resolver"
            valor={promedioGeneral.valor !== null ? formatoHoras(promedioGeneral.valor) : "—"}
            pie={
              promedioGeneral.muestra > 0
                ? `Sobre ${promedioGeneral.muestra} caso${promedioGeneral.muestra === 1 ? "" : "s"} resuelto${promedioGeneral.muestra === 1 ? "" : "s"}`
                : "Aún no hay casos resueltos con historial"
            }
          />
        </div>

        {/* Reportes por semana */}
        <section className={cn(cardClass, "p-4 sm:p-5 xl:col-span-7")} aria-label="Reportes por semana">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <Titulo detalle="Últimas 8 semanas · la actual va resaltada">Reportes por semana</Titulo>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-white/60">
              {semanas.reduce((a, b) => a + b.total, 0)} en total
            </span>
          </div>
          <BarrasSemana datos={semanas} />
        </section>

        {/* Pendientes vs. resueltos */}
        <section className={cn(cardClass, "p-4 sm:p-5 xl:col-span-5")} aria-label="Pendientes y resueltos por tipo">
          <Titulo detalle="Cuántos siguen abiertos y cuántos ya se cerraron">Avance por tipo de problema</Titulo>
          <p className="mt-3 flex gap-4 text-xs text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-sun" /> Pendientes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: VERDE }} /> Resueltos
            </span>
          </p>
          {porTipo.length > 0 ? (
            <Divergentes filas={porTipo} />
          ) : (
            <p className="mt-6 text-sm text-white/45">Todavía no hay reportes.</p>
          )}
        </section>

        {/* Estados */}
        <section className={cn(cardClass, "p-4 sm:p-5 xl:col-span-4")} aria-labelledby="por-estado">
          <h2 id="por-estado" className="text-base font-bold text-white">
            Reportes por estado
          </h2>
          {reports.length > 0 && (
            <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
              {porEstado.map((e, i) =>
                e.total > 0 ? (
                  <span
                    key={e.estado}
                    className="muni-relleno rounded-full"
                    style={
                      {
                        width: `${(e.total / reports.length) * 100}%`,
                        background: COLOR_ESTADO[e.estado],
                        "--i": i,
                      } as CSSProperties
                    }
                  />
                ) : null,
              )}
            </div>
          )}
          <ul className="mt-5 space-y-3">
            {porEstado.map((e) => (
              <li key={e.estado} className="flex items-center gap-2.5 text-sm">
                <span className="size-2.5 rounded-full" style={{ background: COLOR_ESTADO[e.estado] }} />
                <span className="flex-1 text-white/70">{e.estado}</span>
                <span className="text-xs text-white/40">
                  {reports.length ? Math.round((e.total / reports.length) * 100) : 0}%
                </span>
                <span className="w-7 text-right font-mono font-semibold text-white">{e.total}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Zonas */}
        <section className={cn(cardClass, "p-4 sm:p-5 xl:col-span-4")} aria-label="Reportes por zona">
          <h2 className="text-base font-bold text-white">Reportes por zona</h2>
          <ul className="mt-4 space-y-3">
            {porZona.slice(0, 6).map((z, i) => (
              <li key={z.zona} className="text-sm">
                <span className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-3.5 text-white/40" />
                  <span className="flex-1 truncate text-white/75">{z.zona}</span>
                  <span className="font-mono font-semibold text-white">{z.total}</span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                  <span
                    className="muni-relleno block h-full rounded-full bg-sun"
                    style={{ width: `${(z.total / maxZona) * 100}%`, "--i": i } as CSSProperties}
                  />
                </span>
              </li>
            ))}
            {porZona.length === 0 && <li className="text-sm text-white/45">Todavía no hay reportes.</li>}
          </ul>
        </section>

        {/* Resumen de la semana (se calcula con los reportes; no lo escribe una IA) */}
        <section className={cn(cardClass, "flex flex-col p-4 sm:p-5 xl:col-span-4")} aria-labelledby="esta-semana">
          <h2 id="esta-semana" className="text-base font-bold text-white">
            Esta semana
          </h2>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-[44px] font-extrabold leading-none tabular-nums text-white">
              {estaSemana}
            </span>
            <span className="text-sm text-white/55">
              reporte{estaSemana === 1 ? "" : "s"} nuevo{estaSemana === 1 ? "" : "s"}
            </span>
          </p>
          <p className="mt-1 text-xs text-white/40">
            {estaSemana - semanaPasada === 0
              ? "Igual que la semana pasada"
              : `${estaSemana > semanaPasada ? "+" : ""}${estaSemana - semanaPasada} frente a la semana pasada (${semanaPasada})`}
          </p>
          <dl className="mt-auto divide-y divide-white/[0.07] border-t border-white/[0.07] pt-1 text-[13px]">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-white/50">Lo más reportado</dt>
              <dd className="font-semibold text-white">
                {masComun ? `${NOMBRE_CORTO[masComun.categoria]} · ${masComun.pendientes + masComun.resueltos}` : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-white/50">Zona con más casos</dt>
              <dd className="font-semibold text-white">
                {porZona[0] ? `${porZona[0].zona} · ${porZona[0].total}` : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-white/50">Resueltos en total</dt>
              <dd className="font-semibold text-white">
                {resueltosTotal} de {reports.length}
              </dd>
            </div>
          </dl>
        </section>

        {/* Tiempo por tipo */}
        <section className={cn(cardClass, "p-4 sm:p-5 xl:col-span-12")} aria-label="Tiempo de resolución por categoría">
          <Titulo detalle="Promedio desde que llega el reporte hasta que se marca resuelto">
            Tiempo de resolución por tipo
          </Titulo>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-3 2xl:grid-cols-6">
            {tiempos.map(({ category, promedio, muestra }) => {
              const Icono = CATEGORIAS[category].icon;
              return (
                <li
                  key={category}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-3"
                >
                  <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] sm:grid">
                    <Icono aria-hidden="true" className="size-4" strokeWidth={2.3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{NOMBRE_CORTO[category]}</span>
                    <span className="block text-[11px] text-white/40">
                      {muestra} resuelto{muestra === 1 ? "" : "s"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "font-display text-lg font-extrabold",
                      promedio !== null ? "text-sun" : "text-white/30",
                    )}
                  >
                    {promedio !== null ? formatoHoras(promedio) : "—"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </MuniShell>
  );
}

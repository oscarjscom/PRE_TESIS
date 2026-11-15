"use client";

import { useMemo } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MuniShell } from "@/components/MuniShell";
import { Badge, Callout } from "@/components/ui/kit";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { ALL_CATEGORIES, ALL_STATUSES, type Report } from "@/lib/reports";
import { parseStamp, useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const demoWeeklyTrend = [
  { week: "S1", reportes: 6 },
  { week: "S2", reportes: 9 },
  { week: "S3", reportes: 7 },
  { week: "S4", reportes: 12 },
  { week: "S5", reportes: 10 },
  { week: "S6", reportes: 15 },
  { week: "S7", reportes: 13 },
  { week: "S8", reportes: 17 },
];

const DAY = 864e5;

// Tarjeta oscura del panel municipal y color de los gráficos (amarillo de la marca).
const cardClass = "rounded-2xl border border-white/10 bg-[#1a1917]";
const SOL = "#ffc21a";

function rate(list: Report[]) {
  if (list.length === 0) return 0;
  return Math.round((list.filter((r) => r.status === "Resuelto").length / list.length) * 100);
}

// Los colores salen de las variables del tema, así los gráficos sirven en claro y oscuro.
const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  fontSize: 13,
  color: "var(--fg)",
  boxShadow: "0 10px 28px -16px rgb(28 26 23 / 0.3)",
};
const ejes = { stroke: "var(--fg-subtle)", fontSize: 12, tickLine: false, axisLine: false } as const;

function Tendencia({ diff, sufijo }: { diff: number; sufijo: string }) {
  const sube = diff >= 0;
  const Icono = sube ? TrendingUp : TrendingDown;
  return (
    <Badge tone={sube ? "ok" : "bad"}>
      <Icono aria-hidden="true" className="size-3.5" />
      {sube ? "+" : ""}
      {diff}
      {sufijo}
    </Badge>
  );
}

export function AnaliticasView() {
  const { reports, mode } = useReports();
  const live = mode === "api";

  const weeklyTrend = useMemo(() => {
    if (!live) return demoWeeklyTrend;
    const now = Date.now();
    return Array.from({ length: 8 }, (_, i) => {
      const start = now - (8 - i) * 7 * DAY;
      const end = start + 7 * DAY;
      return {
        week: `S${i + 1}`,
        reportes: reports.filter((r) => {
          const t = reportTime(r);
          return t >= start && t < end;
        }).length,
      };
    });
  }, [live, reports]);

  const byZone = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r.zone, (counts.get(r.zone) ?? 0) + 1));
    return [...counts.entries()].map(([zone, total]) => ({ zone, total }));
  }, [reports]);

  const avgResolutionByCategory = useMemo(() => {
    return ALL_CATEGORIES.map((category) => {
      const resolved = reports.filter((r) => r.category === category && r.status === "Resuelto");
      const hoursList = resolved
        .map((r) => {
          const recibido = parseStamp(r.history?.find((h) => h.status === "Recibido")?.date);
          const resueltoDate = parseStamp(r.history?.find((h) => h.status === "Resuelto")?.date);
          if (!recibido || !resueltoDate) return null;
          return (resueltoDate.getTime() - recibido.getTime()) / 36e5;
        })
        .filter((h): h is number => h !== null);
      const avgHours = hoursList.length
        ? hoursList.reduce((a, b) => a + b, 0) / hoursList.length
        : null;
      return { category, avgHours, sample: hoursList.length };
    });
  }, [reports]);

  const period = useMemo(() => {
    if (!live) {
      const total = reports.length;
      const resolutionRate = rate(reports);
      return {
        total,
        resolutionRate,
        prevTotal: Math.max(1, total - 2),
        prevRate: Math.max(0, resolutionRate - 8),
      };
    }
    const now = Date.now();
    const current = reports.filter((r) => reportTime(r) >= now - 30 * DAY);
    const previous = reports.filter((r) => {
      const t = reportTime(r);
      return t >= now - 60 * DAY && t < now - 30 * DAY;
    });
    return {
      total: current.length,
      resolutionRate: rate(current),
      prevTotal: previous.length,
      prevRate: rate(previous),
    };
  }, [live, reports]);

  const { total, resolutionRate, prevTotal, prevRate } = period;

  // Resúmenes simples con los mismos reportes (solo lectura).
  const porEstado = ALL_STATUSES.map((estado) => ({
    estado,
    total: reports.filter((r) => r.status === estado).length,
  }));
  const porTipo = ALL_CATEGORIES.map((categoria) => ({
    categoria,
    total: reports.filter((r) => r.category === categoria).length,
  })).sort((a, b) => b.total - a.total);

  return (
    <MuniShell
      title="Analíticas"
      description="Cómo evolucionan los reportes del distrito y qué tan rápido se resuelven."
    >
      <Callout tone="neutral" className="mb-5">
        {live
          ? "Indicadores calculados con los reportes registrados. El tiempo de resolución necesita el historial de estados, que la API todavía no entrega."
          : "Indicadores calculados sobre registros de ejemplo; no representan estadísticas reales de la Municipalidad de Ate."}
      </Callout>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className={cn(cardClass, "p-5")}>
          <p className="text-sm text-fg-muted">
            {live ? "Reportes de los últimos 30 días" : "Reportes de este periodo"}
          </p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <p className="font-display text-4xl font-extrabold leading-none text-white">{total}</p>
            <Tendencia diff={total - prevTotal} sufijo=" vs. periodo anterior" />
          </div>
        </section>
        <section className={cn(cardClass, "p-5")}>
          <p className="text-sm text-fg-muted">Tasa de resolución</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <p className="font-display text-4xl font-extrabold leading-none text-sun">{resolutionRate}%</p>
            <Tendencia diff={resolutionRate - prevRate} sufijo=" pp vs. periodo anterior" />
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={cn(cardClass, "p-5")} aria-labelledby="por-estado">
          <h2 id="por-estado" className="text-base font-bold">
            Reportes por estado
          </h2>
          {reports.length > 0 && (
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              {porEstado.map((e) =>
                e.total > 0 ? (
                  <span
                    key={e.estado}
                    style={{ width: `${(e.total / reports.length) * 100}%`, background: COLOR_ESTADO[e.estado] }}
                  />
                ) : null,
              )}
            </div>
          )}
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {porEstado.map((e) => (
              <li key={e.estado} className="flex items-center gap-2 text-sm">
                <span className="size-2.5 rounded-full" style={{ background: COLOR_ESTADO[e.estado] }} />
                <span className="flex-1 text-white/75">{e.estado}</span>
                <span className="font-mono font-semibold text-white">{e.total}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(cardClass, "p-5")} aria-labelledby="por-tipo">
          <h2 id="por-tipo" className="text-base font-bold">
            Reportes por tipo de problema
          </h2>
          <ul className="mt-4 space-y-2.5">
            {porTipo.map(({ categoria, total: n }) => {
              const Icono = CATEGORIAS[categoria].icon;
              const max = Math.max(1, ...porTipo.map((t) => t.total));
              return (
                <li key={categoria} className="flex items-center gap-3 text-sm">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                    <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                  </span>
                  <span className="w-20 shrink-0 text-white/75">{NOMBRE_CORTO[categoria]}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <span className="block h-full rounded-full bg-sun" style={{ width: `${(n / max) * 100}%` }} />
                  </span>
                  <span className="w-6 text-right font-mono font-semibold text-white">{n}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <section className={cn(cardClass, "p-5 xl:col-span-7")} aria-label="Reportes por semana">
          <h2 className="text-base font-bold">Reportes por semana</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrend} margin={{ left: -22, right: 8, top: 6, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="week" {...ejes} />
                <YAxis allowDecimals={false} {...ejes} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--fg)" }} />
                <Line
                  type="monotone"
                  dataKey="reportes"
                  stroke={SOL}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: SOL, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  animationDuration={600}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={cn(cardClass, "p-5 xl:col-span-5")} aria-label="Reportes por zona">
          <h2 className="text-base font-bold">Reportes por zona</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byZone} margin={{ left: -22, right: 8, top: 6, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="zone" interval={0} {...ejes} fontSize={11} />
                <YAxis allowDecimals={false} {...ejes} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "var(--fg)" }}
                  cursor={{ fill: "var(--surface-2)" }}
                />
                <Bar dataKey="total" fill={SOL} radius={[6, 6, 0, 0]} maxBarSize={48} animationDuration={600} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className={cn(cardClass, "mt-4 px-5 py-4")} aria-label="Tiempo de resolución por categoría">
        <h2 className="text-base font-bold">Tiempo promedio de resolución por categoría</h2>
        <ul className="mt-2 divide-y divide-line">
          {avgResolutionByCategory.map(({ category, avgHours, sample }) => {
            const Icono = CATEGORIAS[category].icon;
            return (
              <li key={category} className="flex items-center gap-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                  <Icono aria-hidden="true" className="size-4" strokeWidth={2.3} />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold">{category}</span>
                <span className="text-xs text-fg-subtle">
                  {sample} resuelto{sample === 1 ? "" : "s"}
                </span>
                <Badge tone={avgHours !== null ? "brand" : "neutral"}>
                  {avgHours !== null ? `${Math.round(avgHours)} h` : "Sin datos"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </section>
    </MuniShell>
  );
}

"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { Backdrop } from "@/components/ui/backdrop";
import { useMemo } from "react";
import { LogOut, TrendingDown, TrendingUp } from "lucide-react";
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
import { AccessRequired } from "@/components/AccessRequired";
import { DataNotice } from "@/components/DataNotice";
import { reportTime } from "@/lib/fechas";
import { useMunicipalAccess } from "@/lib/municipal";
import { parseStamp, useReports } from "@/lib/reports-store";
import { ALL_CATEGORIES, type Report } from "@/lib/reports";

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

function rate(list: Report[]) {
  if (list.length === 0) return 0;
  return Math.round((list.filter((r) => r.status === "Resuelto").length / list.length) * 100);
}

const tooltipStyle = {
  background: "#17171A",
  border: "1px solid rgba(244,240,230,0.15)",
  borderRadius: 8,
  fontSize: 12,
};
// Recharts no trae un color de texto por defecto para el valor (solo para el
// título vía labelStyle): sin esto, "total : 1" se queda en su gris oscuro de
// fábrica, casi invisible sobre el fondo oscuro de tooltipStyle, en los dos temas.
const tooltipItemStyle = { color: "#F4F0E6" };
// Resalte al pasar el mouse sobre una barra: el gris/blanco por defecto de
// Recharts se ve fuera de lugar; se reemplaza por un tono sutil del tema.
const tooltipCursorStyle = { fill: "rgba(244,240,230,0.12)" };

export function AnaliticasView() {
  const { reports, mode } = useReports();
  const { checking, allowed, exit } = useMunicipalAccess();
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

  if (checking) return <div className="min-h-screen bg-steel" />;
  if (!allowed) return <AccessRequired what="las analíticas" />;

  const { total, resolutionRate, prevTotal, prevRate } = period;
  const totalDiff = total - prevTotal;

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-steel text-paper">
      <Backdrop word="DATOS" accent={4} shapes={6} />
      <AppNav
        links={[
          { name: "Panel municipal", href: "/municipalidad" },
          { name: "Cola de prioridad", href: "/cola-prioridad" },
          { name: "Ciudadano", href: "/ciudadano" },
          { name: "Configuración", href: "/configuracion" },
        ]}
        actions={[{ name: "Cerrar sesión", icon: LogOut, onClick: exit }]}
      />

      <main className="page-content px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <header className="mb-8 flex items-end justify-between gap-6 border-b-2 border-paper/20 pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-light">(04)</span>
            <div>
              <p className="font-mono text-[10px] uppercase text-paper/75">Métricas</p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Analíticas</h1>
            </div>
          </div>
          <p className="hidden font-mono text-[10px] uppercase text-paper/75 sm:block">
            Ate, Lima · vista general
          </p>
        </header>
        <DataNotice tone="dark" />
        <p className="mb-5 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs leading-relaxed text-paper/80">
          {live
            ? "Indicadores calculados con los reportes registrados. El tiempo de resolución necesita el historial de estados, que la API todavía no entrega."
            : "Indicadores calculados sobre registros referenciales; no representan estadísticas operativas de la Municipalidad de Ate."}
        </p>

        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark">
            <p className="font-mono text-[10px] uppercase text-paper/75">
              {live ? "Reportes de los últimos 30 días" : "Reportes este periodo"}
            </p>
            <div className="mt-2 flex items-end gap-3">
              <p className="font-display text-4xl leading-none">{total}</p>
              <span
                className={`mb-1 flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  totalDiff >= 0 ? "bg-safe/20 text-safe-light" : "bg-destructive/20 text-danger-light"
                }`}
              >
                {totalDiff >= 0 ? (
                  <TrendingUp aria-hidden="true" size={13} />
                ) : (
                  <TrendingDown aria-hidden="true" size={13} />
                )}
                {totalDiff >= 0 ? "+" : ""}
                {totalDiff} vs periodo anterior
              </span>
            </div>
          </div>
          <div className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark">
            <p className="font-mono text-[10px] uppercase text-paper/75">Tasa de resolución</p>
            <div className="mt-2 flex items-end gap-3">
              <p className="font-display text-4xl leading-none">{resolutionRate}%</p>
              <span
                className={`mb-1 flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                  resolutionRate >= prevRate
                    ? "bg-safe/20 text-safe-light"
                    : "bg-destructive/20 text-danger-light"
                }`}
              >
                {resolutionRate >= prevRate ? (
                  <TrendingUp aria-hidden="true" size={13} />
                ) : (
                  <TrendingDown aria-hidden="true" size={13} />
                )}
                {resolutionRate >= prevRate ? "+" : ""}
                {resolutionRate - prevRate}pp vs periodo anterior
              </span>
            </div>
          </div>
        </div>

        <div className="mb-6 grid gap-6 xl:grid-cols-12">
          <section className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark xl:col-span-7">
            <p className="mb-4 font-mono text-[10px] uppercase text-paper/75">
              Reportes por semana
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrend} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,240,230,0.1)" />
                  <XAxis dataKey="week" stroke="rgba(244,240,230,0.5)" fontSize={11} />
                  <YAxis stroke="rgba(244,240,230,0.5)" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "#F4F0E6" }}
                    itemStyle={tooltipItemStyle}
                  />
                  <Line
                    type="monotone"
                    dataKey="reportes"
                    stroke="var(--color-signal-light)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "var(--color-signal-light)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark xl:col-span-5">
            <p className="mb-4 font-mono text-[10px] uppercase text-paper/75">Reportes por zona</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byZone} margin={{ left: -20, right: 10, top: 5, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,240,230,0.1)" />
                  <XAxis
                    dataKey="zone"
                    stroke="rgba(244,240,230,0.5)"
                    fontSize={10}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke="rgba(244,240,230,0.5)" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: "#F4F0E6" }}
                    itemStyle={tooltipItemStyle}
                    cursor={tooltipCursorStyle}
                  />
                  <Bar dataKey="total" fill="#33415C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <section className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark md:p-6">
          <p className="mb-4 font-mono text-[10px] uppercase text-paper/75">
            Tiempo promedio de resolución por categoría
          </p>
          <div className="divide-y divide-paper/10">
            {avgResolutionByCategory.map(({ category, avgHours, sample }) => (
              <div key={category} className="flex items-center justify-between gap-4 py-3">
                <p className="text-sm font-bold">{category}</p>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-paper/75">
                    {sample} resuelto{sample === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full bg-paper/10 px-3 py-1 font-mono text-xs font-semibold text-paper">
                    {avgHours !== null ? `${Math.round(avgHours)} h` : "Sin datos aún"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}

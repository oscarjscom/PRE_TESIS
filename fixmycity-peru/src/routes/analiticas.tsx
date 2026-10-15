import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, LogOut, TrendingDown, TrendingUp } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { parseStamp, useReports } from "@/lib/reports-store";
import type { ReportCategory } from "@/lib/reports";

export const Route = createFileRoute("/analiticas")({
  head: () => ({
    meta: [
      { title: "Analíticas — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Tendencia de reportes, distribución por zona y tiempo de resolución en Ate, Lima.",
      },
    ],
  }),
  component: AnaliticasPage,
});

const weeklyTrend = [
  { week: "S1", reportes: 6 },
  { week: "S2", reportes: 9 },
  { week: "S3", reportes: 7 },
  { week: "S4", reportes: 12 },
  { week: "S5", reportes: 10 },
  { week: "S6", reportes: 15 },
  { week: "S7", reportes: 13 },
  { week: "S8", reportes: 17 },
];

const categories: ReportCategory[] = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua", "Otro"];

function AnaliticasPage() {
  const { reports } = useReports();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    setAuthenticated(window.sessionStorage.getItem("fmc-municipal-session") === "active");
    setCheckingSession(false);
  }, []);

  const byZone = useMemo(() => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r.zone, (counts.get(r.zone) ?? 0) + 1));
    return [...counts.entries()].map(([zone, total]) => ({ zone, total }));
  }, [reports]);

  const avgResolutionByCategory = useMemo(() => {
    return categories.map((category) => {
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

  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "Resuelto").length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;
  const prevTotal = Math.max(1, total - 2);
  const prevRate = Math.max(0, resolutionRate - 8);

  if (checkingSession) return <div className="min-h-screen bg-steel" />;

  if (!authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 text-paper">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl">Acceso institucional requerido</h1>
          <p className="mt-2 text-sm text-paper/65">
            Inicia sesión en el panel municipal para ver las analíticas.
          </p>
          <Button asChild size="lg" className="mt-6 font-bold">
            <Link to="/municipalidad">Ir al panel municipal</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-steel text-paper">
      <nav className="sticky top-0 z-[1100] flex bg-steel/95 backdrop-blur min-h-16 items-center justify-between gap-3 border-b border-paper/15 px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal-light font-display text-sm text-signal-light">
            A
          </span>
          <span className="text-lg font-black">FixMyCity</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
          >
            <Link to="/municipalidad">
              <ArrowRight aria-hidden="true" className="rotate-180" /> Panel municipal
            </Link>
          </Button>
          <Button
            onClick={() => window.sessionStorage.removeItem("fmc-municipal-session")}
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
            aria-label="Cerrar sesión municipal"
          >
            <LogOut aria-hidden="true" /> <span className="hidden sm:inline">Cerrar sesión</span>
          </Button>
        </div>
      </nav>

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
        <p className="mb-5 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs leading-relaxed text-paper/80">
          Indicadores calculados sobre registros referenciales; no representan estadísticas
          operativas de la Municipalidad de Ate.
        </p>

        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark">
            <p className="font-mono text-[10px] uppercase text-paper/75">Reportes este periodo</p>
            <div className="mt-2 flex items-end gap-3">
              <p className="font-display text-4xl leading-none">{total}</p>
              <span className="mb-1 flex items-center gap-1 rounded-full bg-safe/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-safe-light">
                <TrendingUp aria-hidden="true" size={13} />+{total - prevTotal} vs periodo anterior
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
                    contentStyle={{
                      background: "#17171A",
                      border: "1px solid rgba(244,240,230,0.15)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#F4F0E6" }}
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
                    contentStyle={{
                      background: "#17171A",
                      border: "1px solid rgba(244,240,230,0.15)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#F4F0E6" }}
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
    </div>
  );
}

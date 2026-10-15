import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ListChecks, LogOut, ShieldAlert, UserCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportPhoto } from "@/components/ReportPhoto";
import { useReports } from "@/lib/reports-store";
import { URGENCY_CRITERIA, type Report, type ReportUrgency } from "@/lib/reports";

export const Route = createFileRoute("/cola-prioridad")({
  head: () => ({
    meta: [
      { title: "Cola de Prioridad IA — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Expedientes de Ate ordenados por prioridad orientativa para apoyar al personal municipal.",
      },
    ],
  }),
  component: ColaPrioridadPage,
});

const urgencyRank: Record<ReportUrgency, number> = { Alta: 3, Media: 2, Baja: 1 };
const statusRank: Record<Report["status"], number> = {
  Vencido: 3,
  Recibido: 2,
  "En proceso": 1,
  Resuelto: 0,
};

const urgencyBadge: Record<ReportUrgency, string> = {
  Alta: "bg-destructive/20 text-danger-light",
  Media: "bg-warning/25 text-warning-strong",
  Baja: "bg-safe/20 text-safe-light",
};

const urgencyAccent: Record<ReportUrgency, string> = {
  Alta: "border-l-destructive",
  Media: "border-l-warning",
  Baja: "border-l-safe",
};

function ColaPrioridadPage() {
  const { reports, setStatus } = useReports();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    setAuthenticated(window.sessionStorage.getItem("fmc-municipal-session") === "active");
    setCheckingSession(false);
  }, []);

  const queue = useMemo(
    () =>
      reports
        .filter((r) => r.status !== "Resuelto")
        .sort((a, b) => {
          const u = urgencyRank[b.urgency ?? "Media"] - urgencyRank[a.urgency ?? "Media"];
          if (u !== 0) return u;
          const c = (b.criteria?.length ?? 0) - (a.criteria?.length ?? 0);
          if (c !== 0) return c;
          return statusRank[b.status] - statusRank[a.status];
        }),
    [reports],
  );

  if (checkingSession) return <div className="min-h-screen bg-steel" />;

  if (!authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 text-paper">
        <div className="max-w-md text-center">
          <ShieldAlert aria-hidden="true" className="mx-auto mb-4 text-signal" size={32} />
          <h1 className="font-display text-3xl">Acceso institucional requerido</h1>
          <p className="mt-2 text-sm text-paper/65">
            Inicia sesión en el panel municipal para ver la cola de prioridad.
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
            <span className="font-mono text-xs text-signal-light">(03)</span>
            <div>
              <p className="font-mono text-[10px] uppercase text-paper/75">Triage</p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Cola de Prioridad</h1>
            </div>
          </div>
          <p className="hidden max-w-[30ch] font-mono text-[10px] uppercase leading-relaxed text-paper/75 sm:block">
            Orden orientativo según reglas de texto; requiere revisión municipal.
          </p>
        </header>

        <div className="space-y-3">
          {queue.map((r, i) => {
            const urgency = r.urgency ?? "Media";
            return (
              <div
                key={r.id}
                className={`flex flex-wrap items-center gap-4 rounded-md border-l-4 bg-ink/40 p-4 shadow-document-dark transition duration-200 hover:bg-ink/55 sm:flex-nowrap ${urgencyAccent[urgency]}`}
              >
                <span className="w-6 shrink-0 text-center font-mono text-xs text-paper/75">
                  {i + 1}
                </span>
                <ReportPhoto report={r} className="report-photo--queue" compact />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                    {r.id} · {r.category} · {r.zone}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold">{r.address}</p>
                  <p className="mt-1 truncate text-xs text-paper/75">
                    {r.description ?? "Sin descripción adicional."}
                  </p>
                  <ul
                    className="mt-2 flex flex-wrap gap-1.5"
                    aria-label="Criterios de urgencia detectados"
                  >
                    {URGENCY_CRITERIA.filter(({ key }) => r.criteria?.includes(key)).map(
                      ({ key, label }) => (
                        <li
                          key={key}
                          className="rounded-sm bg-paper/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-paper/75"
                        >
                          {label}
                        </li>
                      ),
                    )}
                    {(r.criteria?.length ?? 0) === 0 && (
                      <li className="font-mono text-[9px] uppercase text-paper/75">
                        Sin criterios de riesgo
                      </li>
                    )}
                    {r.correction && (
                      <li className="inline-flex items-center gap-1 rounded-sm bg-warning/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-warning">
                        <UserCheck aria-hidden="true" size={10} /> Corregida por personal
                      </li>
                    )}
                  </ul>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-paper/75">{r.timeAgo}</span>
                <span
                  className={`shrink-0 rounded-full font-mono font-semibold uppercase tracking-wide ${urgencyBadge[urgency]} ${
                    urgency === "Alta" ? "px-3 py-1.5 text-[11px]" : "px-2.5 py-1 text-[10px]"
                  }`}
                >
                  {urgency}
                </span>
                <span className="shrink-0 rounded-full bg-paper/10 px-2.5 py-1 font-mono text-[10px] uppercase text-paper/70">
                  {r.status}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setStatus(r.id, "En proceso")}
                  disabled={r.status === "En proceso"}
                  className="shrink-0 font-bold"
                >
                  <UserPlus aria-hidden="true" />
                  {r.status === "En proceso" ? "Asignado" : "Asignar"}
                </Button>
              </div>
            );
          })}
          {queue.length === 0 && (
            <div className="grid place-items-center rounded-lg border border-dashed border-paper/20 py-20 text-center text-paper/75">
              <ListChecks aria-hidden="true" size={32} />
              <p className="mt-3 font-bold text-paper">Cola vacía</p>
              <p className="mt-1 text-sm">No hay expedientes pendientes por asignar.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

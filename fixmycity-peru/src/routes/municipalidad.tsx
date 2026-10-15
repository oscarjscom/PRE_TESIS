import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Inbox,
  LogIn,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiClassificationPanel } from "@/components/AiClassificationPanel";
import { ReportPhoto } from "@/components/ReportPhoto";
import { useReports } from "@/lib/reports-store";
import { ALL_STATUSES, type ReportCategory, type ReportStatus } from "@/lib/reports";

export const Route = createFileRoute("/municipalidad")({
  head: () => ({
    meta: [
      { title: "Panel Municipalidad — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Panel de incidencias de la Municipalidad de Ate: expedientes, zonas, prioridades, estados y métricas de resolución.",
      },
      { property: "og:title", content: "Panel Municipalidad — FixMyCity Ate" },
      {
        property: "og:description",
        content: "Gestiona expedientes vecinales por zona, prioridad y estado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MunicipalidadPage,
});

const filters: Array<"Todas" | ReportCategory> = [
  "Todas",
  "Bache",
  "Vereda",
  "Escalón",
  "Alumbrado",
  "Basura",
  "Fuga de agua",
  "Otro",
];

const badgeStyle: Record<ReportStatus, string> = {
  Recibido: "bg-signal/25 text-signal-light",
  "En proceso": "bg-paper/15 text-paper",
  Resuelto: "bg-safe/30 text-safe-light",
  Vencido: "bg-destructive/25 text-danger-light",
};

function MunicipalidadPage() {
  const { reports, setStatus } = useReports();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todas");
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    setAuthenticated(window.sessionStorage.getItem("fmc-municipal-session") === "active");
    setCheckingSession(false);
  }, []);

  const visible = useMemo(
    () => reports.filter((report) => filter === "Todas" || report.category === filter),
    [filter, reports],
  );
  const selected = reports.find((report) => report.id === selectedId) ?? visible[0];

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.sessionStorage.setItem("fmc-municipal-session", "active");
    setAuthenticated(true);
  }

  function handleLogout() {
    window.sessionStorage.removeItem("fmc-municipal-session");
    setAuthenticated(false);
  }

  if (checkingSession) return <div className="min-h-screen bg-ink" />;

  if (!authenticated) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-4 py-12 text-paper">
        <div className="absolute inset-x-0 top-0 h-1 bg-signal" />
        <div className="w-full max-w-md animate-fmc-up">
          <Link to="/" className="mb-10 inline-flex items-center gap-3 focus-ring">
            <span className="grid size-9 place-items-center rounded-full border-2 border-signal font-display text-signal">
              A
            </span>
            <span className="text-xl font-black">FixMyCity</span>
          </Link>
          <div className="rounded-lg border border-paper/15 bg-steel/40 p-6 shadow-document md:p-8">
            <div className="mb-8 flex size-12 items-center justify-center rounded-md bg-signal text-primary-foreground">
              <ShieldCheck aria-hidden="true" size={24} />
            </div>
            <p className="font-mono text-[10px] uppercase text-paper/75">Acceso institucional</p>
            <h1 className="mt-2 font-display text-5xl leading-none">Municipalidad</h1>
            <p className="mt-3 text-sm leading-6 text-paper/70">
              Ingresa tus credenciales para gestionar los expedientes de Ate.
            </p>
            <p className="mt-3 rounded-md border border-signal-light/30 bg-signal/10 px-3 py-2 text-xs leading-5 text-paper/80">
              El acceso institucional aún no está configurado. No ingreses credenciales reales ni
              datos personales.
            </p>
            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Correo institucional</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nombre@muniate.gob.pe"
                  className="h-12 w-full rounded-md border border-paper/25 bg-ink/50 px-4 text-paper outline-none transition duration-200 placeholder:text-paper/60 focus:border-signal focus:ring-2 focus:ring-signal/30"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Contraseña</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-12 w-full rounded-md border border-paper/25 bg-ink/50 px-4 text-paper outline-none transition duration-200 placeholder:text-paper/60 focus:border-signal focus:ring-2 focus:ring-signal/30"
                />
              </label>
              <Button type="submit" size="lg" className="mt-2 h-12 w-full font-bold">
                Entrar al panel <LogIn aria-hidden="true" />
              </Button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  const open = reports.filter((report) => report.status !== "Resuelto").length;
  const resolved = reports.filter((report) => report.status === "Resuelto").length;
  const overdue = reports.filter((report) => report.status === "Vencido").length;
  const urgent = reports.filter((report) => report.urgency === "Alta").length;

  return (
    <div className="min-h-screen bg-steel text-paper">
      <nav className="sticky top-0 z-[1100] flex bg-steel/95 backdrop-blur min-h-16 items-center justify-between gap-3 border-b border-paper/15 px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal-light font-display text-sm text-signal-light">
            A
          </span>
          <span className="text-lg font-black">FixMyCity</span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
          >
            <Link to="/cola-prioridad">Cola de prioridad</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
          >
            <Link to="/analiticas">Analíticas</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden text-paper hover:bg-paper/10 hover:text-paper sm:inline-flex"
          >
            <Link to="/ciudadano">
              Ciudadano <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
          >
            <Link to="/configuracion" aria-label="Configuración">
              <Settings aria-hidden="true" />{" "}
              <span className="hidden sm:inline">Configuración</span>
            </Link>
          </Button>
          <Button
            onClick={handleLogout}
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
            <span className="font-mono text-xs text-signal-light">(02)</span>
            <div>
              <p className="font-mono text-[10px] uppercase text-paper/75">Vista</p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Municipalidad</h1>
            </div>
          </div>
          <p className="hidden font-mono text-[10px] uppercase text-paper/75 sm:block">
            Centro de control · Ate
          </p>
        </header>
        <p className="mb-5 text-xs text-paper/70">
          Los expedientes y estados mostrados son referenciales. Las imágenes de Ate aportan
          contexto y no documentan cada incidencia.
        </p>

        <section aria-label="Indicadores" className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Abiertos", value: open, icon: Inbox },
            { label: "Resueltos", value: resolved, icon: CheckCircle2 },
            { label: "Vencidos", value: overdue, icon: Clock3 },
            { label: "Urgencia alta", value: urgent, icon: ShieldCheck },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-md border border-paper/10 bg-ink/40 p-4 shadow-document-dark"
            >
              <div className="mb-4 flex items-center justify-between text-paper/75">
                <p className="font-mono text-[9px] uppercase">{label}</p>
                <Icon aria-hidden="true" size={16} />
              </div>
              <p className="font-display text-4xl leading-none">{value}</p>
            </div>
          ))}
        </section>

        <div
          className="mb-5 flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Filtrar por categoría"
        >
          {filters.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={item === filter ? "default" : "ghost"}
              onClick={() => setFilter(item)}
              aria-pressed={item === filter}
              className={
                item === filter
                  ? "shrink-0"
                  : "shrink-0 bg-paper/10 text-paper hover:bg-paper/20 hover:text-paper"
              }
            >
              {item === "Bache" ? "Baches" : item === "Vereda" ? "Veredas" : item}
            </Button>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <section
            className="min-w-0 rounded-lg border border-paper/10 bg-ink/40 p-4 shadow-document-dark md:p-5 xl:col-span-7"
            aria-label="Expedientes"
          >
            <div className="hidden grid-cols-[minmax(0,1fr)_9rem_7rem] items-center gap-4 border-b border-paper/10 pb-3 font-mono text-[10px] uppercase text-paper/75 sm:grid">
              <span>Expediente</span>
              <span>Zona</span>
              <span>Estado</span>
            </div>
            <div className="divide-y divide-paper/10">
              {visible.map((report) => (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => setSelectedId(report.id)}
                  className={`grid w-full gap-2 rounded-sm px-2 py-4 text-left outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-signal sm:grid-cols-[minmax(0,1fr)_9rem_7rem] sm:items-center sm:gap-4 ${report.id === selected?.id ? "bg-paper/10" : "hover:bg-paper/5"}`}
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                      {report.id} · {report.category}
                      {report.correction && (
                        <UserCheck
                          aria-label="Clasificación corregida por personal"
                          className="shrink-0 text-warning"
                          size={14}
                        />
                      )}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] text-paper/75">
                      {report.address}
                    </p>
                  </div>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-paper/70">
                    <MapPin aria-hidden="true" size={13} />
                    {report.zone}
                  </span>
                  <span
                    className={`w-fit rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${badgeStyle[report.status]}`}
                  >
                    {report.status}
                  </span>
                </button>
              ))}
              {visible.length === 0 && (
                <div className="grid place-items-center py-16 text-center text-paper/75">
                  <Inbox aria-hidden="true" size={32} />
                  <p className="mt-3 font-bold text-paper">Sin expedientes</p>
                  <p className="mt-1 text-sm">No hay reportes en esta categoría.</p>
                </div>
              )}
            </div>
          </section>

          {selected ? (
            <aside
              className="overflow-hidden rounded-lg bg-paper text-ink shadow-document xl:col-span-5"
              aria-label={`Detalle de ${selected.id}`}
            >
              <div className="relative p-5 md:p-6">
                <div className="mb-4 flex items-start justify-between gap-4 pr-20">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-ink/65">
                      Expediente {selected.id}
                    </p>
                    <h2 className="mt-1 text-xl font-bold">{selected.address}</h2>
                  </div>
                </div>
                <div
                  key={`${selected.id}-${selected.status}`}
                  className="absolute right-5 top-6 rotate-[-8deg] rounded-md border-2 border-signal px-2.5 py-1 font-display text-lg text-signal-strong animate-fmc-stamp"
                >
                  {selected.status.toUpperCase()}
                </div>
                <ReportPhoto
                  report={selected}
                  className="report-photo--wide report-photo--municipal"
                  creditLink
                />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-ink/65">Reportado por</p>
                    <p className="mt-1 font-semibold">{selected.reporter ?? "Vecino/a"}</p>
                  </div>
                  <div>
                    <p className="text-ink/65">Fecha</p>
                    <p className="mt-1 font-mono text-xs">{selected.date ?? "—"}</p>
                  </div>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-5">
                  <p className="mb-3 font-mono text-[10px] uppercase text-ink/65">Cambiar estado</p>
                  <div
                    className="grid grid-cols-2 gap-2"
                    role="group"
                    aria-label="Estado del expediente"
                  >
                    {ALL_STATUSES.map((status) => (
                      <Button
                        key={status}
                        type="button"
                        size="sm"
                        variant={status === selected.status ? "default" : "outline"}
                        onClick={() => setStatus(selected.id, status)}
                        aria-pressed={status === selected.status}
                        className="transition duration-200"
                      >
                        {status}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <AiClassificationPanel key={selected.id} report={selected} />
            </aside>
          ) : (
            <aside className="grid min-h-72 place-items-center rounded-lg border border-paper/10 bg-ink/40 p-8 text-center text-paper/75 xl:col-span-5">
              <div>
                <Inbox aria-hidden="true" className="mx-auto" size={32} />
                <p className="mt-3 font-bold text-paper">Selecciona un expediente</p>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}

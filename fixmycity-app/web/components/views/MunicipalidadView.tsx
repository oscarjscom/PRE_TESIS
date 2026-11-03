"use client";

import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Clock3, Inbox, LogIn, LogOut, MapPin, ShieldCheck, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiClassificationPanel } from "@/components/AiClassificationPanel";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { DataNotice } from "@/components/DataNotice";
import { ReportPhoto } from "@/components/ReportPhoto";
import { useAuth } from "@/lib/auth";
import { useMunicipalAccess } from "@/lib/municipal";
import { cn } from "@/lib/utils";
import { useReports } from "@/lib/reports-store";
import { ALL_STATUSES, type ReportCategory, type ReportStatus } from "@/lib/reports";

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

const inputClass =
  "h-12 w-full rounded-md border border-paper/25 bg-ink/50 px-4 text-paper outline-none transition duration-200 placeholder:text-paper/60 focus:border-signal focus:ring-2 focus:ring-signal/30";

function MunicipalLogin({ onDemo }: { onDemo: () => void }) {
  const { login } = useAuth();
  const { mode } = useReports();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, "administrador");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-ink px-4 py-12 text-paper">
      <Backdrop word="ATE" accent={2} shapes={6} />
      <div className="absolute inset-x-0 top-0 h-1 bg-signal" />
      <div className="w-full max-w-md animate-fmc-up">
        <Link href="/" className="mb-10 inline-flex items-center gap-3 focus-ring">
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
          {mode === "demo" ? (
            <p className="mt-3 rounded-md border border-signal-light/30 bg-signal/10 px-3 py-2 text-xs leading-5 text-paper/80">
              Sin conexión con la API: puedes revisar el panel en modo demostración, con
              expedientes de ejemplo.
            </p>
          ) : (
            <p className="mt-3 rounded-md border border-signal-light/30 bg-signal/10 px-3 py-2 text-xs leading-5 text-paper/80">
              Usa la cuenta institucional asignada por el administrador del sistema.
            </p>
          )}
          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Correo institucional</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@muniate.gob.pe"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Contraseña</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </label>
            {error && (
              <p
                role="alert"
                className="rounded-md border border-danger-light/50 bg-destructive/15 px-3 py-2 text-sm text-paper"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={loading || mode === "cargando"}
              className="mt-2 h-12 w-full font-bold"
            >
              {loading ? "Verificando…" : "Entrar al panel"}
              {!loading && <LogIn aria-hidden="true" />}
            </Button>
            {mode === "demo" && (
              <Button
                type="button"
                size="lg"
                variant="ghost"
                onClick={onDemo}
                className="h-12 w-full text-paper hover:bg-paper/10 hover:text-paper"
              >
                Entrar en modo demostración
              </Button>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

export function MunicipalidadView() {
  const { reports, setStatus, mode } = useReports();
  const { checking, allowed, exit, enterDemo } = useMunicipalAccess();
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todas");
  const [selectedId, setSelectedId] = useState("");
  const [savingStatus, setSavingStatus] = useState<ReportStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const visible = useMemo(
    () => reports.filter((report) => filter === "Todas" || report.category === filter),
    [filter, reports],
  );
  const selected = reports.find((report) => report.id === selectedId) ?? visible[0];

  async function changeStatus(id: string, status: ReportStatus) {
    setSavingStatus(status);
    setStatusError(null);
    try {
      await setStatus(id, status);
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "No se pudo cambiar el estado.");
    } finally {
      setSavingStatus(null);
    }
  }

  if (checking) return <div className="min-h-screen bg-ink" />;
  if (!allowed) return <MunicipalLogin onDemo={enterDemo} />;

  const open = reports.filter((report) => report.status !== "Resuelto").length;
  const resolved = reports.filter((report) => report.status === "Resuelto").length;
  const overdue = reports.filter((report) => report.status === "Vencido").length;
  const urgent = reports.filter((report) => report.urgency === "Alta").length;

  return (
    <div className="relative isolate min-h-screen bg-steel text-paper">
      <Backdrop word="CONTROL" accent={0} shapes={6} />
      <AppNav
        links={[
          { name: "Cola de prioridad", href: "/cola-prioridad" },
          { name: "Analíticas", href: "/analiticas" },
          { name: "Ciudadano", href: "/ciudadano" },
          { name: "Configuración", href: "/configuracion" },
        ]}
        actions={[{ name: "Cerrar sesión", icon: LogOut, onClick: exit }]}
      />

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
        <DataNotice tone="dark" />
        <p className="mb-5 text-xs text-paper/70">
          {mode === "api"
            ? "Las imágenes de referencia de Ate aportan contexto y no documentan cada incidencia."
            : "Los expedientes y estados mostrados son referenciales. Las imágenes de Ate aportan contexto y no documentan cada incidencia."}
        </p>

        <section aria-label="Indicadores" className="mb-8">
          <BentoGrid className="max-w-none grid-cols-2 gap-3 md:auto-rows-[9.5rem] md:grid-cols-3">
            {[
              {
                label: "Abiertos",
                value: open,
                icon: Inbox,
                hint: "Expedientes que todavía no están resueltos.",
                span: "col-span-2",
              },
              {
                label: "Urgencia alta",
                value: urgent,
                icon: ShieldCheck,
                hint: "Los que conviene atender primero.",
                span: "",
              },
              {
                label: "Resueltos",
                value: resolved,
                icon: CheckCircle2,
                hint: "Atendidos y cerrados.",
                span: "",
              },
              {
                label: "Vencidos",
                value: overdue,
                icon: Clock3,
                hint: "Superaron el plazo de atención.",
                span: "col-span-2",
              },
            ].map(({ label, value, icon: Icon, hint, span }) => (
              <BentoGridItem
                key={label}
                className={cn(
                  "rounded-md border-paper/10 bg-ink/40 shadow-document-dark hover:shadow-document-dark",
                  span,
                )}
                titleClassName="my-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-paper/85"
                descriptionClassName="text-paper/75"
                header={<p className="font-display text-5xl leading-none">{value}</p>}
                icon={<Icon aria-hidden="true" size={18} className="text-signal-light" />}
                title={label}
                description={hint}
              />
            ))}
          </BentoGrid>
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
                  onClick={() => {
                    setSelectedId(report.id);
                    setStatusError(null);
                  }}
                  className={`grid w-full gap-2 rounded-sm px-2 py-4 text-left outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-signal sm:grid-cols-[minmax(0,1fr)_9rem_7rem] sm:items-center sm:gap-4 ${report.id === selected?.id ? "bg-paper/10" : "hover:bg-paper/5"}`}
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-bold">
                      {report.code} · {report.category}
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
              aria-label={`Detalle de ${selected.code}`}
            >
              <div className="relative p-5 md:p-6">
                <div className="mb-4 flex items-start justify-between gap-4 pr-20">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-ink/65">
                      Expediente {selected.code}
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
                        onClick={() => void changeStatus(selected.id, status)}
                        disabled={savingStatus !== null}
                        aria-pressed={status === selected.status}
                        className="transition duration-200"
                      >
                        {savingStatus === status ? "Guardando…" : status}
                      </Button>
                    ))}
                  </div>
                  {statusError && (
                    <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
                      {statusError}
                    </p>
                  )}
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

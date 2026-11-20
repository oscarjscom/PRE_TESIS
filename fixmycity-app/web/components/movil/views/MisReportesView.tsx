"use client";

// COPIA PARA EL CELULAR de components/views/MisReportesView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

// "Mis reportes": todos los reportes del vecino en una página aparte (antes estaban debajo
// del formulario de reportar y la lista crecía sin fin). Tiene búsqueda, filtro por estado
// y muestra los reportes de 12 en 12 para que no se ponga pesada con muchos reportes.
// Usa los mismos datos que antes (useReports + la sesión): no cambia nada del backend.

import Link from "next/link";
import { useMemo, useState } from "react";
import { Inbox, LogIn, Plus, Search, SearchX } from "lucide-react";
import { ReportPhoto } from "@/components/ReportPhoto";
import { SiteShell } from "@/components/movil/SiteShell";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { BOTON_SOL } from "@/components/ui/boton-sol";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, StatusBadge, cardClass, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { ALL_STATUSES, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const POR_PAGINA = 12;

export function MisReportesView() {
  const { reports, mode } = useReports();
  const { session, isVecino, isAdmin } = useAuth();
  const { esNuevo, cantidad } = useReportesNuevos();

  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<ReportStatus | "Todos">("Todos");
  const [mostrar, setMostrar] = useState(POR_PAGINA);

  // Mismo criterio que tenía la lista de la pantalla de reportar: con la API conectada y
  // sesión de vecino, solo sus reportes; en modo demostración, los reportes guardados.
  const propios = mode === "api" && isVecino && session ? session.user.id : null;
  const necesitaCuenta = mode === "api" && !isVecino;

  const mios = useMemo(
    () =>
      (propios ? reports.filter((r) => r.reporterId === propios) : necesitaCuenta ? [] : reports)
        .slice()
        .sort((a, b) => reportTime(b) - reportTime(a)),
    [reports, propios, necesitaCuenta],
  );

  const conteo = useMemo(() => {
    const c: Record<ReportStatus | "Todos", number> = {
      Todos: mios.length,
      Recibido: 0,
      "En proceso": 0,
      Resuelto: 0,
      Vencido: 0,
    };
    mios.forEach((r) => (c[r.status] += 1));
    return c;
  }, [mios]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return mios.filter(
      (r) =>
        (estado === "Todos" || r.status === estado) &&
        (!q ||
          r.address.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.description ?? "").toLowerCase().includes(q)),
    );
  }, [mios, estado, busqueda]);

  const visibles = filtrados.slice(0, mostrar);
  const restantes = filtrados.length - visibles.length;

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader
          eyebrow="Vecinos de Ate"
          title="Mis reportes"
          description="Todos los problemas que reportaste y en qué estado está cada uno. Toca uno para ver su seguimiento."
          actions={
            !necesitaCuenta && (
              <Button asChild className={BOTON_SOL}>
                <Link href="/ciudadano">
                  <Plus aria-hidden="true" /> Nuevo reporte
                </Link>
              </Button>
            )
          }
        />

        {necesitaCuenta ? (
          <EmptyState icon={LogIn} title={isAdmin ? "Esta vista es para vecinos" : "Inicia sesión para ver tus reportes"}>
            {isAdmin ? (
              "Estás con una cuenta municipal. Los reportes se gestionan desde el panel municipal."
            ) : (
              <span className="mt-3 flex flex-wrap justify-center gap-2">
                <Button asChild size="sm" className={BOTON_SOL}>
                  <Link href="/login?next=/mis-reportes">
                    <LogIn aria-hidden="true" /> Iniciar sesión
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/registro?next=/mis-reportes">Crear cuenta</Link>
                </Button>
              </span>
            )}
          </EmptyState>
        ) : (
          <>
            {/* Búsqueda y filtro por estado */}
            <div className="mb-5 space-y-3">
              <label className="relative block">
                <span className="sr-only">Buscar en mis reportes</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => {
                    setBusqueda(e.target.value);
                    setMostrar(POR_PAGINA);
                  }}
                  placeholder="Buscar por dirección, código o tipo de problema"
                  className={cn(inputClass, "pl-10")}
                />
              </label>
              <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
                {(["Todos", ...ALL_STATUSES] as const).map((s) => {
                  const on = estado === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setEstado(s);
                        setMostrar(POR_PAGINA);
                      }}
                      aria-pressed={on}
                      className={cn(
                        "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-ring",
                        on
                          ? "border-sun bg-sun text-[#1c1a17]"
                          : "border-line-strong bg-surface text-fg-muted hover:text-fg",
                      )}
                    >
                      {s}
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-xs tabular-nums",
                          on ? "bg-[#1c1a17]/15" : "bg-surface-2",
                        )}
                      >
                        {conteo[s]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {mios.length === 0 ? (
              <EmptyState icon={Inbox} title={mode === "cargando" ? "Cargando reportes…" : "Aún no tienes reportes"}>
                {mode !== "cargando" && (
                  <Button asChild size="sm" className={`mt-3 ${BOTON_SOL}`}>
                    <Link href="/ciudadano">
                      <Plus aria-hidden="true" /> Hacer mi primer reporte
                    </Link>
                  </Button>
                )}
              </EmptyState>
            ) : filtrados.length === 0 ? (
              <EmptyState icon={SearchX} title="No hay reportes con esa búsqueda">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  onClick={() => {
                    setBusqueda("");
                    setEstado("Todos");
                  }}
                >
                  Ver todos
                </Button>
              </EmptyState>
            ) : (
              <>
                <p className="mb-3 text-sm text-fg-muted" aria-live="polite">
                  {filtrados.length} reporte{filtrados.length === 1 ? "" : "s"}
                  {cantidad > 0 && (
                    <span className="ml-2 inline-flex items-center gap-1.5 font-semibold text-[#ff6b5b]">
                      <span className="size-2 rounded-full bg-[#e2462b]" />
                      {cantidad} con novedades
                    </span>
                  )}
                </p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {visibles.map((r) => {
                    const Icono = CATEGORIAS[r.category].icon;
                    const nuevo = esNuevo(r);
                    return (
                      <li key={r.id}>
                        <Link
                          href={`/reporte/${r.id}`}
                          className={cn(
                            cardClass,
                            "relative flex items-center gap-3.5 p-3.5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand focus-ring",
                            nuevo && "border-[#e2462b]/60",
                          )}
                        >
                          {nuevo && (
                            <span className="absolute -right-1 -top-1 size-3 rounded-full bg-[#e2462b] ring-2 ring-canvas">
                              <span className="sr-only">Novedad sin ver</span>
                            </span>
                          )}
                          <span className="relative shrink-0">
                            <ReportPhoto report={r} className="size-14" />
                            <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-surface">
                              <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                            </span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {nuevo && (
                                <span className="mr-1.5 rounded bg-[#e2462b] px-1.5 py-px align-middle text-[10px] font-bold uppercase tracking-wide text-white">
                                  Nuevo
                                </span>
                              )}
                              {r.address}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-fg-subtle">
                              {r.code} · {r.category} · {r.timeAgo}
                            </p>
                          </div>
                          <StatusBadge status={r.status} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {restantes > 0 && (
                  <div className="mt-6 flex justify-center">
                    <Button type="button" variant="outline" onClick={() => setMostrar((n) => n + POR_PAGINA)}>
                      Ver más ({restantes} {restantes === 1 ? "restante" : "restantes"})
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </SiteShell>
  );
}

"use client";

// Marco de las vistas del personal municipal: menú lateral fijo en escritorio, barra con
// pestañas en celular y control de acceso. Sin sesión de personal muestra el ingreso.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  BarChart3,
  ExternalLink,
  Inbox,
  ListOrdered,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { LogoCompleto } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Field, PageHeader, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { useMunicipalAccess } from "@/lib/municipal";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { name: "Bandeja", href: "/municipalidad", icon: Inbox },
  { name: "Cola de prioridad", href: "/cola-prioridad", icon: ListOrdered },
  { name: "Analíticas", href: "/analiticas", icon: BarChart3 },
  { name: "Configuración", href: "/configuracion", icon: Settings },
];

function MuniLogin() {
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
    <main className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="relative isolate hidden overflow-hidden bg-navy p-12 text-on-navy lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
        <Link href="/" className="inline-flex w-fit rounded-md focus-ring" aria-label="FixMyCity, inicio">
          <LogoCompleto className="h-12 w-auto" />
        </Link>
        <div>
          <h2 className="max-w-md text-4xl font-extrabold leading-tight text-white">
            El panel donde Ate ordena y atiende sus reportes.
          </h2>
          <ul className="mt-8 space-y-4 text-[15px] text-on-navy-muted">
            {[
              "Todos los reportes del distrito en una sola bandeja.",
              "Cola ordenada por urgencia para decidir qué va primero.",
              "Cada cambio de estado le llega al vecino.",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sun" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-on-navy-muted">Acceso exclusivo para personal autorizado.</p>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-rise">
          <Link
            href="/"
            className="mb-8 inline-flex rounded-xl bg-navy px-3 py-2 focus-ring lg:hidden"
            aria-label="FixMyCity, inicio"
          >
            <LogoCompleto className="h-10 w-auto" />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            Acceso institucional
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-fg">Panel municipal</h1>
          <p className="mt-2 text-[15px] text-fg-muted">
            Ingresa con la cuenta institucional que te asignó el administrador del sistema.
          </p>

          <DataNotice className="mt-5" />

          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
            <Field id="muni-email" label="Correo institucional">
              <input
                id="muni-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@muniate.gob.pe"
                className={inputClass}
              />
            </Field>
            <Field id="muni-pass" label="Contraseña">
              <input
                id="muni-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </Field>
            {error && (
              <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-sm font-medium text-bad">
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={loading || mode === "cargando" || !email || !password}
              className="w-full"
            >
              {loading ? "Verificando…" : "Entrar al panel"}
              {!loading && <LogIn aria-hidden="true" />}
            </Button>
          </form>

          <p className="mt-6 text-sm text-fg-muted">
            ¿Eres vecino?{" "}
            <Link href="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
              Ingresa por aquí
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export function MuniShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { session } = useAuth();
  const { checking, allowed, exit } = useMunicipalAccess();
  const { reports } = useReports();

  if (checking) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas text-sm text-fg-subtle" role="status">
        Cargando el panel…
      </div>
    );
  }
  if (!allowed) return <MuniLogin />;

  const urgentes = reports.filter((r) => r.urgency === "Alta" && r.status !== "Resuelto").length;
  const nombre = session?.user.name ?? "Personal municipal";
  const iniciales = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-dvh bg-canvas text-fg lg:pl-64">
      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-navy text-on-navy lg:flex">
        <Link
          href="/municipalidad"
          className="mx-5 mt-5 inline-flex w-fit rounded-md focus-ring"
          aria-label="FixMyCity, panel municipal"
        >
          <LogoCompleto className="h-11 w-auto" />
        </Link>
        <nav aria-label="Secciones del panel" className="mt-8 flex-1 space-y-1 px-3">
          {SECCIONES.map(({ name, href, icon: Icon }) => {
            const on = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-ring",
                  on
                    ? "bg-white/12 text-white"
                    : "text-on-navy-muted hover:bg-white/8 hover:text-white",
                )}
              >
                <Icon aria-hidden="true" className={cn("size-[18px]", on && "text-sun")} />
                <span className="flex-1">{name}</span>
                {href === "/cola-prioridad" && urgentes > 0 && (
                  <span
                    className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-bold text-sun-ink"
                    aria-label={`${urgentes} de urgencia alta pendientes`}
                  >
                    {urgentes}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            href="/reportes"
            className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-on-navy-muted transition-colors hover:bg-white/8 hover:text-white focus-ring"
          >
            <ExternalLink aria-hidden="true" className="size-[18px]" /> Ver mapa público
          </Link>
        </nav>
        <div className="border-t border-navy-line p-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-solid text-sm font-bold text-white">
              {iniciales || "PM"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{nombre}</p>
              <p className="truncate text-xs text-on-navy-muted">{session?.user.email}</p>
            </div>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={exit}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-on-navy-muted transition-colors hover:bg-white/8 hover:text-white focus-ring"
          >
            <LogOut aria-hidden="true" className="size-[18px]" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Barra superior (celular y tablet) */}
      <header className="sticky top-0 z-40 bg-navy text-on-navy lg:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <Link href="/municipalidad" className="inline-flex rounded-md focus-ring" aria-label="Panel municipal">
            <LogoCompleto className="h-9 w-auto" />
          </Link>
          <div className="ml-auto flex items-center">
            <ThemeToggle />
            <button
              type="button"
              onClick={exit}
              aria-label="Cerrar sesión"
              className="grid size-10 place-items-center rounded-full text-on-navy-muted hover:bg-white/10 hover:text-white focus-ring"
            >
              <LogOut aria-hidden="true" className="size-[18px]" />
            </button>
          </div>
        </div>
        <nav aria-label="Secciones del panel" className="flex gap-1 overflow-x-auto px-3 pb-2">
          {SECCIONES.map(({ name, href }) => {
            const on = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium focus-ring",
                  on ? "bg-white/15 text-white" : "text-on-navy-muted",
                )}
              >
                {name}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl animate-rise px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <PageHeader title={title} description={description} actions={actions} />
        <DataNotice />
        {children}
      </main>
    </div>
  );
}

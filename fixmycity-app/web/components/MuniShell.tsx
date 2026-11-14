"use client";

// Marco de las vistas del personal municipal: menú lateral fijo en escritorio, barra con
// pestañas en celular y control de acceso. Sin sesión de personal muestra el ingreso.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  Eye,
  EyeOff,
  Globe,
  Inbox,
  ListOrdered,
  Lock,
  LogIn,
  LogOut,
  Map as MapIcon,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { LogoTexto } from "@/components/Logo";
import { BOTON_ACCESO } from "@/components/MarcoAcceso";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { Button } from "@/components/ui/button";
import { Field, PageHeader, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { useMunicipalAccess } from "@/lib/municipal";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { name: "Bandeja", href: "/municipalidad", icon: Inbox },
  { name: "Mapa", href: "/mapa-municipal", icon: MapIcon },
  { name: "Cola de prioridad", href: "/cola-prioridad", icon: ListOrdered },
  { name: "Analíticas", href: "/analiticas", icon: BarChart3 },
  { name: "Configuración", href: "/configuracion", icon: Settings },
];

// Lo que ofrece el panel, con el mismo estilo de íconos amarillos del resto de la app.
const VENTAJAS_PANEL = [
  { icono: Inbox, titulo: "Una sola bandeja", texto: "Todos los reportes del distrito, con foto y ubicación." },
  { icono: ListOrdered, titulo: "Cola por urgencia", texto: "Decide qué se atiende primero según el riesgo." },
  { icono: Bell, titulo: "El vecino se entera", texto: "Cada cambio de estado le llega como aviso." },
];

const ESTADOS_PANEL = [
  { nombre: "Recibido", color: "#f3f1ed" },
  { nombre: "En proceso", color: "#ffb020" },
  { nombre: "Resuelto", color: "#4ade80" },
  { nombre: "Vencido", color: "#ff6b5b" },
];

function MuniLogin() {
  const { login } = useAuth();
  const { mode, reports } = useReports();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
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
    <main className="zona-oscura relative isolate flex min-h-dvh items-center justify-center bg-[#0f0e0d] px-4 py-10 text-white sm:px-6">
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10 opacity-60" />
      <div className="grid w-full max-w-5xl animate-rise overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.75)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Panel de la marca */}
        <section className="grid-navy relative isolate flex flex-col overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
          <MarcaAgua texto="Ate" className="bottom-6" />
          <Link href="/" className="inline-flex w-fit rounded-md focus-ring" aria-label="FixMyCity, inicio">
            <LogoTexto className="text-4xl" />
          </Link>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
            Municipalidad de Ate
          </p>
          <h2 className="mt-8 font-bloque text-2xl leading-tight text-[#f3f1ed] sm:text-3xl">
            El panel donde <span className="text-sun">Ate</span> ordena y atiende sus reportes
          </h2>
          <ul className="mt-7 space-y-4">
            {VENTAJAS_PANEL.map(({ icono: Icono, titulo, texto }) => (
              <li key={titulo} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                  <Icono aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{titulo}</span>
                  <span className="block text-[13px] text-white/60">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">Estados de un reporte</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {ESTADOS_PANEL.map((e) => (
                <li
                  key={e.nombre}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141311]/90 px-2.5 py-1 text-xs font-semibold"
                >
                  <span className="size-2 rounded-full" style={{ background: e.color }} />
                  {e.nombre}
                </li>
              ))}
            </ul>
            {reports.length > 0 && (
              <p className="mt-4 text-[13px] text-white/55">
                <span className="mr-2 inline-block size-2 rounded-full bg-[#4ade80] align-middle" />
                {reports.length} reportes de vecinos registrados
              </p>
            )}
          </div>
        </section>

        {/* Formulario */}
        <section className="border-t border-white/10 bg-[#161513] px-6 py-8 sm:px-9 sm:py-10 lg:border-l lg:border-t-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-sun/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-sun">
            <ShieldCheck aria-hidden="true" className="size-3.5" /> Acceso institucional
          </p>
          <h1 className="mt-4 text-[28px] font-extrabold leading-tight sm:text-[32px]">Panel municipal</h1>
          <p className="mt-1.5 text-[15px] text-white/60">
            Ingresa con la cuenta institucional que te asignó el administrador del sistema.
          </p>

          <DataNotice className="mb-0 mt-5" />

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
              <div className="relative">
                <input
                  id="muni-pass"
                  type={verClave ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputClass, "pr-11")}
                />
                <button
                  type="button"
                  onClick={() => setVerClave((v) => !v)}
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={verClave}
                  className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-white/55 hover:text-white focus-ring"
                >
                  {verClave ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </Field>
            {error && (
              <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={loading || mode === "cargando" || !email || !password}
              className={cn(BOTON_ACCESO, "mt-2 h-12")}
            >
              {loading ? "Verificando…" : "Entrar al panel"}
              {!loading && <LogIn aria-hidden="true" />}
            </Button>
          </form>

          <p className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-[13px] leading-relaxed text-white/55">
            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/45" />
            Acceso exclusivo para personal autorizado de la Municipalidad de Ate.
          </p>

          <p className="mt-6 text-center text-sm text-white/60">
            ¿Eres vecino?{" "}
            <Link href="/login" className="font-semibold text-sun underline-offset-4 hover:underline">
              Ingresa por aquí
            </Link>
          </p>
        </section>
      </div>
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
      <div className="grid min-h-dvh place-items-center bg-[#0f0e0d] text-sm text-white/55" role="status">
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

  // Todo el panel usa la estética oscura de FixMyCity (zona-oscura redefine los colores
  // del tema para tarjetas, campos y botones).
  return (
    <div className="zona-oscura min-h-dvh bg-[#0f0e0d] text-fg lg:pl-64">
      {/* Menú lateral (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-[#141311] text-white lg:flex">
        <Link
          href="/municipalidad"
          className="mx-5 mt-6 inline-flex w-fit flex-col rounded-md focus-ring"
          aria-label="FixMyCity, panel municipal"
        >
          <LogoTexto className="text-[1.9rem]" />
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Panel municipal · Ate
          </span>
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
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-ring",
                  on ? "bg-sun text-[#1c1a17]" : "text-white/65 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <Icon aria-hidden="true" className="size-[18px]" />
                <span className="flex-1">{name}</span>
                {href === "/cola-prioridad" && urgentes > 0 && (
                  <span
                    className="grid h-5 min-w-5 place-items-center rounded-full bg-[#e2462b] px-1.5 text-[11px] font-bold text-white"
                    aria-label={`${urgentes} de urgencia alta pendientes`}
                  >
                    {urgentes}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            href="/#mapa"
            className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white focus-ring"
          >
            <Globe aria-hidden="true" className="size-[18px]" /> Ver mapa público
          </Link>
        </nav>
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-2.5 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun text-sm font-extrabold text-[#1c1a17]">
              {iniciales || "PM"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{nombre}</p>
              <p className="truncate text-xs text-white/50">{session?.user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={exit}
            className="mt-1.5 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white focus-ring"
          >
            <LogOut aria-hidden="true" className="size-[18px]" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Barra superior (celular y tablet) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141311] text-white lg:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <Link href="/municipalidad" className="inline-flex rounded-md focus-ring" aria-label="Panel municipal">
            <LogoTexto className="text-2xl" />
          </Link>
          <div className="ml-auto flex items-center">
            <button
              type="button"
              onClick={exit}
              aria-label="Cerrar sesión"
              className="grid size-10 place-items-center rounded-full text-white/65 hover:bg-white/10 hover:text-white focus-ring"
            >
              <LogOut aria-hidden="true" className="size-[18px]" />
            </button>
          </div>
        </div>
        <nav aria-label="Secciones del panel" className="flex gap-1.5 overflow-x-auto px-3 pb-2.5">
          {SECCIONES.map(({ name, href }) => {
            const on = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold focus-ring",
                  on ? "border-sun bg-sun text-[#1c1a17]" : "border-white/12 text-white/65",
                )}
              >
                {name}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl animate-rise px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <PageHeader eyebrow="Panel municipal" title={title} description={description} actions={actions} />
        <DataNotice />
        {children}
      </main>
    </div>
  );
}

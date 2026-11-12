"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Bell, ChevronRight, FileSearch, History, LogIn, LogOut, Map as MapIcon, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useReports } from "@/lib/reports-store";

const ESTADO_IDENTIDAD: Record<string, { label: string; tono: string }> = {
  verificada: { label: "Identidad verificada con RENIEC", tono: "bg-safe/15 text-safe" },
  no_coincide: {
    label: "No pudimos verificar ese DNI: revísalo e inténtalo de nuevo",
    tono: "bg-destructive/10 text-destructive",
  },
  pendiente: {
    label: "Identidad sin verificar todavía",
    tono: "bg-signal/10 text-signal-strong",
  },
};

const faqs = [
  {
    q: "¿Necesito una cuenta?",
    a: "Para enviar reportes, sí: con tu cuenta de vecino confirmamos que cada reporte lo hace una persona real. Para consultar un expediente basta con su código (por ejemplo, EXP-1240).",
  },
  {
    q: "¿Quién decide la categoría y la urgencia?",
    a: "La aplicación las asigna automáticamente a partir de tu descripción: si hay riesgo para las personas, si está cerca de un colegio, hospital o paradero, el tipo de vía y la magnitud del problema. El personal municipal puede revisarlas y corregirlas.",
  },
  {
    q: "¿Qué significa «Vencido»?",
    a: "Que el reporte superó el plazo de atención que la municipalidad definió para ese tipo de problema y todavía no se resuelve.",
  },
  {
    q: "¿Por qué mi reporte se derivó a otra entidad?",
    a: "No todos los problemas los atiende la municipalidad: el alumbrado de las vías públicas corresponde a la empresa de distribución eléctrica y las fugas en la red de agua o desagüe, a Sedapal.",
  },
];

const links = [
  {
    href: "/notificaciones",
    label: "Notificaciones",
    hint: "Cambios de estado de tus reportes",
    icon: Bell,
  },
  {
    href: "/ciudadano",
    label: "Mis reportes",
    hint: "Historial completo y nuevo reporte",
    icon: History,
  },
  {
    href: "/reportes",
    label: "Mapa público",
    hint: "Reportes de tu sector",
    icon: MapIcon,
  },
];

export function PerfilView() {
  const { reports, mode } = useReports();
  const { session, isVecino, logout, verificarIdentidad } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [dni, setDni] = useState("");
  const [verificando, setVerificando] = useState(false);
  const [errorVerificacion, setErrorVerificacion] = useState<string | null>(null);

  async function handleVerificar(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{8}$/.test(dni.trim())) {
      setErrorVerificacion("El DNI debe tener 8 dígitos.");
      return;
    }
    setVerificando(true);
    setErrorVerificacion(null);
    try {
      await verificarIdentidad(dni.trim());
      setDni("");
    } catch (err) {
      setErrorVerificacion(err instanceof Error ? err.message : "No se pudo verificar el DNI.");
    } finally {
      setVerificando(false);
    }
  }

  // Con la API conectada, el resumen cuenta solo los reportes del vecino que inició sesión.
  const mine = useMemo(
    () =>
      mode === "api" && isVecino && session
        ? reports.filter((r) => r.reporterId === session.user.id)
        : reports,
    [mode, isVecino, session, reports],
  );

  const stats = [
    { label: "Reportes", value: mine.length },
    { label: "Resueltos", value: mine.filter((r) => r.status === "Resuelto").length },
    { label: "Vencidos", value: mine.filter((r) => r.status === "Vencido").length },
  ];

  function lookup(e: FormEvent) {
    e.preventDefault();
    const raw = code.trim().toUpperCase();
    const wanted = raw.startsWith("EXP-") ? raw : `EXP-${raw}`;
    const found = reports.find((r) => r.code.toUpperCase() === wanted);
    if (found) {
      router.push(`/reporte/${found.id}`);
    } else {
      setNotFound(true);
    }
  }

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="PERFIL" accent={4} shapes={6} />
      <AppNav
        actions={[{ name: "Reportar", icon: ArrowRight, href: "/ciudadano", variant: "solid" }]}
      />

      <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-8 md:py-12">
        <header className="mb-8 flex items-center gap-4 border-b-2 border-ink pb-4">
          <span className="font-mono text-xs text-signal-strong">(05)</span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">Vecino</p>
            <h1 className="font-display text-4xl leading-none md:text-5xl">Mi perfil</h1>
          </div>
        </header>

        <section
          className="flex flex-wrap items-center gap-4 rounded-lg bg-steel p-5 text-paper shadow-document"
          aria-label="Datos del vecino"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-signal-light text-ink">
            <UserRound aria-hidden="true" size={28} />
          </span>
          <div className="min-w-0 flex-1">
            {session ? (
              <>
                <p className="truncate text-lg font-bold">{session.user.name}</p>
                <p className="truncate text-sm text-paper/75">
                  {session.user.email} ·{" "}
                  {session.user.role === "administrador" ? "Cuenta municipal" : "Cuenta de vecino"}
                </p>
              </>
            ) : mode === "api" ? (
              <>
                <p className="text-lg font-bold">Aún no inicias sesión</p>
                <p className="text-sm text-paper/75">
                  Ingresa para enviar reportes y ver el resumen de los tuyos.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold">Vecino de Ate</p>
                <p className="text-sm text-paper/75">
                  Modo demostración: sigues tus reportes con su código de expediente.
                </p>
              </>
            )}
          </div>
          {session ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={logout}
              className="text-paper hover:bg-paper/10 hover:text-paper"
            >
              <LogOut aria-hidden="true" /> Cerrar sesión
            </Button>
          ) : mode === "api" ? (
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" className="font-bold">
                <Link href="/login?next=/perfil">
                  <LogIn aria-hidden="true" /> Iniciar sesión
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className="text-paper hover:bg-paper/10 hover:text-paper"
              >
                <Link href="/registro?next=/perfil">Crear cuenta</Link>
              </Button>
            </div>
          ) : null}
        </section>

        {session && isVecino && (
          <section className="mt-4 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10">
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" size={18} className="shrink-0 text-steel" />
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  ESTADO_IDENTIDAD[session.user.identidad_verificada ?? "pendiente"].tono
                }`}
              >
                {ESTADO_IDENTIDAD[session.user.identidad_verificada ?? "pendiente"].label}
              </span>
            </div>
            {session.user.identidad_verificada !== "verificada" && (
              <form onSubmit={handleVerificar} className="mt-3 flex flex-wrap gap-2">
                <input
                  inputMode="numeric"
                  maxLength={8}
                  value={dni}
                  onChange={(e) => {
                    setDni(e.target.value.replace(/\D/g, ""));
                    setErrorVerificacion(null);
                  }}
                  placeholder="Tu DNI (8 dígitos)"
                  className="min-w-0 flex-1 rounded-md border border-ink/20 bg-paper px-3 py-2 text-sm outline-none placeholder:text-ink/60 focus:border-signal"
                />
                <Button type="submit" size="sm" disabled={verificando} className="font-bold">
                  {verificando ? "Verificando…" : "Verificar con RENIEC"}
                </Button>
              </form>
            )}
            {errorVerificacion && (
              <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
                {errorVerificacion}
              </p>
            )}
          </section>
        )}

        <dl className="mt-4 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10"
            >
              <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink/65">
                {s.label}
              </dt>
              <dd className="mt-1 font-display text-3xl leading-none">{s.value}</dd>
            </div>
          ))}
        </dl>

        <form
          onSubmit={lookup}
          className="mt-8 rounded-md bg-card p-5 shadow-document ring-1 ring-ink/10"
        >
          <label htmlFor="codigo" className="font-bold">
            Consultar un expediente
          </label>
          <p className="mt-1 text-sm text-ink/75">
            Escribe el código que recibiste al enviar tu reporte.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              id="codigo"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setNotFound(false);
              }}
              placeholder="EXP-1240"
              aria-describedby={notFound ? "codigo-error" : undefined}
              aria-invalid={notFound}
              className="min-w-0 flex-1 rounded-md border border-ink/20 bg-paper px-3 py-2 font-mono text-sm uppercase outline-none placeholder:text-ink/60 focus:border-signal"
            />
            <Button type="submit" disabled={!code.trim()} className="font-bold">
              <FileSearch aria-hidden="true" /> Consultar
            </Button>
          </div>
          {notFound && (
            <p
              id="codigo-error"
              role="alert"
              className="mt-2 text-sm font-semibold text-destructive"
            >
              No encontramos ese expediente. Revisa el código e inténtalo de nuevo.
            </p>
          )}
        </form>

        <ul className="mt-8 space-y-3">
          {links.map(({ href, label, hint, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-4 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring"
              >
                <Icon aria-hidden="true" size={20} className="shrink-0 text-steel" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{label}</span>
                  <span className="block text-sm text-ink/75">{hint}</span>
                </span>
                <ChevronRight aria-hidden="true" size={18} className="text-ink/65" />
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-10" aria-labelledby="ayuda">
          <h2
            id="ayuda"
            className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/65"
          >
            Ayuda
          </h2>
          <div className="divide-y divide-ink/10 rounded-md bg-card shadow-document ring-1 ring-ink/10">
            {faqs.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold focus-ring">
                  {f.q}
                  <ChevronRight
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-2 text-sm text-ink/75">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}

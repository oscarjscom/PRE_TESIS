"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  ChevronRight,
  CircleHelp,
  FileSearch,
  LogIn,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Badge, PageHeader, cardClass, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const ESTADO_IDENTIDAD: Record<string, { label: string; tone: "ok" | "bad" | "brand" }> = {
  verificada: { label: "Identidad verificada con RENIEC", tone: "ok" },
  no_coincide: { label: "No pudimos verificar ese DNI", tone: "bad" },
  pendiente: { label: "Identidad sin verificar", tone: "brand" },
};

const ACCESOS = [
  {
    href: "/notificaciones",
    label: "Notificaciones",
    hint: "Cambios de estado de tus reportes",
    icon: Bell,
  },
  {
    href: "/como-funciona",
    label: "Ayuda",
    hint: "Guía de uso y preguntas frecuentes",
    icon: CircleHelp,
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
    { label: "Reportes", value: mine.length, tono: "text-fg" },
    {
      label: "Resueltos",
      value: mine.filter((r) => r.status === "Resuelto").length,
      tono: "text-ok",
    },
    {
      label: "Vencidos",
      value: mine.filter((r) => r.status === "Vencido").length,
      tono: "text-bad",
    },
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

  const identidad = ESTADO_IDENTIDAD[session?.user.identidad_verificada ?? "pendiente"];
  const inicial = session?.user.name.trim().charAt(0).toUpperCase() || "V";

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-2xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader title="Mi perfil" />

        <section className={cn(cardClass, "flex flex-wrap items-center gap-4 p-5")} aria-label="Tu cuenta">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-solid text-xl font-bold text-white">
            {inicial}
          </span>
          <div className="min-w-0 flex-1">
            {session ? (
              <>
                <p className="truncate text-lg font-bold">{session.user.name}</p>
                <p className="truncate text-sm text-fg-muted">
                  {session.user.email} ·{" "}
                  {session.user.role === "administrador" ? "Cuenta municipal" : "Cuenta de vecino"}
                </p>
              </>
            ) : mode === "api" ? (
              <>
                <p className="text-lg font-bold">Aún no inicias sesión</p>
                <p className="text-sm text-fg-muted">
                  Ingresa para enviar reportes y ver el resumen de los tuyos.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold">Vecino de Ate</p>
                <p className="text-sm text-fg-muted">
                  Modo demostración: sigues tus reportes con su código de expediente.
                </p>
              </>
            )}
          </div>
          {session ? (
            <Button type="button" size="sm" variant="outline" onClick={logout}>
              <LogOut aria-hidden="true" /> Cerrar sesión
            </Button>
          ) : mode === "api" ? (
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link href="/login?next=/perfil">
                  <LogIn aria-hidden="true" /> Iniciar sesión
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/registro?next=/perfil">Crear cuenta</Link>
              </Button>
            </div>
          ) : null}
        </section>

        {session && isVecino && identidad && (
          <section className={cn(cardClass, "mt-4 p-5")} aria-label="Verificación de identidad">
            <div className="flex flex-wrap items-center gap-2.5">
              <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-fg-subtle" />
              <Badge tone={identidad.tone}>{identidad.label}</Badge>
            </div>
            {session.user.identidad_verificada !== "verificada" && (
              <form onSubmit={handleVerificar} className="mt-4" noValidate>
                <label htmlFor="perfil-dni" className="text-sm font-semibold">
                  Verifica tu identidad con tu DNI
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <input
                    id="perfil-dni"
                    inputMode="numeric"
                    maxLength={8}
                    value={dni}
                    onChange={(e) => {
                      setDni(e.target.value.replace(/\D/g, ""));
                      setErrorVerificacion(null);
                    }}
                    placeholder="8 dígitos"
                    aria-invalid={Boolean(errorVerificacion)}
                    className={cn(inputClass, "min-w-0 flex-1 font-mono tracking-[0.18em]")}
                  />
                  <Button type="submit" disabled={verificando} className="h-11">
                    {verificando ? "Verificando…" : "Verificar"}
                  </Button>
                </div>
              </form>
            )}
            {errorVerificacion && (
              <p role="alert" className="mt-2 text-[13px] font-medium text-bad">
                {errorVerificacion}
              </p>
            )}
          </section>
        )}

        <dl className="mt-4 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className={cn(cardClass, "p-4")}>
              <dd className={cn("font-display text-3xl font-extrabold leading-none", s.tono)}>
                {s.value}
              </dd>
              <dt className="mt-2 text-xs font-medium text-fg-muted">{s.label}</dt>
            </div>
          ))}
        </dl>

        <form onSubmit={lookup} className={cn(cardClass, "mt-4 p-5")} noValidate>
          <label htmlFor="codigo" className="text-base font-bold">
            Consultar un expediente
          </label>
          <p className="mt-1 text-sm text-fg-muted">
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
              className={cn(inputClass, "min-w-0 flex-1 font-mono uppercase")}
            />
            <Button type="submit" disabled={!code.trim()} className="h-11">
              <FileSearch aria-hidden="true" /> Consultar
            </Button>
          </div>
          {notFound && (
            <p id="codigo-error" role="alert" className="mt-2 text-[13px] font-medium text-bad">
              No encontramos ese expediente. Revisa el código e inténtalo de nuevo.
            </p>
          )}
        </form>

        <ul className="mt-4 space-y-3">
          {ACCESOS.map(({ href, label, hint, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  cardClass,
                  "flex items-center gap-4 p-4 transition-[border-color] duration-200 hover:border-brand focus-ring",
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm text-fg-muted">{hint}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-[18px] text-fg-subtle" />
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </SiteShell>
  );
}

"use client";

// Perfil del vecino con la estética oscura de FixMyCity. Lo más importante para la
// municipalidad va primero: la verificación de identidad con DNI (RENIEC), que confirma
// que la cuenta es de un vecino real. La lógica es la misma de antes (useAuth/useReports):
// solo cambia el diseño.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  Check,
  CircleHelp,
  ClipboardList,
  FileSearch,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { useReportesNuevos } from "@/components/reportes-vistos";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { formatStamp } from "@/lib/fechas";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const ESTADO_IDENTIDAD = {
  verificada: {
    label: "Identidad verificada con RENIEC",
    texto: "La municipalidad sabe que eres un vecino real. Tus reportes llevan este respaldo.",
    icono: ShieldCheck,
    clase: "bg-ok-soft text-ok",
  },
  no_coincide: {
    label: "No pudimos verificar ese DNI",
    texto: "Revisa que el DNI sea el tuyo y que tu nombre coincida con el de tu cuenta.",
    icono: ShieldAlert,
    clase: "bg-bad-soft text-bad",
  },
  pendiente: {
    label: "Identidad sin verificar",
    texto: "Verifica tu DNI para que la municipalidad confirme que eres vecino de Ate y dé más peso a tus reportes.",
    icono: ShieldQuestion,
    clase: "bg-warn-soft text-warn",
  },
} as const;

// Botón principal amarillo, como en el resto de pantallas oscuras.
const BOTON_SOL = "bg-sun text-[#1c1a17] shadow-none hover:bg-[#ffd04d] focus-visible:ring-sun/40";

export function PerfilView() {
  const { reports, mode } = useReports();
  const { session, isVecino, logout, verificarIdentidad } = useAuth();
  const { cantidad: novedades } = useReportesNuevos();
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
    { label: "Reportes", value: mine.length, color: "#f3f1ed" },
    {
      label: "En atención",
      value: mine.filter((r) => r.status === "Recibido" || r.status === "En proceso").length,
      color: "#ffb020",
    },
    { label: "Resueltos", value: mine.filter((r) => r.status === "Resuelto").length, color: "#4ade80" },
    { label: "Vencidos", value: mine.filter((r) => r.status === "Vencido").length, color: "#ff6b5b" },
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

  const estado = session?.user.identidad_verificada ?? "pendiente";
  const identidad = ESTADO_IDENTIDAD[estado as keyof typeof ESTADO_IDENTIDAD] ?? ESTADO_IDENTIDAD.pendiente;
  const verificada = estado === "verificada";
  const inicial = session?.user.name.trim().charAt(0).toUpperCase() || "V";
  const desde = session?.user.created_at ? new Date(session.user.created_at) : null;
  const miembroDesde = desde && !Number.isNaN(desde.getTime()) ? formatStamp(desde).split(" · ")[0] : null;
  const esMunicipal = session?.user.role === "administrador";

  const accesos = [
    ...(isVecino
      ? [
          {
            href: "/mis-reportes",
            label: "Mis reportes",
            hint: "Todos tus reportes y su seguimiento",
            icon: ClipboardList,
            globo: novedades,
          },
        ]
      : []),
    { href: "/notificaciones", label: "Notificaciones", hint: "Avisos de tus reportes y de FixMyCity", icon: Bell, globo: 0 },
    { href: "/#preguntas", label: "Ayuda", hint: "Guía de uso y preguntas frecuentes", icon: CircleHelp, globo: 0 },
  ];

  const fila = "flex items-center justify-between gap-4 px-4 py-3";

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <h1 className="mb-5 text-[28px] font-extrabold leading-tight sm:text-[32px]">Mi perfil</h1>

        <div className="zona-oscura overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]">
          {/* Tarjeta del vecino */}
          <section
            aria-label="Tu cuenta"
            className="flex flex-wrap items-center gap-4 border-b border-white/10 bg-[#161513] px-5 py-5 sm:px-6"
          >
            <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-sun text-2xl font-extrabold text-[#1c1a17]">
              {inicial}
              {session && verificada && (
                <span
                  className="absolute -bottom-0.5 -right-0.5 grid size-6 place-items-center rounded-full bg-[#4ade80] text-[#0f2f25] ring-4 ring-[#161513]"
                  title="Identidad verificada"
                >
                  <Check aria-hidden="true" className="size-3.5" strokeWidth={3.5} />
                </span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              {session ? (
                <>
                  <p className="truncate text-xl font-extrabold">{session.user.name}</p>
                  <p className="truncate text-sm text-white/60">{session.user.email}</p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold">
                      {esMunicipal ? "Cuenta municipal" : "Cuenta de vecino"}
                    </span>
                    {!esMunicipal && (
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", identidad.clase)}>
                        {verificada ? "Verificado" : "Sin verificar"}
                      </span>
                    )}
                  </p>
                </>
              ) : mode === "cargando" ? (
                <>
                  <p className="text-xl font-extrabold">Cargando tu cuenta…</p>
                  <p className="text-sm text-white/60">Un momento, estamos revisando tu sesión.</p>
                </>
              ) : mode === "api" ? (
                <>
                  <p className="text-xl font-extrabold">Aún no inicias sesión</p>
                  <p className="text-sm text-white/60">Ingresa para enviar reportes y ver el resumen de los tuyos.</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-extrabold">Vecino de Ate</p>
                  <p className="text-sm text-white/60">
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
                <Button asChild size="sm" className={BOTON_SOL}>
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

          <div className="grid grid-cols-[minmax(0,1fr)] gap-px bg-white/10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {/* Columna izquierda: identidad y datos de la cuenta */}
            <div className="space-y-6 bg-[#141311] px-5 py-6 sm:px-6">
              {session && isVecino && (
                <section aria-labelledby="titulo-identidad">
                  <h2 id="titulo-identidad" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    Verificación de identidad
                  </h2>
                  <div className="mt-3 rounded-2xl border border-white/10 bg-[#1a1917] p-4">
                    <div className="flex items-start gap-3">
                      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", identidad.clase)}>
                        <identidad.icono aria-hidden="true" className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold">{identidad.label}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-white/60">{identidad.texto}</p>
                        {verificada && session.user.nombre_reniec && (
                          <p className="mt-2 text-[13px] text-white/80">
                            Nombre en RENIEC: <strong>{session.user.nombre_reniec}</strong>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Pasos para que la municipalidad confíe en la cuenta */}
                    <ol className="mt-4 space-y-2 text-[13px]">
                      {[
                        { texto: "Cuenta creada", hecho: true },
                        { texto: "Correo registrado", hecho: Boolean(session.user.email) },
                        { texto: "DNI verificado con RENIEC", hecho: verificada },
                      ].map((p) => (
                        <li key={p.texto} className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded-full",
                              p.hecho ? "bg-[#4ade80] text-[#0f2f25]" : "ring-1 ring-white/25",
                            )}
                          >
                            {p.hecho && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
                          </span>
                          <span className={p.hecho ? "text-white/85" : "text-white/50"}>
                            {p.texto}
                            {!p.hecho && <span className="sr-only"> (pendiente)</span>}
                          </span>
                        </li>
                      ))}
                    </ol>

                    {!verificada && (
                      <form onSubmit={handleVerificar} className="mt-4 border-t border-white/10 pt-4" noValidate>
                        <label htmlFor="perfil-dni" className="text-sm font-semibold">
                          Verifica tu identidad con tu DNI
                        </label>
                        <div className="mt-2 flex flex-wrap gap-2">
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
                          <Button type="submit" disabled={verificando} className={cn("h-11", BOTON_SOL)}>
                            {verificando ? "Verificando…" : "Verificar"}
                          </Button>
                        </div>
                        <p className="mt-2 text-xs text-white/45">
                          Solo se usa para confirmar que eres vecino. Tu DNI no se muestra en tus reportes.
                        </p>
                      </form>
                    )}
                    {errorVerificacion && (
                      <p role="alert" className="mt-2 text-[13px] font-medium text-bad">
                        {errorVerificacion}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {session && (
                <section aria-labelledby="titulo-datos">
                  <h2 id="titulo-datos" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    Datos de la cuenta
                  </h2>
                  <dl className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10 text-sm">
                    <div className={fila}>
                      <dt className="text-white/55">Nombre</dt>
                      <dd className="min-w-0 truncate text-right font-semibold">{session.user.name}</dd>
                    </div>
                    <div className={fila}>
                      <dt className="text-white/55">Correo</dt>
                      <dd className="min-w-0 truncate text-right font-semibold">{session.user.email}</dd>
                    </div>
                    {session.user.phone && (
                      <div className={fila}>
                        <dt className="text-white/55">Teléfono</dt>
                        <dd className="text-right font-semibold">{session.user.phone}</dd>
                      </div>
                    )}
                    <div className={fila}>
                      <dt className="text-white/55">Tipo de cuenta</dt>
                      <dd className="text-right font-semibold">{esMunicipal ? "Municipal" : "Vecino"}</dd>
                    </div>
                    {miembroDesde && (
                      <div className={fila}>
                        <dt className="text-white/55">Miembro desde</dt>
                        <dd className="text-right font-semibold">{miembroDesde}</dd>
                      </div>
                    )}
                  </dl>
                </section>
              )}

              {!session && (
                <p className="rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/60">
                  Con tu cuenta de vecino puedes verificar tu identidad con tu DNI para que la municipalidad
                  confirme que eres de Ate.
                </p>
              )}
            </div>

            {/* Columna derecha: resumen, expediente y accesos */}
            <div className="space-y-6 bg-[#141311] px-5 py-6 sm:px-6">
              <section aria-labelledby="titulo-resumen">
                <h2 id="titulo-resumen" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  Resumen de tus reportes
                </h2>
                <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-white/10 bg-[#1a1917] px-3.5 py-3">
                      <dd className="font-display text-3xl font-extrabold leading-none" style={{ color: s.color }}>
                        {s.value}
                      </dd>
                      <dt className="mt-1.5 text-xs font-medium text-white/60">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              </section>

              <form onSubmit={lookup} noValidate aria-labelledby="titulo-expediente">
                <h2 id="titulo-expediente" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  Consultar un expediente
                </h2>
                <div className="mt-3 rounded-2xl border border-white/10 bg-[#1a1917] p-4">
                  <label htmlFor="codigo" className="text-sm text-white/70">
                    Escribe el código que recibiste al enviar tu reporte.
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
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
                    <Button type="submit" disabled={!code.trim()} className={cn("h-11", BOTON_SOL)}>
                      <FileSearch aria-hidden="true" /> Consultar
                    </Button>
                  </div>
                  {notFound && (
                    <p id="codigo-error" role="alert" className="mt-2 text-[13px] font-medium text-bad">
                      No encontramos ese expediente. Revisa el código e inténtalo de nuevo.
                    </p>
                  )}
                </div>
              </form>

              <nav aria-label="Accesos">
                <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
                  {accesos.map(({ href, label, hint, icon: Icon, globo }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="flex items-center gap-3.5 bg-[#1a1917] px-4 py-3.5 transition-colors hover:bg-white/[0.05] focus-ring"
                      >
                        <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-sun/15 text-sun">
                          <Icon aria-hidden="true" className="size-5" />
                          {globo > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#e2462b] px-1 text-[11px] font-bold text-white ring-2 ring-[#1a1917]">
                              {globo}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{label}</span>
                          <span className="block text-sm text-white/55">{hint}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}

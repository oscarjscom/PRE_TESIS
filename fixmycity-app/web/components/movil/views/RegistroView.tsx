"use client";

// COPIA PARA EL CELULAR de components/views/RegistroView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, Pencil, ShieldCheck, UserPlus } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { BOTON_ACCESO, ListaChecks, MarcoAcceso } from "@/components/MarcoAcceso";
import { SiteShell } from "@/components/movil/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, inputClass } from "@/components/ui/kit";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type DniLookup = "idle" | "loading" | "found" | "not_found" | "error";

const DNI_LOOKUP_DEBOUNCE_MS = 500;

const MIN_PASSWORD = 8;

export function RegistroView() {
  const { register, session, ready } = useAuth();
  const { mode } = useReports();
  const sinServidor = mode === "demo";
  const router = useRouter();
  const [next, setNext] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
    dni: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dniLookup, setDniLookup] = useState<DniLookup>("idle");
  const [nameEditable, setNameEditable] = useState(true);
  const [verClave, setVerClave] = useState(false);
  const lastLookedUpDni = useRef<string | null>(null);

  useEffect(() => {
    setNext(readNextPath());
  }, []);

  // Autocompleta el nombre con el que figura en RENIEC apenas el DNI tiene 8
  // dígitos, en vez de pedirlo dos veces (una escrito, otra para comparar).
  // Es solo UX: la verificación real sigue pasando en el backend al registrar.
  useEffect(() => {
    const dni = form.dni.trim();
    if (!/^\d{8}$/.test(dni)) {
      setDniLookup("idle");
      setNameEditable(true);
      return;
    }
    if (lastLookedUpDni.current === dni) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setDniLookup("loading");
      try {
        const { fullName } = await api.consultarDni(dni, controller.signal);
        lastLookedUpDni.current = dni;
        setForm((f) => (f.dni.trim() === dni ? { ...f, name: fullName } : f));
        setNameEditable(false);
        setDniLookup("found");
      } catch (err) {
        if (controller.signal.aborted) return;
        lastLookedUpDni.current = dni;
        setNameEditable(true);
        setDniLookup(err instanceof ApiError && err.status === 404 ? "not_found" : "error");
      }
    }, DNI_LOOKUP_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.dni]);

  useEffect(() => {
    if (!ready || !session) return;
    router.replace(
      readNextPath() ?? (session.user.role === "administrador" ? "/municipalidad" : "/ciudadano"),
    );
  }, [ready, session, router]);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Completa tu nombre y tu correo.");
      return;
    }
    if (form.password.length < MIN_PASSWORD) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (form.password !== form.confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (form.dni && !/^\d{8}$/.test(form.dni.trim())) {
      setError("El DNI debe tener 8 dígitos.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await register({
        name: form.name,
        phone: form.phone,
        email: form.email,
        password: form.password,
        dni: form.dni,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
      setLoading(false);
    }
  }

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  const ayudaDni = {
    idle: "Lo validamos con RENIEC y completamos tu nombre. No guardamos tu DNI, solo el resultado.",
    loading: "Consultando RENIEC…",
    found: null,
    not_found: null,
    error:
      "No pudimos consultar RENIEC ahora. Escribe tu nombre y verifica tu identidad después, desde tu perfil.",
  }[dniLookup];

  // Lo que pide la municipalidad, marcado a medida que el vecino llena el formulario
  // (solo visual: la validación real es la de handleSubmit y la del backend).
  const claveLista = form.password.length >= MIN_PASSWORD;
  const claveIgual = claveLista && form.password === form.confirm;
  const requisitos = [
    {
      texto: "DNI validado con RENIEC",
      etiqueta: "Recomendado",
      detalle: "Confirma que eres vecino real de Ate. No guardamos tu DNI, solo el resultado.",
      hecho: dniLookup === "found",
    },
    { texto: "Nombre completo", detalle: "Como figura en tu DNI.", hecho: form.name.trim().length >= 3 },
    {
      texto: "Correo electrónico",
      detalle: "Para entrar a tu cuenta y recibir avisos.",
      hecho: /\S+@\S+\.\S+/.test(form.email.trim()),
    },
    {
      texto: "Celular",
      etiqueta: "Opcional",
      detalle: "Por si la municipalidad necesita ubicarte.",
      hecho: form.phone.replace(/\D/g, "").length >= 9,
    },
    { texto: "Contraseña segura", detalle: `Al menos ${MIN_PASSWORD} caracteres.`, hecho: claveIgual },
  ];
  const listos = requisitos.filter((r) => r.hecho).length;

  const titulo = (n: number, texto: string) => (
    <p className="mb-3 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
      <span className="grid size-6 place-items-center rounded-full bg-sun text-xs font-bold text-[#1c1a17]">{n}</span>
      {texto}
    </p>
  );

  return (
    <SiteShell publica sinBarra>
      <MarcoAcceso
        titulo="Crear cuenta"
        descripcion="Con tu cuenta de vecino envías reportes y recibes avisos de su avance."
        aviso={
          sinServidor ? (
            <Callout tone="warn">
              Esta es una versión de demostración, sin servidor de cuentas: no se puede crear una cuenta.
              Para probarlo con usuarios, la app debe estar conectada a la API.
            </Callout>
          ) : (
            <DataNotice className="mb-0" />
          )
        }
        pie={
          <p>
            ¿Ya tienes cuenta?{" "}
            <Link href={loginHref} className="font-semibold text-sun underline-offset-4 hover:underline">
              Inicia sesión
            </Link>
          </p>
        }
        lateral={
          <div>
            <p className="font-bloque text-xl leading-tight text-[#f3f1ed] sm:text-2xl">
              Vecino de Ate <span className="text-sun">verificado</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Esto es lo que pide la Municipalidad de Ate para registrarte. Se va marcando mientras llenas tus
              datos.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <div
                className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Datos completos"
                aria-valuemin={0}
                aria-valuemax={requisitos.length}
                aria-valuenow={listos}
              >
                <div
                  className="h-full rounded-full bg-[#4ade80] transition-[width] duration-300"
                  style={{ width: `${(listos / requisitos.length) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs text-white/60">
                {listos}/{requisitos.length}
              </span>
            </div>
            <ListaChecks items={requisitos} className="mt-6" />
            <p className="mt-7 rounded-xl border border-white/10 bg-[#141311]/80 px-4 py-3 text-[13px] leading-relaxed text-white/60">
              Tu nombre y tus datos no se publican. En el mapa solo se muestran el problema, la ubicación y su
              estado.
            </p>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-7" noValidate>
          {/* 1 · Identidad */}
          <fieldset>
            <legend className="sr-only">Identidad</legend>
            {titulo(1, "Identidad")}
            <div className="space-y-4">
              <Field
                id="reg-dni"
                label="DNI"
                optional
                hint={ayudaDni}
                error={
                  dniLookup === "not_found"
                    ? "No encontramos ese DNI en RENIEC. Revísalo, o escribe tu nombre a mano."
                    : null
                }
              >
                <div className="relative">
                  <input
                    id="reg-dni"
                    inputMode="numeric"
                    maxLength={8}
                    value={form.dni}
                    onChange={(e) => update("dni", e.target.value.replace(/\D/g, ""))}
                    placeholder="8 dígitos"
                    aria-invalid={dniLookup === "not_found"}
                    className={cn(inputClass, "pr-10 font-mono tracking-[0.18em]")}
                  />
                  {dniLookup === "loading" && (
                    <Loader2
                      aria-hidden="true"
                      className="absolute right-3 top-1/2 size-5 -translate-y-1/2 animate-spin text-fg-subtle"
                    />
                  )}
                  {dniLookup === "found" && (
                    <ShieldCheck
                      aria-hidden="true"
                      className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-ok"
                    />
                  )}
                </div>
                {dniLookup === "found" && (
                  <p className="mt-1.5 text-[13px] font-medium text-ok">Nombre verificado con RENIEC.</p>
                )}
              </Field>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label htmlFor="reg-nombre" className="text-sm font-semibold">
                    Nombre completo
                  </label>
                  {!nameEditable && (
                    <button
                      type="button"
                      onClick={() => setNameEditable(true)}
                      className="inline-flex items-center gap-1 rounded text-xs font-semibold text-sun underline-offset-4 hover:underline focus-ring"
                    >
                      <Pencil aria-hidden="true" className="size-3" /> Editar
                    </button>
                  )}
                </div>
                <input
                  id="reg-nombre"
                  required
                  autoComplete="name"
                  readOnly={!nameEditable}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Nombre y apellido"
                  className={cn(inputClass, !nameEditable && "bg-surface-2")}
                />
              </div>
            </div>
          </fieldset>

          {/* 2 · Contacto */}
          <fieldset>
            <legend className="sr-only">Contacto</legend>
            {titulo(2, "Contacto")}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="reg-cel" label="Celular" optional>
                <input
                  id="reg-cel"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="999 999 999"
                  className={inputClass}
                />
              </Field>
              <Field id="reg-email" label="Correo electrónico">
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="tu@correo.com"
                  className={inputClass}
                />
              </Field>
            </div>
          </fieldset>

          {/* 3 · Seguridad */}
          <fieldset>
            <legend className="sr-only">Seguridad</legend>
            {titulo(3, "Seguridad")}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="reg-pass" label="Contraseña">
                <div className="relative">
                  <input
                    id="reg-pass"
                    type={verClave ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD}
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    className={cn(inputClass, "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setVerClave((v) => !v)}
                    aria-label={verClave ? "Ocultar contraseñas" : "Mostrar contraseñas"}
                    aria-pressed={verClave}
                    className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-white/55 hover:text-white focus-ring"
                  >
                    {verClave ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                  </button>
                </div>
              </Field>
              <Field id="reg-pass2" label="Repite la contraseña">
                <input
                  id="reg-pass2"
                  type={verClave ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={(e) => update("confirm", e.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px]" aria-live="polite">
              <li className={claveLista ? "text-ok" : "text-white/50"}>
                {claveLista ? "✓" : "•"} Al menos {MIN_PASSWORD} caracteres
              </li>
              <li className={claveIgual ? "text-ok" : "text-white/50"}>
                {claveIgual ? "✓" : "•"} Las dos contraseñas coinciden
              </li>
            </ul>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={loading || sinServidor} className={cn(BOTON_ACCESO, "h-12")}>
            {loading ? "Creando cuenta…" : "Crear cuenta"}
            {!loading && <UserPlus aria-hidden="true" />}
          </Button>
        </form>
      </MarcoAcceso>
    </SiteShell>
  );
}

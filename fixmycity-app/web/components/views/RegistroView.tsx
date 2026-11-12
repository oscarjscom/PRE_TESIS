"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Pencil, ShieldCheck, UserPlus } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, cardClass, inputClass } from "@/components/ui/kit";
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

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md animate-rise px-4 py-10 sm:px-6 md:py-14">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">Crear cuenta</h1>
          <p className="mt-2 text-[15px] text-fg-muted">
            Con tu cuenta de vecino envías reportes y recibes avisos de su avance.
          </p>
        </div>

        {sinServidor ? (
          <Callout tone="warn" className="mt-6">
            Esta es una versión de demostración, sin servidor de cuentas: no se puede crear una cuenta.
            Para probarlo con usuarios, la app debe estar conectada a la API.
          </Callout>
        ) : (
          <DataNotice className="mt-6" />
        )}

        <form onSubmit={handleSubmit} className={cn(cardClass, "mt-6 space-y-4 p-5 sm:p-6")} noValidate>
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
                  className="inline-flex items-center gap-1 rounded text-xs font-semibold text-brand underline-offset-4 hover:underline focus-ring"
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
          <Field id="reg-pass" label="Contraseña" hint={`Al menos ${MIN_PASSWORD} caracteres.`}>
            <input
              id="reg-pass"
              type="password"
              required
              autoComplete="new-password"
              minLength={MIN_PASSWORD}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field id="reg-pass2" label="Repite la contraseña">
            <input
              id="reg-pass2"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)}
              className={inputClass}
            />
          </Field>

          {error && (
            <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={loading || sinServidor} className="w-full">
            {loading ? "Creando cuenta…" : "Crear cuenta"}
            {!loading && <UserPlus aria-hidden="true" />}
          </Button>
          <p className="text-[13px] leading-relaxed text-fg-subtle">
            Tu nombre y tus datos no se publican. En el mapa solo se muestran el problema, la
            ubicación y su estado.
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-fg-muted">
          ¿Ya tienes cuenta?{" "}
          <Link href={loginHref} className="font-semibold text-brand underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </main>
    </SiteShell>
  );
}

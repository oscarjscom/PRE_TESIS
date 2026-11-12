"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Pencil, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";
import { api, ApiError } from "@/lib/api";

type DniLookup = "idle" | "loading" | "found" | "not_found" | "error";

const DNI_LOOKUP_DEBOUNCE_MS = 500;

const inputClass =
  "h-12 w-full rounded-md border border-ink/20 bg-paper px-4 text-ink outline-none transition duration-200 placeholder:text-ink/60 focus:border-signal focus:ring-2 focus:ring-signal/30";

const MIN_PASSWORD = 8;

export function RegistroView() {
  const { register, session, ready } = useAuth();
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

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="CUENTA" accent={2} shapes={6} />
      <AppNav actions={[{ name: "Iniciar sesión", href: loginHref }]} />

      <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-8 md:py-14">
        <header className="mb-8 flex items-center gap-4 border-b-2 border-ink pb-4">
          <span className="font-mono text-xs text-signal-strong">(08)</span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">
              Cuenta de vecino
            </p>
            <h1 className="font-display text-4xl leading-none md:text-5xl">Crear cuenta</h1>
          </div>
        </header>

        <DataNotice />

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-md bg-card p-5 shadow-document ring-1 ring-ink/10 md:p-6"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              DNI <span className="font-normal text-ink/65">(opcional, para verificar tu identidad)</span>
            </span>
            <div className="relative">
              <input
                inputMode="numeric"
                maxLength={8}
                value={form.dni}
                onChange={(e) => update("dni", e.target.value.replace(/\D/g, ""))}
                placeholder="12345678"
                className={inputClass}
              />
              {dniLookup === "loading" && (
                <Loader2
                  aria-hidden="true"
                  className="absolute right-3 top-1/2 size-5 -translate-y-1/2 animate-spin text-ink/50"
                />
              )}
            </div>
            {dniLookup === "idle" && (
              <span className="mt-1 block text-xs text-ink/65">
                Lo validamos contra RENIEC y completamos tu nombre automáticamente. No guardamos tu
                DNI, solo el resultado de la verificación.
              </span>
            )}
            {dniLookup === "found" && (
              <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-safe">
                <ShieldCheck aria-hidden="true" size={14} /> Nombre verificado con RENIEC.
              </span>
            )}
            {dniLookup === "not_found" && (
              <span className="mt-1 block text-xs text-destructive">
                No encontramos ese DNI en RENIEC. Revísalo, o escribe tu nombre manualmente.
              </span>
            )}
            {dniLookup === "error" && (
              <span className="mt-1 block text-xs text-signal-strong">
                No pudimos consultar RENIEC ahora mismo. Escribe tu nombre y verifica tu identidad
                después desde tu perfil.
              </span>
            )}
          </label>
          <label className="block">
            <span className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Nombre completo</span>
              {!nameEditable && (
                <button
                  type="button"
                  onClick={() => setNameEditable(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-steel underline-offset-4 hover:underline"
                >
                  <Pencil aria-hidden="true" size={12} /> Editar
                </button>
              )}
            </span>
            <input
              required
              autoComplete="name"
              readOnly={!nameEditable}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Nombre y apellido"
              className={`${inputClass} ${!nameEditable ? "bg-paper/60 text-ink/80" : ""}`}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Celular <span className="font-normal text-ink/65">(opcional)</span>
            </span>
            <input
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+51 999 999 999"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Correo electrónico</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="tu@correo.com"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Contraseña</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={MIN_PASSWORD}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder={`Al menos ${MIN_PASSWORD} caracteres`}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Repite la contraseña</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)}
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={loading} className="h-12 w-full font-bold">
            {loading ? "Creando cuenta…" : "Crear cuenta"}
            {!loading && <UserPlus aria-hidden="true" />}
          </Button>
          <p className="text-xs leading-5 text-ink/65">
            Tu nombre y tus datos no se publican. En el mapa solo se muestran el problema, la
            ubicación y su estado.
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-ink/75">
          ¿Ya tienes cuenta?{" "}
          <Link href={loginHref} className="font-bold text-signal-strong underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </main>
      <AppFooter />
    </div>
  );
}

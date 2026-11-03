"use client";

import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";

const inputClass =
  "h-12 w-full rounded-md border border-ink/20 bg-paper px-4 text-ink outline-none transition duration-200 placeholder:text-ink/60 focus:border-signal focus:ring-2 focus:ring-signal/30";

const MIN_PASSWORD = 8;

export function RegistroView() {
  const { register, session, ready } = useAuth();
  const router = useRouter();
  const [next, setNext] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNext(readNextPath());
  }, []);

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
    setLoading(true);
    setError(null);
    try {
      await register({
        name: form.name,
        phone: form.phone,
        email: form.email,
        password: form.password,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
      setLoading(false);
    }
  }

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <div className="relative isolate min-h-screen bg-paper text-ink">
      <Backdrop word="CUENTA" accent={2} shapes={6} />
      <AppNav actions={[{ name: "Iniciar sesión", href: loginHref }]} />

      <main className="mx-auto max-w-md px-4 py-10 sm:px-8 md:py-14">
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
            <span className="mb-2 block text-sm font-semibold">Nombre completo</span>
            <input
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Nombre y apellido"
              className={inputClass}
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
    </div>
  );
}

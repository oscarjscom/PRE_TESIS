"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, cardClass, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

export function LoginView() {
  const { login, session, ready } = useAuth();
  const { mode } = useReports();
  const sinServidor = mode === "demo";
  const router = useRouter();
  const [next, setNext] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNext(readNextPath());
  }, []);

  // Si ya hay una sesión abierta, se continúa directamente.
  useEffect(() => {
    if (!ready || !session) return;
    router.replace(
      readNextPath() ?? (session.user.role === "administrador" ? "/municipalidad" : "/ciudadano"),
    );
  }, [ready, session, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
      setLoading(false);
    }
  }

  const signupHref = next ? `/registro?next=${encodeURIComponent(next)}` : "/registro";

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md animate-rise px-4 py-10 sm:px-6 md:py-16">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">Iniciar sesión</h1>
          <p className="mt-2 text-[15px] text-fg-muted">
            Entra con tu cuenta de vecino para reportar y seguir tus casos.
          </p>
        </div>

        {sinServidor ? (
          <Callout tone="warn" className="mt-6">
            Esta es una versión de demostración, sin servidor de cuentas: no se puede iniciar sesión.
            Para probarlo con usuarios, la app debe estar conectada a la API.
          </Callout>
        ) : (
          <DataNotice className="mt-6" />
        )}

        <form onSubmit={handleSubmit} className={cn(cardClass, "mt-6 space-y-4 p-5 sm:p-6")} noValidate>
          <Field id="login-email" label="Correo electrónico">
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="tu@correo.com"
              className={inputClass}
            />
          </Field>
          <Field id="login-pass" label="Contraseña">
            <input
              id="login-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              className={inputClass}
            />
          </Field>
          {error && (
            <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={loading || sinServidor || !email || !password} className="w-full">
            {loading ? "Verificando…" : "Entrar"}
            {!loading && <LogIn aria-hidden="true" />}
          </Button>
          <p className="text-center text-sm">
            <Link
              href="/olvide-contrasena"
              className="font-semibold text-brand underline-offset-4 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-fg-muted">
          ¿Aún no tienes cuenta?{" "}
          <Link href={signupHref} className="font-semibold text-brand underline-offset-4 hover:underline">
            Crea tu cuenta de vecino
          </Link>
        </p>
        <p className="mt-2 text-center text-[13px] text-fg-subtle">
          ¿Eres personal municipal?{" "}
          <Link href="/municipalidad" className="font-semibold underline-offset-4 hover:underline">
            Ingresa al portal municipal
          </Link>
        </p>
      </main>
    </SiteShell>
  );
}

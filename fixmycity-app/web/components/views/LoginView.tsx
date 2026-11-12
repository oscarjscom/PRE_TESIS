"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";

const inputClass =
  "h-12 w-full rounded-md border border-ink/20 bg-paper px-4 text-ink outline-none transition duration-200 placeholder:text-ink/60 focus:border-signal focus:ring-2 focus:ring-signal/30";

export function LoginView() {
  const { login, session, ready } = useAuth();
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
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="ACCESO" accent={1} shapes={6} />
      <AppNav links={[{ name: "Mapa público", href: "/reportes" }]} />

      <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-8 md:py-14">
        <header className="mb-8 flex items-center gap-4 border-b-2 border-ink pb-4">
          <span className="font-mono text-xs text-signal-strong">(07)</span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">
              Cuenta
            </p>
            <h1 className="font-display text-4xl leading-none md:text-5xl">Iniciar sesión</h1>
          </div>
        </header>

        <DataNotice />

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-md bg-card p-5 shadow-document ring-1 ring-ink/10 md:p-6"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Correo electrónico</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Contraseña</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={loading} className="h-12 w-full font-bold">
            {loading ? "Verificando…" : "Entrar"}
            {!loading && <LogIn aria-hidden="true" />}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/75">
          ¿Aún no tienes cuenta?{" "}
          <Link href={signupHref} className="font-bold text-signal-strong underline-offset-4 hover:underline">
            Crea tu cuenta de vecino
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-ink/65">
          Personal municipal: también puedes ingresar desde el{" "}
          <Link href="/municipalidad" className="font-semibold underline-offset-4 hover:underline">
            portal municipal
          </Link>
          .
        </p>
      </main>
      <AppFooter />
    </div>
  );
}

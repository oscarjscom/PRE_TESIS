"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, cardClass, inputClass } from "@/components/ui/kit";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const MIN_PASSWORD = 8;

export function RestablecerContrasenaView() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token"));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    if (password.length < MIN_PASSWORD) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar la contraseña.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md animate-rise px-4 py-10 sm:px-6 md:py-16">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">Nueva contraseña</h1>
          <p className="mt-2 text-[15px] text-fg-muted">Elige una contraseña nueva para tu cuenta.</p>
        </div>

        {token === null ? (
          <Callout tone="warn" className="mt-6">
            Este enlace no es válido. Pide uno nuevo desde{" "}
            <Link href="/olvide-contrasena" className="font-semibold underline">
              Recuperar contraseña
            </Link>
            .
          </Callout>
        ) : done ? (
          <Callout tone="ok" className="mt-6">
            Tu contraseña se actualizó. Por seguridad se cerraron las sesiones abiertas en otros
            dispositivos.{" "}
            <Link href="/login" className="font-semibold underline">
              Iniciar sesión
            </Link>
          </Callout>
        ) : (
          <form onSubmit={handleSubmit} className={cn(cardClass, "mt-6 space-y-4 p-5 sm:p-6")} noValidate>
            <Field id="nueva-pass" label="Contraseña nueva" hint={`Mínimo ${MIN_PASSWORD} caracteres.`}>
              <input
                id="nueva-pass"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className={inputClass}
              />
            </Field>
            <Field id="nueva-pass-2" label="Repite la contraseña">
              <input
                id="nueva-pass-2"
                type="password"
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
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
            <Button
              type="submit"
              size="lg"
              disabled={loading || token === undefined || !password || !confirm}
              className="w-full"
            >
              {loading ? "Guardando…" : "Cambiar contraseña"}
              {!loading && <KeyRound aria-hidden="true" />}
            </Button>
          </form>
        )}
      </main>
    </SiteShell>
  );
}

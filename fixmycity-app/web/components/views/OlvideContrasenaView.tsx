"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, cardClass, inputClass } from "@/components/ui/kit";
import { api } from "@/lib/api";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

export function OlvideContrasenaView() {
  const { mode } = useReports();
  const sinServidor = mode === "demo";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.forgotPassword(email.trim());
      setSent(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la solicitud.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md animate-rise px-4 py-10 sm:px-6 md:py-16">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">Recuperar contraseña</h1>
          <p className="mt-2 text-[15px] text-fg-muted">
            Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva.
          </p>
        </div>

        {sinServidor && (
          <Callout tone="warn" className="mt-6">
            Esta es una versión de demostración, sin servidor de cuentas: no se puede recuperar la contraseña.
          </Callout>
        )}

        {sent ? (
          <Callout tone="ok" className="mt-6">
            {sent} Revisa también la carpeta de spam. El enlace vence en una hora.
          </Callout>
        ) : (
          <form onSubmit={handleSubmit} className={cn(cardClass, "mt-6 space-y-4 p-5 sm:p-6")} noValidate>
            <Field id="olvide-email" label="Correo electrónico">
              <input
                id="olvide-email"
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
            {error && (
              <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={loading || sinServidor || !email} className="w-full">
              {loading ? "Enviando…" : "Enviar enlace"}
              {!loading && <Mail aria-hidden="true" />}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-fg-muted">
          <Link href="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
            Volver a iniciar sesión
          </Link>
        </p>
      </main>
    </SiteShell>
  );
}

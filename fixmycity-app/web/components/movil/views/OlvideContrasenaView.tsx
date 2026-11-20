"use client";

// COPIA PARA EL CELULAR de components/views/OlvideContrasenaView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

// Recuperar contraseña (paso 1): el vecino escribe su correo y la API le manda un enlace.
// La lógica es la de Rony (api.forgotPassword); aquí solo cambia el diseño, con la misma
// ventana oscura de "Iniciar sesión" y "Crear cuenta".

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Clock, KeyRound, Mail, MailCheck, ShieldCheck } from "lucide-react";
import { LogoTexto } from "@/components/Logo";
import { BOTON_ACCESO, MarcoAcceso } from "@/components/MarcoAcceso";
import { SiteShell } from "@/components/movil/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, inputClass } from "@/components/ui/kit";
import { api } from "@/lib/api";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const PASOS = [
  { icono: Mail, titulo: "Escribe tu correo", texto: "El mismo con el que creaste tu cuenta de vecino." },
  { icono: MailCheck, titulo: "Abre el enlace", texto: "Te llega un correo de FixMyCity. Revisa también spam." },
  { icono: KeyRound, titulo: "Elige una contraseña nueva", texto: "Y vuelves a entrar como siempre." },
];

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
    <SiteShell publica sinBarra>
      <MarcoAcceso
        titulo="Recuperar contraseña"
        descripcion="Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva."
        aviso={
          sinServidor ? (
            <Callout tone="warn">
              Esta es una versión de demostración, sin servidor de cuentas: no se puede recuperar la contraseña.
            </Callout>
          ) : undefined
        }
        pie={
          sent ? undefined : (
            <p>
              ¿Ya la recordaste?{" "}
              <Link href="/login" className="font-semibold text-sun underline-offset-4 hover:underline">
                Volver a iniciar sesión
              </Link>
            </p>
          )
        }
        lateral={
          <div className="flex h-full flex-col">
            <LogoTexto className="text-4xl sm:text-5xl" />
            <p className="mt-4 font-bloque text-xl leading-tight text-[#f3f1ed] sm:text-2xl">
              Recupera tu cuenta
              <br />
              <span className="text-sun">en 3 pasos</span>
            </p>
            <ol className="mt-7 space-y-4">
              {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
                <li key={titulo} className="flex gap-3">
                  <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                    <Icono aria-hidden="true" className="size-5" />
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[#141311] font-mono text-[10px] font-bold text-sun ring-1 ring-sun/40">
                      {i + 1}
                    </span>
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{titulo}</span>
                    <span className="block text-[13px] text-white/60">{texto}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-auto pt-8">
              <p className="flex gap-2.5 rounded-xl border border-white/10 bg-[#141311]/80 px-4 py-3 text-[13px] leading-relaxed text-white/60">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#4ade80]" />
                Por seguridad, siempre mostramos el mismo mensaje, exista o no una cuenta con ese correo.
              </p>
            </div>
          </div>
        }
      >
        {sent ? (
          <div className="animate-rise text-center" aria-live="polite">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-ok-soft text-ok">
              <MailCheck aria-hidden="true" className="size-8" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-white">Revisa tu correo</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/70">{sent}</p>
            <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-[13px] text-white/60">
              <li className="flex items-center gap-2.5">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-sun" />
                Si no lo ves, revisa también la carpeta de spam.
              </li>
              <li className="flex items-center gap-2.5">
                <Clock aria-hidden="true" className="size-4 shrink-0 text-sun" />
                El enlace vence en una hora y sirve una sola vez.
              </li>
            </ul>
            <div className="mt-7 flex flex-col gap-2.5">
              <Button asChild size="lg" className={cn(BOTON_ACCESO, "h-12")}>
                <Link href="/login">Volver a iniciar sesión</Link>
              </Button>
              <button
                type="button"
                onClick={() => setSent(null)}
                className="rounded text-sm font-semibold text-white/60 underline-offset-4 hover:text-white hover:underline focus-ring"
              >
                Usar otro correo
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            <Button
              type="submit"
              size="lg"
              disabled={loading || sinServidor || !email}
              className={cn(BOTON_ACCESO, "mt-2 h-12")}
            >
              {loading ? "Enviando…" : "Enviar enlace"}
              {!loading && <Mail aria-hidden="true" />}
            </Button>
          </form>
        )}
      </MarcoAcceso>
    </SiteShell>
  );
}

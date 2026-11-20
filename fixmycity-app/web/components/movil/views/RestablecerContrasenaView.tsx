"use client";

// COPIA PARA EL CELULAR de components/views/RestablecerContrasenaView.tsx.
// Se puede cambiar libremente: la web sigue usando el original. Los datos vienen de las
// mismas funciones (lib/api, lib/auth, lib/reports-store), así que no toca el backend.

// Recuperar contraseña (paso 2): se abre desde el enlace del correo (?token=…) y el vecino
// elige su contraseña nueva. La lógica es la de Rony (token del enlace, validaciones y
// api.resetPassword); aquí solo cambia el diseño, igual al de "Crear cuenta".

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CircleCheckBig, Eye, EyeOff, KeyRound, LinkIcon, LogOut } from "lucide-react";
import { BOTON_ACCESO, ListaChecks, MarcoAcceso } from "@/components/MarcoAcceso";
import { SiteShell } from "@/components/movil/SiteShell";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/kit";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const MIN_PASSWORD = 8;

export function RestablecerContrasenaView() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [verClave, setVerClave] = useState(false);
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

  // Marcas que se van poniendo en verde mientras el vecino escribe (solo visual: la
  // validación real es la de handleSubmit y la del backend).
  const largoOk = password.length >= MIN_PASSWORD;
  const igualOk = largoOk && password === confirm;

  return (
    <SiteShell publica sinBarra>
      <MarcoAcceso
        titulo="Nueva contraseña"
        descripcion="Elige una contraseña nueva para tu cuenta."
        pie={
          done || token === null ? undefined : (
            <p>
              ¿El enlace no funciona?{" "}
              <Link href="/olvide-contrasena" className="font-semibold text-sun underline-offset-4 hover:underline">
                Pide uno nuevo
              </Link>
            </p>
          )
        }
        lateral={
          <div className="flex h-full flex-col">
            <p className="font-bloque text-xl leading-tight text-[#f3f1ed] sm:text-2xl">
              Una clave <span className="text-sun">segura</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Se va marcando mientras la escribes.
            </p>
            <ListaChecks
              className="mt-6"
              items={[
                {
                  texto: `Al menos ${MIN_PASSWORD} caracteres`,
                  detalle: "Mezcla letras y números para que sea más difícil de adivinar.",
                  hecho: largoOk,
                },
                { texto: "Las dos contraseñas coinciden", detalle: "Escríbela igual en los dos campos.", hecho: igualOk },
              ]}
            />
            <ul className="mt-auto space-y-2.5 pt-8 text-[13px] leading-relaxed text-white/60">
              <li className="flex gap-2.5 rounded-xl border border-white/10 bg-[#141311]/80 px-4 py-3">
                <LinkIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-sun" />
                El enlace del correo sirve una sola vez y vence en una hora.
              </li>
              <li className="flex gap-2.5 rounded-xl border border-white/10 bg-[#141311]/80 px-4 py-3">
                <LogOut aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-sun" />
                Al cambiarla, se cierran tus sesiones abiertas en otros dispositivos.
              </li>
            </ul>
          </div>
        }
      >
        {token === null ? (
          <div className="animate-rise text-center" role="alert">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-warn-soft text-warn">
              <LinkIcon aria-hidden="true" className="size-8" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-white">Este enlace no es válido</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/70">
              Puede que esté incompleto. Pide uno nuevo y ábrelo desde el correo que te llegue.
            </p>
            <Button asChild size="lg" className={cn(BOTON_ACCESO, "mt-7 h-12")}>
              <Link href="/olvide-contrasena">Pedir un enlace nuevo</Link>
            </Button>
          </div>
        ) : done ? (
          <div className="animate-rise text-center" aria-live="polite">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-ok-soft text-ok">
              <CircleCheckBig aria-hidden="true" className="size-8" />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-white">Tu contraseña se actualizó</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/70">
              Por seguridad se cerraron las sesiones abiertas en otros dispositivos.
            </p>
            <Button asChild size="lg" className={cn(BOTON_ACCESO, "mt-7 h-12")}>
              <Link href="/login">Iniciar sesión</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Field id="nueva-pass" label="Contraseña nueva" hint={`Mínimo ${MIN_PASSWORD} caracteres.`}>
              <div className="relative">
                <input
                  id="nueva-pass"
                  type={verClave ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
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
            <Field id="nueva-pass-2" label="Repite la contraseña">
              <input
                id="nueva-pass-2"
                type={verClave ? "text" : "password"}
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
              className={cn(BOTON_ACCESO, "mt-2 h-12")}
            >
              {loading ? "Guardando…" : "Cambiar contraseña"}
              {!loading && <KeyRound aria-hidden="true" />}
            </Button>
          </form>
        )}
      </MarcoAcceso>
    </SiteShell>
  );
}

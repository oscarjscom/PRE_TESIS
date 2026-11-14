"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Bell, Camera, Eye, EyeOff, LogIn, MapPinned } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { LogoTexto } from "@/components/Logo";
import { BOTON_ACCESO, MarcoAcceso } from "@/components/MarcoAcceso";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const VENTAJAS = [
  { icono: Camera, titulo: "Reporta con foto", texto: "Bache, vereda, luz, basura o agua: en tres pasos." },
  { icono: MapPinned, titulo: "Marca el punto exacto", texto: "Con tu ubicación, la cuadrilla llega sin perderse." },
  { icono: Bell, titulo: "Sigue tu caso", texto: "Te avisamos cuando la municipalidad avanza." },
];

export function LoginView() {
  const { login, session, ready } = useAuth();
  const { mode, reports } = useReports();
  const sinServidor = mode === "demo";
  const router = useRouter();
  const [next, setNext] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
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
      <MarcoAcceso
        titulo="Iniciar sesión"
        descripcion="Entra con tu cuenta de vecino para reportar y seguir tus casos."
        aviso={
          sinServidor ? (
            <Callout tone="warn">
              Esta es una versión de demostración, sin servidor de cuentas: no se puede iniciar sesión.
              Para probarlo con usuarios, la app debe estar conectada a la API.
            </Callout>
          ) : (
            <DataNotice className="mb-0" />
          )
        }
        pie={
          <>
            <p>
              ¿Aún no tienes cuenta?{" "}
              <Link href={signupHref} className="font-semibold text-sun underline-offset-4 hover:underline">
                Crea tu cuenta de vecino
              </Link>
            </p>
            <p className="text-[13px] text-white/45">
              ¿Eres personal municipal?{" "}
              <Link href="/municipalidad" className="font-semibold text-white/70 underline-offset-4 hover:underline">
                Ingresa al portal municipal
              </Link>
            </p>
          </>
        }
        lateral={
          <div className="flex h-full flex-col">
            <LogoTexto className="text-4xl sm:text-5xl" />
            <p className="mt-4 font-bloque text-xl leading-tight text-[#f3f1ed] sm:text-2xl">
              Tu barrio reporta
              <br />
              <span className="text-sun">&amp;</span> Ate lo resuelve
            </p>
            <ul className="mt-7 space-y-4">
              {VENTAJAS.map(({ icono: Icono, titulo, texto }) => (
                <li key={titulo} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                    <Icono aria-hidden="true" className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{titulo}</span>
                    <span className="block text-[13px] text-white/60">{texto}</span>
                  </span>
                </li>
              ))}
            </ul>
            {reports.length > 0 && (
              <p className="mt-auto pt-8 text-[13px] text-white/55">
                <span className="mr-2 inline-block size-2 rounded-full bg-[#4ade80] align-middle" />
                {reports.length} reportes de vecinos de Ate en el mapa
              </p>
            )}
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            <div className="relative">
              <input
                id="login-pass"
                type={verClave ? "text" : "password"}
                required
                autoComplete="current-password"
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
                aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={verClave}
                className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-white/55 hover:text-white focus-ring"
              >
                {verClave ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
              </button>
            </div>
          </Field>
          {error && (
            <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
              {error}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            disabled={loading || sinServidor || !email || !password}
            className={cn(BOTON_ACCESO, "mt-2 h-12")}
          >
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
      </MarcoAcceso>
    </SiteShell>
  );
}

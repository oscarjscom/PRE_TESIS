"use client";

// INGRESO DE LA APP DEL CELULAR (la web usa components/views/LoginView.tsx).
// Es lo primero que ve el vecino al abrir la app sin sesión. Tiene dos modos:
// - Vecino: entra a la app (inicio).
// - Municipalidad: entra al panel municipal.
// Usa la misma función login() de lib/auth; el modo solo pide el rol correcto
// ("usuario" o "administrador"), igual que ya lo hace el ingreso del panel municipal.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Building2, Eye, EyeOff, LogIn, UserRound } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { LogoTexto } from "@/components/Logo";
import { SiteShell } from "@/components/movil/SiteShell";
import { inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { readNextPath } from "@/lib/navegacion";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

type Modo = "vecino" | "municipal";

const BOTON =
  "inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1c1a17] bg-sun py-3.5 text-base font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_rgba(243,241,237,0.85)] disabled:opacity-60 focus-ring";

export function LoginView() {
  const { login, session, ready } = useAuth();
  const { mode } = useReports();
  const sinServidor = mode === "demo";
  const router = useRouter();
  const [modo, setModo] = useState<Modo>("vecino");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => setNext(readNextPath()), []);

  // Con sesión abierta se continúa: el vecino a la app y el personal a su panel.
  useEffect(() => {
    if (!ready || !session) return;
    router.replace(session.user.role === "administrador" ? "/municipalidad" : (readNextPath() ?? "/"));
  }, [ready, session, router]);

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, modo === "municipal" ? "administrador" : "usuario");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
      setLoading(false);
    }
  }

  const registroHref = next ? `/registro?next=${encodeURIComponent(next)}` : "/registro";
  const municipal = modo === "municipal";

  return (
    <SiteShell publica sinBarra>
      <main className="relative isolate mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_50%_0%,rgb(163_74_28_/_0.35),transparent_70%)]"
        />
        <div className="text-center">
          <LogoTexto className="text-[2.6rem]" />
          <p className="mt-2 font-bloque text-sm uppercase tracking-wide text-white/70">
            Tu barrio reporta <span className="text-sun">&amp;</span> Ate lo resuelve
          </p>
        </div>

        {/* Selector de modo */}
        <div
          role="tablist"
          aria-label="Tipo de cuenta"
          className="mt-8 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1"
        >
          {(
            [
              { id: "vecino", texto: "Vecino", icono: UserRound },
              { id: "municipal", texto: "Municipalidad", icono: Building2 },
            ] as const
          ).map(({ id, texto, icono: Icono }) => {
            const on = modo === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setModo(id);
                  setError(null);
                }}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors focus-ring",
                  on ? "bg-sun text-[#1c1a17]" : "text-white/65",
                )}
              >
                <Icono aria-hidden="true" className="size-4" /> {texto}
              </button>
            );
          })}
        </div>

        <h1 className="mt-7 text-2xl font-extrabold text-white">
          {municipal ? "Panel municipal" : "Hola, vecino"}
        </h1>
        <p className="mt-1 text-[15px] text-white/60">
          {municipal
            ? "Entra con la cuenta institucional que te asignaron."
            : "Entra para reportar problemas de tu barrio y seguir tus casos."}
        </p>

        <DataNotice className="mb-0 mt-4" sinDemo={municipal} />

        <form onSubmit={entrar} className="mt-5 space-y-4" noValidate>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-white/80">
              {municipal ? "Correo institucional" : "Correo electrónico"}
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder={municipal ? "nombre@muniate.gob.pe" : "tu@correo.com"}
              className={cn(inputClass, "h-12 rounded-xl text-base")}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-white/80">Contraseña</span>
            <span className="relative block">
              <input
                type={verClave ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className={cn(inputClass, "h-12 rounded-xl pr-12 text-base")}
              />
              <button
                type="button"
                onClick={() => setVerClave((v) => !v)}
                aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={verClave}
                className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-white/55 focus-ring"
              >
                {verClave ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
              </button>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading || sinServidor || !email || !password} className={BOTON}>
            {loading ? "Verificando…" : "Entrar"}
            {!loading && <LogIn aria-hidden="true" className="size-5" />}
          </button>

          <p className="text-center text-sm">
            <Link href="/olvide-contrasena" className="font-semibold text-sun underline-offset-4 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </p>
        </form>

        <div className="mt-auto pt-10 text-center text-sm text-white/60">
          {municipal ? (
            <p>Las cuentas municipales las crea el administrador del sistema.</p>
          ) : (
            <p>
              ¿Aún no tienes cuenta?{" "}
              <Link href={registroHref} className="font-semibold text-sun underline-offset-4 hover:underline">
                Créala gratis
              </Link>
            </p>
          )}
        </div>
      </main>
    </SiteShell>
  );
}

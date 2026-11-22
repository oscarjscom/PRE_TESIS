"use client";

// Avisos para los vecinos (panel municipal): el personal publica mantenimientos, novedades o
// avisos importantes que se ven en la pestaña "De FixMyCity" de Notificaciones (web y app).
// Usa POST /api/avisos (solo administradores) y lee la lista con GET /api/avisos.
// Ojo: la API todavía no tiene ruta para borrar ni editar, así que antes de publicar se pide
// una confirmación.

import { useState, type FormEvent } from "react";
import { Check, Megaphone, Wrench, type LucideIcon } from "lucide-react";
import { MuniShell } from "@/components/MuniShell";
import { useAvisosFixMyCity, type TipoAvisoFixMyCity } from "@/components/avisos";
import { EmptyState, inputClass } from "@/components/ui/kit";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const MAX_TITULO = 150;
const MAX_MENSAJE = 1000;

const TIPOS: { id: TipoAvisoFixMyCity; nombre: string; pista: string; icono: LucideIcon }[] = [
  { id: "mantenimiento", nombre: "Mantenimiento", pista: "La plataforma estará en pausa", icono: Wrench },
  { id: "novedad", nombre: "Novedad", pista: "Algo nuevo o una mejora", icono: Megaphone },
  { id: "importante", nombre: "Importante", pista: "Se destaca en amarillo", icono: Megaphone },
];

const ICONO: Record<TipoAvisoFixMyCity, LucideIcon> = {
  mantenimiento: Wrench,
  novedad: Megaphone,
  importante: Megaphone,
};

const cardClass = "rounded-2xl border border-white/10 bg-[#1a1917]";

/** El aviso tal como lo ve el vecino. */
function TarjetaAviso({ tipo, titulo, mensaje, fecha }: { tipo: TipoAvisoFixMyCity; titulo: string; mensaje: string; fecha: string }) {
  const Icono = ICONO[tipo];
  return (
    <div
      className={cn(
        "flex gap-3.5 rounded-2xl border p-4",
        tipo === "importante" ? "border-sun/50 bg-sun/[0.06]" : "border-white/10 bg-[#161513]",
      )}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
        <Icono aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold [overflow-wrap:anywhere]">{titulo}</span>
        <span className="mt-1 block whitespace-pre-line text-sm leading-relaxed text-white/70 [overflow-wrap:anywhere]">{mensaje}</span>
        {fecha && <span className="mt-2 block font-mono text-xs text-white/45">{fecha}</span>}
      </span>
    </div>
  );
}

export function AvisosVecinosView() {
  const { session, logout } = useAuth();
  const { avisos, estado, recargar } = useAvisosFixMyCity();

  const [tipo, setTipo] = useState<TipoAvisoFixMyCity>("novedad");
  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null);

  const listo = titulo.trim().length > 0 && mensaje.trim().length > 0;

  function pedirConfirmacion(e: FormEvent) {
    e.preventDefault();
    if (!listo) return;
    setResultado(null);
    setConfirmando(true);
  }

  async function publicar() {
    if (!session) return;
    setPublicando(true);
    setResultado(null);
    try {
      await api.createAviso({ tipo, titulo: titulo.trim(), mensaje: mensaje.trim() }, session.token);
      setTitulo("");
      setMensaje("");
      setConfirmando(false);
      setResultado({ ok: true, texto: "Aviso publicado. Ya lo ven los vecinos en Notificaciones." });
      recargar();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setConfirmando(false);
      setResultado({ ok: false, texto: err instanceof Error ? err.message : "No se pudo publicar el aviso." });
    } finally {
      setPublicando(false);
    }
  }

  const boton =
    "inline-flex h-11 items-center justify-center rounded-xl border-2 border-[#1c1a17] bg-sun px-5 text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] disabled:cursor-not-allowed disabled:opacity-50 focus-ring";

  return (
    <MuniShell
      title="Avisos para los vecinos"
      description="Publica mantenimientos, novedades o avisos importantes. Los vecinos los ven en Notificaciones, pestaña «De FixMyCity»."
    >
      <div className="muni-escalon grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Nuevo aviso */}
        <section className={cn(cardClass, "p-5 md:p-6")} aria-labelledby="nuevo-aviso">
          <h2 id="nuevo-aviso" className="flex items-center gap-2.5 text-lg font-bold text-white">
            <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-sun" />
            Nuevo aviso
          </h2>

          <form onSubmit={pedirConfirmacion} className="mt-5 space-y-5">
            <div>
              <p id="tipo-aviso" className="text-sm font-semibold text-white">
                Tipo
              </p>
              <div role="group" aria-labelledby="tipo-aviso" className="mt-2 grid gap-2 sm:grid-cols-3">
                {TIPOS.map(({ id, nombre, pista, icono: Icono }) => {
                  const on = tipo === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setTipo(id);
                        setConfirmando(false);
                      }}
                      className={cn(
                        "flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors focus-ring",
                        on ? "border-sun bg-sun/10" : "border-white/12 bg-white/[0.03] hover:border-white/25",
                      )}
                    >
                      <Icono aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", on ? "text-sun" : "text-white/55")} />
                      <span>
                        <span className="block text-sm font-semibold text-white">{nombre}</span>
                        <span className="block text-xs text-white/50">{pista}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="aviso-titulo" className="text-sm font-semibold text-white">
                Título
              </label>
              <input
                id="aviso-titulo"
                value={titulo}
                onChange={(e) => {
                  setTitulo(e.target.value.slice(0, MAX_TITULO));
                  setConfirmando(false);
                }}
                placeholder="Ej.: Mantenimiento el sábado en la noche"
                className={cn(inputClass, "mt-1.5")}
              />
              <p className="mt-1 text-right text-xs tabular-nums text-white/40">
                {titulo.length}/{MAX_TITULO}
              </p>
            </div>

            <div>
              <label htmlFor="aviso-mensaje" className="text-sm font-semibold text-white">
                Mensaje
              </label>
              <textarea
                id="aviso-mensaje"
                value={mensaje}
                onChange={(e) => {
                  setMensaje(e.target.value.slice(0, MAX_MENSAJE));
                  setConfirmando(false);
                }}
                rows={5}
                placeholder="Cuéntales a los vecinos qué pasa y qué deben hacer (si deben hacer algo)."
                className={cn(inputClass, "mt-1.5 h-auto resize-y py-3 leading-relaxed")}
              />
              <p className="mt-1 text-right text-xs tabular-nums text-white/40">
                {mensaje.length}/{MAX_MENSAJE}
              </p>
            </div>

            {/* Así lo verá el vecino */}
            {listo && (
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Así lo verá el vecino</p>
                <TarjetaAviso tipo={tipo} titulo={titulo.trim()} mensaje={mensaje.trim()} fecha="Ahora" />
              </div>
            )}

            {confirmando ? (
              <div role="alertdialog" aria-label="Confirmar publicación" className="rounded-xl border border-sun/40 bg-sun/[0.07] p-4">
                <p className="text-sm font-semibold text-white">¿Publicar este aviso para todos los vecinos?</p>
                <p className="mt-1 text-[13px] text-white/60">Por ahora no se puede borrar ni editar desde el panel.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void publicar()} disabled={publicando} className={boton}>
                    {publicando ? "Publicando…" : "Sí, publicar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmando(false)}
                    disabled={publicando}
                    className="h-11 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/80 hover:border-white/30 hover:text-white focus-ring"
                  >
                    Seguir editando
                  </button>
                </div>
              </div>
            ) : (
              <button type="submit" disabled={!listo} className={boton}>
                Revisar y publicar
              </button>
            )}

            {resultado && (
              <p
                role="status"
                className={cn("flex items-center gap-2 text-sm font-medium", resultado.ok ? "text-[#4ade80]" : "text-[#ff8a7a]")}
              >
                {resultado.ok && <Check aria-hidden="true" className="size-4" />}
                {resultado.texto}
              </p>
            )}
          </form>
        </section>

        {/* Publicados */}
        <section className={cn(cardClass, "p-5 md:p-6")} aria-labelledby="publicados">
          <h2 id="publicados" className="flex items-center gap-2.5 text-lg font-bold text-white">
            <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-sun" />
            Publicados <span className="text-sm font-normal text-white/45">· {avisos.length}</span>
          </h2>
          <div className="mt-5">
            {estado === "cargando" && avisos.length === 0 ? (
              <p className="text-sm text-white/55" role="status">
                Cargando avisos…
              </p>
            ) : estado === "error" && avisos.length === 0 ? (
              <EmptyState icon={Megaphone} title="No pudimos cargar los avisos">
                <button
                  type="button"
                  onClick={recargar}
                  className="mt-3 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:border-white/30 hover:text-white focus-ring"
                >
                  Reintentar
                </button>
              </EmptyState>
            ) : avisos.length === 0 ? (
              <EmptyState icon={Megaphone} title="Todavía no hay avisos">
                Los que publiques aparecerán aquí y en las notificaciones de los vecinos.
              </EmptyState>
            ) : (
              <ul className="max-h-[36rem] space-y-2.5 overflow-y-auto pr-1 [scrollbar-color:rgb(255_255_255_/_0.18)_transparent] [scrollbar-width:thin]">
                {avisos.map((a) => (
                  <li key={a.id}>
                    <TarjetaAviso tipo={a.tipo} titulo={a.titulo} mensaje={a.mensaje} fecha={a.fecha} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </MuniShell>
  );
}

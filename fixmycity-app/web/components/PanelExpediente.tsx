"use client";

// Panel lateral del expediente (panel municipal). Se abre ENCIMA de la vista en la que estás
// (bandeja, cola de prioridad, mapa o resultados del buscador), así no pierdes tu lugar ni tus
// filtros. Entra desde la derecha con la vista oscurecida detrás y sus bloques aparecen uno
// tras otro. Dentro está todo lo que el personal necesita (estado, mapa, avances e IA).
// Teclado: Esc cierra, ← → pasan al anterior o siguiente de la lista desde la que se abrió.
// Al abrir un expediente por primera vez se avisa a la API (PATCH /visto) para que el vecino
// reciba "La municipalidad vio tu reporte"; la API solo lo marca la primera vez.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { ExpedienteDetalle } from "@/components/ExpedienteDetalle";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { CATEGORIAS } from "@/lib/categorias";
import type { Report, ReportUrgency } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

export const COLOR_URGENCIA: Record<ReportUrgency, string> = {
  Alta: "bg-[#e2462b] text-white",
  Media: "bg-[#ffb020] text-[#1c1a17]",
  Baja: "bg-[#4ade80] text-[#0f2f25]",
};

export function PanelExpediente({
  abiertoId,
  lista,
  onAbrir,
}: {
  /** Expediente abierto (null = panel cerrado). */
  abiertoId: string | null;
  /** Lista que se recorre con ← → (por ejemplo, la cola filtrada en su orden). */
  lista: Report[];
  /** Abre otro expediente, o cierra el panel con null. */
  onAbrir: (id: string | null) => void;
}) {
  const { reports, marcarVisto } = useReports();
  const avisados = useRef<Set<string>>(new Set());
  const [mostrarMapa, setMostrarMapa] = useState(false);
  const [montado, setMontado] = useState(false);
  const quieto = useReducedMotion();

  const indice = lista.findIndex((r) => r.id === abiertoId);
  // Si al cambiar su estado el caso sale de la lista (por ejemplo, se resolvió y dejó la cola),
  // el panel sigue mostrándolo hasta que lo cierres.
  const abierto = (indice >= 0 ? lista[indice] : reports.find((r) => r.id === abiertoId)) ?? null;

  useEffect(() => setMontado(true), []);

  // Al abrir el expediente se marca como visto, una sola vez por expediente (sin esperar la respuesta).
  const abiertoReal = abierto?.id;
  const yaVisto = Boolean(abierto?.vistoAt);
  useEffect(() => {
    if (!abiertoReal || yaVisto || avisados.current.has(abiertoReal)) return;
    avisados.current.add(abiertoReal);
    void marcarVisto(abiertoReal);
  }, [abiertoReal, yaVisto, marcarVisto]);

  const cerrar = useCallback(() => onAbrir(null), [onAbrir]);
  const mover = useCallback(
    (paso: number) => {
      if (lista.length === 0) return;
      const desde = indice >= 0 ? indice : paso > 0 ? -1 : 0;
      const sig = lista[(desde + paso + lista.length) % lista.length];
      if (sig) onAbrir(sig.id);
    },
    [indice, lista, onAbrir],
  );

  // Con el panel abierto: la página de atrás no se desplaza y funcionan las teclas.
  const hayAbierto = Boolean(abierto);
  useEffect(() => {
    if (!hayAbierto) return;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    const alTecla = (e: KeyboardEvent) => {
      const escribiendo = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        cerrar();
      } else if (escribiendo) return;
      else if (e.key === "ArrowLeft") mover(-1);
      else if (e.key === "ArrowRight") mover(1);
    };
    window.addEventListener("keydown", alTecla, true);
    return () => {
      html.style.overflow = antes;
      window.removeEventListener("keydown", alTecla, true);
    };
  }, [hayAbierto, cerrar, mover]);

  // El mapa del panel se crea cuando termina de entrar (así no se traba al abrir).
  const abiertoCodigo = abierto?.id;
  useEffect(() => {
    setMostrarMapa(false);
    if (!abiertoCodigo) return;
    const t = window.setTimeout(() => setMostrarMapa(true), quieto ? 0 : 450);
    return () => window.clearTimeout(t);
  }, [abiertoCodigo, quieto]);

  if (!montado) return null;

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <div className="zona-oscura fixed inset-0 z-[1200]" key="panel">
          <motion.div
            className="absolute inset-0 bg-black/65"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={cerrar}
          />
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-label={`Expediente ${abierto.code}`}
            initial={quieto ? { opacity: 0 } : { x: "105%" }}
            animate={quieto ? { opacity: 1 } : { x: 0 }}
            exit={quieto ? { opacity: 0 } : { x: "105%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden border-white/10 bg-[#161513] text-white shadow-[-30px_0_90px_-30px_rgba(0,0,0,0.9)] will-change-transform sm:inset-y-3 sm:right-3 sm:w-[min(620px,calc(100vw-24px))] sm:rounded-3xl sm:border"
          >
            {/* Barra del panel: código, posición y navegación */}
            <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-3 sm:px-5">
              <p className="font-mono text-sm font-semibold text-sun">{abierto.code}</p>
              {indice >= 0 && lista.length > 1 && (
                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-white/55">
                  {(indice + 1).toLocaleString("es-PE")} de {lista.length.toLocaleString("es-PE")}
                </span>
              )}
              <div className="ml-auto flex items-center gap-1.5">
                {lista.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => mover(-1)}
                      aria-label="Expediente anterior"
                      title="Anterior (←)"
                      className="grid size-9 place-items-center rounded-full border border-white/12 text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-ring"
                    >
                      <ChevronLeft aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => mover(1)}
                      aria-label="Expediente siguiente"
                      title="Siguiente (→)"
                      className="grid size-9 place-items-center rounded-full border border-white/12 text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-ring"
                    >
                      <ChevronRight aria-hidden="true" className="size-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={cerrar}
                  aria-label="Cerrar"
                  title="Cerrar (Esc)"
                  className="ml-1 grid size-9 place-items-center rounded-full bg-white/[0.08] text-white/85 transition-colors hover:bg-white/15 focus-ring"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>
            </div>

            {/* Contenido: entra bloque por bloque (se repite al pasar de expediente) */}
            <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:rgb(255_255_255_/_0.18)_transparent] [scrollbar-width:thin]">
              <div key={abierto.id} className="muni-cajon space-y-5 p-4 sm:p-5">
                <div className="relative h-56 overflow-hidden rounded-2xl bg-[#121110] sm:h-64">
                  {abierto.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={abierto.photoUrl}
                      alt={`Foto del reporte en ${abierto.address}`}
                      decoding="async"
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-white/20">
                      {(() => {
                        const Icono = CATEGORIAS[abierto.category].icon;
                        return <Icono aria-hidden="true" className="size-20" strokeWidth={1.4} />;
                      })()}
                    </span>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[abierto.status] }} />
                    {abierto.status}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]">
                    {abierto.address}
                  </h2>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-white/60">
                    <span>
                      {NOMBRE_CORTO[abierto.category]} · {abierto.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3.5" /> {abierto.zone}
                    </span>
                    {abierto.date && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays aria-hidden="true" className="size-3.5" /> {abierto.date}
                      </span>
                    )}
                    {abierto.urgency && (
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", COLOR_URGENCIA[abierto.urgency])}>
                        Urgencia {abierto.urgency.toLowerCase()}
                      </span>
                    )}
                  </p>
                  {abierto.description && (
                    <blockquote className="mt-4 border-l-2 border-sun pl-3 text-[15px] leading-relaxed text-white/90">
                      {abierto.description}
                    </blockquote>
                  )}
                </div>

                <ExpedienteDetalle report={abierto} mostrarMapa={mostrarMapa} onAbrirOtro={onAbrir} />
              </div>
            </div>
          </motion.article>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

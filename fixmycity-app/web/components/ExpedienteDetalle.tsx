"use client";

// Todo lo que el personal municipal necesita de un expediente, en un solo lugar (va dentro de
// la ventana de la galería de la bandeja): estado, avances para el vecino, ubicación en el
// mapa y clasificación de la IA. Usa las mismas funciones de siempre de lib/reports-store
// (setStatus y addNote → PATCH /status y POST /notes de la API): no hay llamadas nuevas.

import { useEffect, useState, type FormEvent } from "react";
import { Copy, MapPinOff, MessageSquareText, UserRound } from "lucide-react";
import { AiClassificationPanel } from "@/components/AiClassificationPanel";
import { BloqueDerivacion, LugaresCercanos } from "@/components/DerivacionExpediente";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { MapaPuntoOscuro } from "@/components/MapaPuntoOscuro";
import { inputClass } from "@/components/ui/kit";
import { ALL_STATUSES, type Report, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

export function ExpedienteDetalle({
  report,
  mostrarMapa,
  onAbrirOtro,
}: {
  report: Report;
  mostrarMapa: boolean;
  /** Abre otro expediente (por ejemplo, el posible duplicado). */
  onAbrirOtro?: (id: string) => void;
}) {
  const { reports, setStatus, addNote } = useReports();
  // Posibles duplicados que siguen sin resolverse (la API los calculó al cargar la lista).
  const duplicados = (report.posiblesDuplicados ?? [])
    .map((d) => ({ ...d, otro: reports.find((r) => r.id === d.id) }))
    .filter((d) => !d.otro || d.otro.status !== "Resuelto");
  const [guardando, setGuardando] = useState(false);
  const [errorEstado, setErrorEstado] = useState<string | null>(null);
  const [nota, setNota] = useState("");
  const [guardandoNota, setGuardandoNota] = useState(false);
  const [errorNota, setErrorNota] = useState<string | null>(null);

  useEffect(() => {
    setNota("");
    setErrorNota(null);
    setErrorEstado(null);
  }, [report.id]);

  async function cambiarEstado(next: ReportStatus) {
    setGuardando(true);
    setErrorEstado(null);
    try {
      await setStatus(report.id, next);
    } catch (err) {
      setErrorEstado(err instanceof Error ? err.message : "No se pudo cambiar el estado.");
    } finally {
      setGuardando(false);
    }
  }

  async function agregarAvance(e: FormEvent) {
    e.preventDefault();
    if (!nota.trim()) return;
    setGuardandoNota(true);
    setErrorNota(null);
    try {
      await addNote(report.id, nota);
      setNota("");
    } catch (err) {
      setErrorNota(err instanceof Error ? err.message : "No se pudo guardar el avance.");
    } finally {
      setGuardandoNota(false);
    }
  }

  return (
    <div className="space-y-6">
      {duplicados.length > 0 && (
        <section
          aria-label="Posibles duplicados"
          className="rounded-xl border border-[#ffb020]/40 bg-[#ffb020]/[0.07] p-4"
        >
          <p className="flex items-center gap-2 text-sm font-bold text-[#f0c14d]">
            <Copy aria-hidden="true" className="size-4" /> Posible duplicado
          </p>
          <p className="mt-1 text-[13px] text-white/65">
            Hay {duplicados.length === 1 ? "otro caso" : `${duplicados.length} casos más`} del mismo tipo muy cerca. Revisa si es el
            mismo problema antes de atenderlo.
          </p>
          <ul className="mt-3 space-y-2">
            {duplicados.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-lg bg-black/20 px-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">
                    <span className="font-mono text-[12px] text-sun">{d.code}</span>
                    {d.otro && <span className="ml-2 font-normal text-white/80">{d.otro.address}</span>}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-white/50">
                    a {d.distanciaM} m
                    {d.otro && (
                      <>
                        {" · "}
                        <span className="size-1.5 rounded-full" style={{ background: COLOR_ESTADO[d.otro.status] }} />
                        {d.otro.status}
                      </>
                    )}
                  </span>
                </span>
                {d.otro && onAbrirOtro && (
                  <button
                    type="button"
                    onClick={() => onAbrirOtro(d.id)}
                    className="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/85 hover:border-white/30 hover:text-white focus-ring"
                  >
                    Ver
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Estado: lo primero, para resolver con un toque */}
      <section aria-labelledby="det-estado">
        <p id="det-estado" className="text-sm font-bold">
          Estado del expediente
        </p>
        <div role="group" aria-labelledby="det-estado" className="mt-2 grid grid-cols-2 gap-2">
          {ALL_STATUSES.map((s) => {
            const on = report.status === s;
            return (
              <button
                key={s}
                type="button"
                disabled={guardando || on}
                aria-pressed={on}
                onClick={() => void cambiarEstado(s)}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors focus-ring disabled:cursor-default",
                  on
                    ? "border-sun bg-sun text-[#1c1a17]"
                    : "border-white/12 bg-white/[0.03] text-white/80 hover:border-white/30 hover:text-white disabled:opacity-50",
                )}
              >
                <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[s] }} />
                {s}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[13px] text-white/50" aria-live="polite">
          {guardando ? "Guardando…" : "El vecino recibe un aviso con cada cambio."}
        </p>
        {errorEstado && (
          <p role="alert" className="mt-1 text-[13px] font-medium text-[#ff8a7a]">
            {errorEstado}
          </p>
        )}
      </section>

      {/* A quién le corresponde (Sedapal, Luz del Sur o la municipalidad) */}
      <BloqueDerivacion report={report} />

      {/* Ubicación */}
      <section aria-label="Ubicación">
        {report.coords ? (
          mostrarMapa ? (
            <MapaPuntoOscuro reporte={report} className="h-40 rounded-xl border border-white/10" />
          ) : (
            <div className="h-40 rounded-xl border border-white/10 bg-[#121212]" aria-hidden="true" />
          )
        ) : (
          <p className="flex items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-3 text-[13px] text-white/55">
            <MapPinOff aria-hidden="true" className="size-4 shrink-0" /> Este reporte no tiene punto GPS.
          </p>
        )}
      </section>

      {/* Colegios, hospitales, mercados o paraderos a 100 m o menos */}
      <LugaresCercanos report={report} />

      {/* Avances para el vecino */}
      <section aria-labelledby="det-avance">
        <label htmlFor="nota-avance" id="det-avance" className="flex items-center gap-2 text-sm font-bold">
          <MessageSquareText aria-hidden="true" className="size-4 text-sun" /> Avances para el vecino
        </label>
        {report.avances && report.avances.length > 0 && (
          <ul className="mt-3 max-h-40 space-y-2.5 overflow-y-auto pr-1">
            {report.avances.map((avance, i) => (
              <li key={i} className="border-l-2 border-sun/60 pl-3 text-[13px]">
                <p className="font-semibold text-white/55">{avance.date}</p>
                <p className="text-white/85">{avance.note}</p>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={agregarAvance} className="mt-3">
          <textarea
            id="nota-avance"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Cuéntale al vecino qué se está haciendo (ej.: ya asignamos personal)…"
            className={cn(inputClass, "h-auto resize-none py-2")}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-[13px] text-white/50" aria-live="polite">
              {guardandoNota ? "Guardando…" : `${nota.length}/500`}
            </p>
            <button
              type="submit"
              disabled={guardandoNota || !nota.trim()}
              className="inline-flex h-9 items-center rounded-xl bg-sun px-4 text-sm font-bold text-[#1c1a17] transition-colors hover:bg-[#ffd04d] disabled:opacity-50 focus-ring"
            >
              Guardar avance
            </button>
          </div>
        </form>
        {errorNota && (
          <p role="alert" className="mt-1 text-[13px] font-medium text-[#ff8a7a]">
            {errorNota}
          </p>
        )}
      </section>

      <section aria-label="Clasificación de la IA">
        <AiClassificationPanel key={report.id} report={report} />
      </section>

      <p className="flex items-center gap-1.5 text-[12px] text-white/40">
        <UserRound aria-hidden="true" className="size-3.5" /> Reportado por {report.reporter ?? "un vecino"}
      </p>
    </div>
  );
}

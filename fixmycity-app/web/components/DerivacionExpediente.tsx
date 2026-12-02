"use client";

// Dos bloques del expediente (panel municipal) que usan lo que la API calcula por reporte:
// - Lugares cercanos: colegios, hospitales, mercados y paraderos a 100 m o menos (OpenStreetMap),
//   y si por eso la urgencia subió un nivel.
// - Derivación: a quién le corresponde el problema según su tipo (Sedapal, Luz del Sur o la
//   municipalidad), el personal confirma la entidad y deja una nota de coordinación que solo ve
//   el personal. Se guarda con PATCH /api/reports/:id/entidad.

import { useEffect, useState } from "react";
import { Bus, GraduationCap, Hospital, Route, Store, TriangleAlert, type LucideIcon } from "lucide-react";
import { inputClass } from "@/components/ui/kit";
import { ENTIDADES, type EntidadResponsable, type Report } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const LUGAR: Record<string, { nombre: string; icono: LucideIcon }> = {
  colegio: { nombre: "Colegio", icono: GraduationCap },
  hospital: { nombre: "Hospital o clínica", icono: Hospital },
  mercado: { nombre: "Mercado", icono: Store },
  paradero: { nombre: "Paradero", icono: Bus },
};

/** Texto corto de un lugar cercano: "Colegio · I.E. 123 · a 40 m". */
export function textoLugar(l: { tipo: string; nombre?: string | undefined; distanciaM: number }) {
  const base = LUGAR[l.tipo]?.nombre ?? l.tipo;
  return `${base}${l.nombre ? ` · ${l.nombre}` : ""} · a ${l.distanciaM} m`;
}

export function LugaresCercanos({ report }: { report: Report }) {
  const lugares = report.lugaresCercanos ?? [];
  if (lugares.length === 0 && !report.urgenciaSubida) return null;
  return (
    <section aria-label="Lugares cercanos" className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-sm font-bold">Cerca de este punto</p>
      {lugares.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {lugares.map((l, i) => {
            const Icono = LUGAR[l.tipo]?.icono ?? Route;
            return (
              <li
                key={`${l.tipo}-${l.nombre ?? i}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/20 px-3 py-1.5 text-[13px] text-white/85"
              >
                <Icono aria-hidden="true" className="size-3.5 text-sun" />
                {textoLugar(l)}
              </li>
            );
          })}
        </ul>
      )}
      {report.urgenciaSubida && (
        <p className="mt-3 flex items-start gap-2 text-[13px] text-[#f0c14d]">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          La urgencia subió un nivel por la cercanía de estos lugares.
        </p>
      )}
    </section>
  );
}

const ORDEN: EntidadResponsable[] = ["municipalidad", "sedapal", "luz_del_sur"];

export function BloqueDerivacion({ report }: { report: Report }) {
  const { derivarEntidad } = useReports();
  const inicial = report.entidadResponsable ?? report.entidadSugerida ?? "municipalidad";
  const [entidad, setEntidad] = useState<EntidadResponsable>(inicial);
  const [nota, setNota] = useState(report.notaDerivacion ?? "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Al pasar a otro expediente (o al guardar) se vuelve a lo que tiene registrado.
  useEffect(() => {
    setEntidad(report.entidadResponsable ?? report.entidadSugerida ?? "municipalidad");
    setNota(report.notaDerivacion ?? "");
    setError(null);
  }, [report.id, report.entidadResponsable, report.entidadSugerida, report.notaDerivacion]);

  const cambio = entidad !== report.entidadResponsable || nota.trim() !== (report.notaDerivacion ?? "");

  async function guardar() {
    setGuardando(true);
    setError(null);
    try {
      await derivarEntidad(report.id, entidad, nota);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la derivación.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section aria-labelledby="det-deriv">
      <p id="det-deriv" className="flex items-center gap-2 text-sm font-bold">
        <Route aria-hidden="true" className="size-4 text-sun" /> Entidad responsable
      </p>
      {report.entidadSugerida && (
        <p className="mt-1 text-[13px] text-white/55">
          Por el tipo de problema le corresponde a <strong className="text-white/80">{ENTIDADES[report.entidadSugerida]}</strong>.
        </p>
      )}
      <div role="group" aria-labelledby="det-deriv" className="mt-2 grid grid-cols-3 gap-2">
        {ORDEN.map((e) => {
          const on = entidad === e;
          return (
            <button
              key={e}
              type="button"
              aria-pressed={on}
              disabled={guardando}
              onClick={() => setEntidad(e)}
              className={cn(
                "flex min-h-11 items-center justify-center rounded-xl border px-2 text-center text-[13px] font-semibold leading-tight transition-colors focus-ring disabled:opacity-60",
                on ? "border-sun bg-sun/15 text-white" : "border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white",
              )}
            >
              {e === "municipalidad" ? "Municipalidad" : ENTIDADES[e]}
            </button>
          );
        })}
      </div>

      <label htmlFor="nota-deriv" className="mt-3 block text-[13px] font-semibold text-white/70">
        Nota de coordinación <span className="font-normal text-white/45">(solo la ve el personal)</span>
      </label>
      <textarea
        id="nota-deriv"
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        maxLength={300}
        rows={2}
        placeholder="Ej.: Se llamó a Sedapal y quedaron en revisar mañana."
        className={cn(inputClass, "mt-1.5 h-auto resize-none py-2")}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[13px] text-white/50" aria-live="polite">
          {report.entidadResponsable
            ? `Derivado a ${ENTIDADES[report.entidadResponsable]}${report.derivadoAt ? ` · ${report.derivadoAt}` : ""}`
            : "Todavía no se ha derivado."}
        </p>
        <button
          type="button"
          onClick={() => void guardar()}
          disabled={guardando || !cambio}
          className="inline-flex h-9 shrink-0 items-center rounded-xl bg-sun px-4 text-sm font-bold text-[#1c1a17] transition-colors hover:bg-[#ffd04d] disabled:opacity-50 focus-ring"
        >
          {guardando ? "Guardando…" : report.entidadResponsable ? "Guardar cambio" : "Confirmar derivación"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-[13px] font-medium text-[#ff8a7a]">
          {error}
        </p>
      )}
    </section>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { BrainCircuit, CircleCheckBig, Circle, PencilLine, RotateCcw, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, URGENCY_TONE, inputClass } from "@/components/ui/kit";
import { useReports } from "@/lib/reports-store";
import {
  ALL_CATEGORIES,
  ALL_URGENCIES,
  URGENCY_CRITERIA,
  type Report,
  type ReportCategory,
  type ReportUrgency,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

/** Categoría y urgencia sugeridas para un reporte, con la opción de corregirlas. */
export function AiClassificationPanel({ report }: { report: Report }) {
  const { correctClassification, restoreAiClassification, mode } = useReports();
  const [editing, setEditing] = useState(false);
  const [category, setCategory] = useState<ReportCategory>(report.category);
  const [urgency, setUrgency] = useState<ReportUrgency>(report.urgency ?? "Media");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUrgency = report.urgency ?? "Media";
  const aiCategory = report.aiCategory ?? report.category;
  const aiUrgency = report.aiUrgency ?? currentUrgency;
  const criteria = report.criteria ?? [];
  const corrected = Boolean(report.correction);

  function startEditing() {
    setCategory(report.category);
    setUrgency(currentUrgency);
    setNote("");
    setEditing(true);
  }

  async function guardar(accion: () => Promise<void>, alTerminar?: () => void) {
    setSaving(true);
    setError(null);
    try {
      await accion();
      alTerminar?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar la corrección. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    void guardar(
      () => correctClassification(report.id, { category, urgency, note }),
      () => setEditing(false),
    );
  }

  return (
    <section aria-labelledby={`clasif-${report.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`clasif-${report.id}`} className="flex items-center gap-2 text-sm font-bold">
          <BrainCircuit aria-hidden="true" className="size-[18px] text-brand" />
          Clasificación sugerida
        </h3>
        {corrected ? (
          <Badge tone="warn">
            <UserCheck aria-hidden="true" className="size-3.5" /> Corregida por personal
          </Badge>
        ) : (
          <Badge tone="neutral">Reglas de texto</Badge>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-4 space-y-4" aria-label="Corregir clasificación">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="corr-cat" className="mb-1.5 block text-sm font-semibold">
                Categoría
              </label>
              <select
                id="corr-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className={cn(inputClass, "h-10 text-sm")}
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {category !== aiCategory && (
                <p className="mt-1 text-xs text-fg-subtle">Sugerencia inicial: {aiCategory}</p>
              )}
            </div>
            <div>
              <label htmlFor="corr-urg" className="mb-1.5 block text-sm font-semibold">
                Urgencia
              </label>
              <select
                id="corr-urg"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as ReportUrgency)}
                className={cn(inputClass, "h-10 text-sm")}
              >
                {ALL_URGENCIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              {urgency !== aiUrgency && (
                <p className="mt-1 text-xs text-fg-subtle">Sugerencia inicial: {aiUrgency}</p>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="corr-nota" className="mb-1.5 block text-sm font-semibold">
              Motivo <span className="text-xs font-normal text-fg-subtle">Opcional</span>
            </label>
            <textarea
              id="corr-nota"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={200}
              placeholder="Ej.: está frente a un colegio, se eleva a Alta."
              className={cn(inputClass, "h-auto resize-none py-2.5 text-sm")}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-semibold text-bad">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Guardando…" : "Guardar corrección"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={saving}
              onClick={() => {
                setError(null);
                setEditing(false);
              }}
            >
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-fg-subtle">Categoría</dt>
              <dd className="mt-1 font-semibold">{report.category}</dd>
              {corrected && aiCategory !== report.category && (
                <dd className="mt-0.5 text-xs text-fg-subtle">
                  Antes: <span className="line-through">{aiCategory}</span>
                </dd>
              )}
            </div>
            <div>
              <dt className="text-fg-subtle">Urgencia</dt>
              <dd className="mt-1">
                <Badge tone={URGENCY_TONE[currentUrgency]}>{currentUrgency}</Badge>
              </dd>
              {corrected && aiUrgency !== currentUrgency && (
                <dd className="mt-1 text-xs text-fg-subtle">
                  Antes: <span className="line-through">{aiUrgency}</span>
                </dd>
              )}
            </div>
          </dl>

          <div className="mt-4">
            <p className="flex justify-between text-sm text-fg-subtle">
              <span>Criterios de urgencia detectados</span>
              <span className="font-semibold text-fg">{criteria.length} de 4</span>
            </p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {URGENCY_CRITERIA.map(({ key, label, hint }) => {
                const met = criteria.includes(key);
                return (
                  <li
                    key={key}
                    title={hint}
                    className={cn(
                      "flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-[13px]",
                      met ? "bg-brand-soft font-semibold text-brand-ink" : "text-fg-subtle",
                    )}
                  >
                    {met ? (
                      <CircleCheckBig aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                    ) : (
                      <Circle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                    )}
                    <span>
                      {label}
                      <span className="sr-only">{met ? ": sí" : ": no"}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-fg-muted">
            {report.reasoning ?? "Clasificación basada en la descripción escrita por el vecino."}
          </p>

          {corrected && report.correction && (
            <div className="mt-4 rounded-xl bg-warn-soft px-3.5 py-2.5 text-sm text-warn">
              <p className="text-xs font-semibold">
                Corrección · {report.correction.by} · {report.correction.date}
              </p>
              <p className="mt-0.5">{report.correction.note ?? "Sin motivo indicado."}</p>
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-fg-subtle">
            La sugerencia se calcula con reglas de texto; no analiza la fotografía.
            {mode === "api"
              ? " Las correcciones quedan guardadas con la fecha y el motivo."
              : " En la versión de demostración las correcciones solo duran mientras la página esté abierta."}
          </p>

          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-bad">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={saving} onClick={startEditing}>
              <PencilLine aria-hidden="true" /> Corregir
            </Button>
            {corrected && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={saving}
                onClick={() => void guardar(() => restoreAiClassification(report.id))}
              >
                <RotateCcw aria-hidden="true" /> Restaurar sugerencia
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

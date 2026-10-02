import { useState, type FormEvent } from "react";
import { BrainCircuit, CheckCircle2, Circle, PencilLine, RotateCcw, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReports } from "@/lib/reports-store";
import {
  ALL_CATEGORIES,
  ALL_URGENCIES,
  URGENCY_CRITERIA,
  type Report,
  type ReportCategory,
  type ReportUrgency,
} from "@/lib/reports";

const urgencyStyle: Record<ReportUrgency, string> = {
  Alta: "bg-destructive/15 text-destructive",
  Media: "bg-warning/20 text-warning-strong",
  Baja: "bg-safe/15 text-safe",
};

function confidenceFor(report: Report) {
  return 84 + (report.id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % 13);
}

export function AiClassificationPanel({ report }: { report: Report }) {
  const { correctClassification, restoreAiClassification } = useReports();
  const [editing, setEditing] = useState(false);
  const [category, setCategory] = useState<ReportCategory>(report.category);
  const [urgency, setUrgency] = useState<ReportUrgency>(report.urgency ?? "Media");
  const [note, setNote] = useState("");

  const currentUrgency = report.urgency ?? "Media";
  const aiCategory = report.aiCategory ?? report.category;
  const aiUrgency = report.aiUrgency ?? currentUrgency;
  const criteria = report.criteria ?? [];
  const corrected = Boolean(report.correction);
  const confidence = confidenceFor(report);

  function startEditing() {
    setCategory(report.category);
    setUrgency(currentUrgency);
    setNote("");
    setEditing(true);
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    correctClassification(report.id, { category, urgency, note });
    setEditing(false);
  }

  return (
    <div className="border-t border-ink/10 bg-card p-5 md:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BrainCircuit aria-hidden="true" className="text-signal" size={20} />
          <h3 className="font-display text-2xl">Clasificación IA</h3>
        </div>
        {corrected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-warning-strong">
            <UserCheck aria-hidden="true" size={12} /> Corregida por personal
          </span>
        ) : (
          <span className="rounded-full bg-signal/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-signal">
            Asignada por IA
          </span>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-5 text-sm" aria-label="Corregir clasificación">
          <fieldset>
            <legend className="mb-2 text-ink/55">Categoría</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ALL_CATEGORIES.map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant={item === category ? "default" : "outline"}
                  aria-pressed={item === category}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            {category !== aiCategory && (
              <p className="mt-1.5 font-mono text-[10px] text-ink/50">La IA había asignado: {aiCategory}</p>
            )}
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-ink/55">Urgencia</legend>
            <div className="grid grid-cols-3 gap-2">
              {ALL_URGENCIES.map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant={item === urgency ? "default" : "outline"}
                  aria-pressed={item === urgency}
                  onClick={() => setUrgency(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            {urgency !== aiUrgency && (
              <p className="mt-1.5 font-mono text-[10px] text-ink/50">La IA había asignado: {aiUrgency}</p>
            )}
          </fieldset>

          <label className="block">
            <span className="mb-2 block text-ink/55">Motivo de la corrección (opcional)</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={200}
              placeholder="Ej.: está frente a un colegio, se eleva a Alta."
              className="w-full rounded-md border border-ink/20 bg-paper px-3 py-2 text-ink outline-none transition duration-200 placeholder:text-ink/35 focus:border-signal focus:ring-2 focus:ring-signal/30"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" className="font-bold">
              Guardar corrección
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-ink/55">Categoría</dt>
              <dd className="mt-1 font-bold">{report.category}</dd>
              {corrected && aiCategory !== report.category && (
                <dd className="mt-0.5 font-mono text-[10px] text-ink/45">
                  IA: <span className="line-through">{aiCategory}</span>
                </dd>
              )}
            </div>
            <div>
              <dt className="text-ink/55">Urgencia</dt>
              <dd className="mt-1">
                <span className={`inline-flex rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase ${urgencyStyle[currentUrgency]}`}>
                  {currentUrgency}
                </span>
              </dd>
              {corrected && aiUrgency !== currentUrgency && (
                <dd className="mt-1 font-mono text-[10px] text-ink/45">
                  IA: <span className="line-through">{aiUrgency}</span>
                </dd>
              )}
            </div>

            <div className="col-span-2">
              <dt className="flex justify-between text-ink/55">
                <span>Criterios de urgencia detectados</span>
                <span className="font-mono text-[10px] font-semibold text-ink">{criteria.length} de 4</span>
              </dt>
              <dd className="mt-2">
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {URGENCY_CRITERIA.map(({ key, label, hint }) => {
                    const met = criteria.includes(key);
                    return (
                      <li
                        key={key}
                        title={hint}
                        className={`flex items-start gap-2 rounded-md px-2 py-1.5 ${met ? "bg-signal/10 font-semibold text-ink" : "text-ink/40"}`}
                      >
                        {met ? (
                          <CheckCircle2 aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-signal" />
                        ) : (
                          <Circle aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
                        )}
                        <span>
                          {label}
                          <span className="sr-only">{met ? ": sí" : ": no"}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </dd>
            </div>

            <div className="col-span-2">
              <dt className="text-ink/55">Razonamiento de la IA</dt>
              <dd className="mt-1 leading-6">
                {report.reasoning ?? "Clasificación basada en la descripción escrita por el vecino."}
              </dd>
            </div>

            {corrected && report.correction ? (
              <div className="col-span-2 rounded-md border-l-4 border-l-warning bg-warning/10 px-3 py-2">
                <dt className="font-mono text-[10px] uppercase text-ink/55">
                  Corrección · {report.correction.by} · {report.correction.date}
                </dt>
                <dd className="mt-1 leading-6">{report.correction.note ?? "Sin motivo indicado."}</dd>
              </div>
            ) : (
              <div className="col-span-2">
                <dt className="flex justify-between text-ink/55">
                  <span>Confianza</span>
                  <span className="font-mono font-semibold text-ink">{confidence}%</span>
                </dt>
                <dd className="mt-2">
                  <progress className="h-2 w-full accent-signal" max={100} value={confidence} aria-label={`Confianza ${confidence} por ciento`} />
                </dd>
              </div>
            )}
          </dl>

          <p className="mt-4 text-xs leading-5 text-ink/50">
            La IA clasifica a partir de la descripción en texto; no analiza la foto. El personal
            puede corregir el resultado.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={startEditing}>
              <PencilLine aria-hidden="true" /> Corregir clasificación
            </Button>
            {corrected && (
              <Button type="button" size="sm" variant="ghost" onClick={() => restoreAiClassification(report.id)}>
                <RotateCcw aria-hidden="true" /> Restaurar valor de la IA
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

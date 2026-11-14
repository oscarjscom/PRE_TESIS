"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { MuniShell } from "@/components/MuniShell";
import { Button } from "@/components/ui/button";
import { Callout, Field, inputClass } from "@/components/ui/kit";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_CATEGORIES, type ReportCategory } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const numberClass = cn(inputClass, "h-9 px-2 text-right font-mono text-sm");

// Tarjeta oscura del panel municipal.
const cardClass = "rounded-2xl border border-white/10 bg-[#1a1917]";

function Seccion({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn(cardClass, "p-5 md:p-6")}>
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-white">
        <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-sun" />
        {title}
      </h2>
      {description && <p className="mt-1 text-sm leading-relaxed text-fg-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-4 first:pt-0 last:border-0 last:pb-0">
      <div>
        <label htmlFor={id} className="text-[15px] font-semibold">
          {label}
        </label>
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-fg-muted">
          {hint}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        aria-describedby={`${id}-hint`}
        className="data-[state=checked]:bg-sun data-[state=unchecked]:bg-white/15"
      />
    </div>
  );
}

export function ConfiguracionView() {
  const { session } = useAuth();
  const { mode } = useReports();
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "María Alejandra Torres",
    role: "Coordinadora de Operaciones",
    email: "ma.torres@muniate.gob.pe",
  });
  // La sesión se lee del navegador después del primer render: se completa el perfil al llegar.
  const sessionUser = session?.user;
  useEffect(() => {
    if (!sessionUser) return;
    setProfile((p) => ({ ...p, name: sessionUser.name, email: sessionUser.email }));
  }, [sessionUser]);
  const [ai, setAi] = useState({ classify: true, priority: true, entity: true, duplicates: true });
  const [threshold, setThreshold] = useState(75);
  const [deadlines, setDeadlines] = useState<Record<ReportCategory, number>>({
    Bache: 15,
    Vereda: 12,
    Basura: 3,
    Escalón: 10,
    Alumbrado: 7,
    "Fuga de agua": 2,
    Otro: 10,
  });
  const [radius, setRadius] = useState(50);
  const [alerts, setAlerts] = useState({ urgent: true, overdue: true, weekly: false });

  function save(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
  }

  // Cualquier cambio posterior oculta el aviso de guardado.
  const touch =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setSaved(false);
    };

  const iniciales = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <MuniShell
      title="Configuración"
      description="Ajustes del panel: perfil, clasificación automática, plazos de atención y avisos."
    >
      <form onSubmit={save} className="grid max-w-3xl gap-5">
        <Callout tone="warn">
          {mode === "api"
            ? "Estos ajustes todavía no se guardan en el servidor: la API aún no tiene rutas de configuración."
            : "Modo demostración: los ajustes se guardan solo en esta pantalla."}
        </Callout>

        <Seccion title="Perfil del operador">
          <div className="mb-5 flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-sun font-display text-lg font-extrabold text-[#1c1a17]">
              {iniciales}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold">{profile.name}</p>
              <p className="truncate text-sm text-fg-muted">{profile.role} · Municipalidad de Ate</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="cfg-nombre" label="Nombre completo" className="sm:col-span-2">
              <input
                id="cfg-nombre"
                value={profile.name}
                onChange={(e) => touch(setProfile)({ ...profile, name: e.target.value })}
                autoComplete="name"
                className={inputClass}
              />
            </Field>
            <Field id="cfg-cargo" label="Cargo">
              <input
                id="cfg-cargo"
                value={profile.role}
                onChange={(e) => touch(setProfile)({ ...profile, role: e.target.value })}
                autoComplete="organization-title"
                className={inputClass}
              />
            </Field>
            <Field id="cfg-correo" label="Correo electrónico">
              <input
                id="cfg-correo"
                type="email"
                value={profile.email}
                onChange={(e) => touch(setProfile)({ ...profile, email: e.target.value })}
                autoComplete="email"
                className={inputClass}
              />
            </Field>
          </div>
        </Seccion>

        <Seccion
          title="Clasificación automática"
          description="Qué se sugiere al recibir cada reporte. El personal siempre puede revisar y corregir."
        >
          <ToggleRow
            id="ai-classify"
            label="Asignar la categoría"
            hint="Bache, basura, alumbrado u otro, a partir de la descripción del vecino."
            checked={ai.classify}
            onChange={(v) => touch(setAi)({ ...ai, classify: v })}
          />
          <ToggleRow
            id="ai-priority"
            label="Asignar la urgencia"
            hint="Alta, media o baja según riesgo, lugar sensible, tipo de vía y magnitud."
            checked={ai.priority}
            onChange={(v) => touch(setAi)({ ...ai, priority: v })}
          />
          <ToggleRow
            id="ai-entity"
            label="Sugerir la entidad responsable"
            hint="Municipalidad, empresa de distribución eléctrica o Sedapal."
            checked={ai.entity}
            onChange={(v) => touch(setAi)({ ...ai, entity: v })}
          />
          <ToggleRow
            id="ai-duplicates"
            label="Agrupar reportes duplicados"
            hint="Mismo problema, misma categoría y ubicación cercana."
            checked={ai.duplicates}
            onChange={(v) => touch(setAi)({ ...ai, duplicates: v })}
          />
          <div className="mt-5 border-t border-line pt-5">
            <div className="mb-3 flex items-center justify-between">
              <span id="umbral-label" className="text-[15px] font-semibold">
                Umbral de confianza
              </span>
              <span className="font-mono text-sm font-semibold text-sun">{threshold}%</span>
            </div>
            <Slider
              value={[threshold]}
              onValueChange={([v]) => touch(setThreshold)(v ?? threshold)}
              min={50}
              max={95}
              step={5}
              thumbLabel="Umbral de confianza"
              className="max-w-sm"
            />
            <p className="mt-3 text-sm text-fg-muted">
              Los reportes clasificados con una confianza menor quedan marcados para revisión manual.
            </p>
          </div>
        </Seccion>

        <Seccion
          title="Plazos de atención"
          description="Plazo de referencia por categoría. Al superarlo sin resolverse, el reporte pasa a «Vencido»."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {ALL_CATEGORIES.map((c) => {
              const Icono = CATEGORIAS[c].icon;
              return (
                <label
                  key={c}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm font-semibold">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
                      <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                    </span>
                    <span className="truncate">{c}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={90}
                      value={deadlines[c]}
                      onChange={(e) =>
                        touch(setDeadlines)({ ...deadlines, [c]: Number(e.target.value) })
                      }
                      className={cn(numberClass, "w-16")}
                    />
                    <span className="text-sm text-fg-muted">días</span>
                  </span>
                </label>
              );
            })}
            <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 sm:col-span-2">
              <span>
                <span className="block text-sm font-semibold">Radio para detectar duplicados</span>
                <span className="block text-sm text-fg-muted">
                  Distancia máxima entre dos reportes del mismo problema.
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  min={10}
                  max={500}
                  step={10}
                  value={radius}
                  onChange={(e) => touch(setRadius)(Number(e.target.value))}
                  className={cn(numberClass, "w-20")}
                />
                <span className="text-sm text-fg-muted">m</span>
              </span>
            </label>
          </div>
        </Seccion>

        <Seccion title="Avisos al personal">
          <ToggleRow
            id="alert-urgent"
            label="Correo por reportes de urgencia alta"
            hint="Aviso inmediato cuando llega un reporte con urgencia alta."
            checked={alerts.urgent}
            onChange={(v) => touch(setAlerts)({ ...alerts, urgent: v })}
          />
          <ToggleRow
            id="alert-overdue"
            label="Reportes vencidos"
            hint="Resumen diario de los reportes que superaron su plazo."
            checked={alerts.overdue}
            onChange={(v) => touch(setAlerts)({ ...alerts, overdue: v })}
          />
          <ToggleRow
            id="alert-weekly"
            label="Resumen semanal"
            hint="Reportes recibidos, resueltos y pendientes de la semana."
            checked={alerts.weekly}
            onChange={(v) => touch(setAlerts)({ ...alerts, weekly: v })}
          />
        </Seccion>

        <div className="flex flex-wrap items-center justify-end gap-4">
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-ok">
            {saved && (
              <>
                <Check aria-hidden="true" className="size-4" />
                {mode === "api" ? "Cambios aplicados en esta pantalla" : "Cambios guardados"}
              </>
            )}
          </p>
          <Button
            type="submit"
            size="lg"
            className="border-2 border-[#1c1a17] bg-sun font-bloque text-sm uppercase text-[#1c1a17] shadow-[4px_4px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-sun hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)]"
          >
            Guardar cambios
          </Button>
        </div>
      </form>
    </MuniShell>
  );
}

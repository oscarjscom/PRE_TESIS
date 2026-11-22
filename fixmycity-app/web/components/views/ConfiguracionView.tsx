"use client";

// Configuración del panel municipal, conectada a la API de Rony:
// - Tu cuenta: el cargo se guarda con PATCH /api/auth/cargo.
// - Ajustes del panel (IA, plazos, duplicados y avisos): GET y PATCH /api/settings. Son
//   iguales para todo el personal (una sola fila en la base).
// Solo se envían los ajustes que cambiaron. Hoy el servidor ya usa el interruptor y el radio
// de duplicados; el resto se guarda y se aplicará cuando esas funciones estén activas.

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Check, LogOut, RefreshCw, TriangleAlert } from "lucide-react";
import { MuniShell } from "@/components/MuniShell";
import { PlacaUsuario } from "@/components/PlacaUsuario";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { inputClass } from "@/components/ui/kit";
import { api, ApiError, type ApiSettings, type ApiSettingsChanges } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { ALL_CATEGORIES } from "@/lib/reports";
import { cn } from "@/lib/utils";

const cardClass = "rounded-2xl border border-white/10 bg-[#1a1917]";
const numberClass = cn(inputClass, "h-9 px-2 text-right font-mono text-sm");

const BOOLEANOS = [
  "ai_classify",
  "ai_priority",
  "ai_entity",
  "ai_duplicates",
  "alert_urgent",
  "alert_overdue",
  "alert_weekly",
] as const;

function Seccion({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn(cardClass, "scroll-mt-6 p-5 md:p-6")}>
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-white">
        <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-sun" />
        {title}
      </h2>
      {description && <p className="mt-1 text-sm leading-relaxed text-fg-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Interruptor({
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
    <div className="flex items-center justify-between gap-6 border-b border-white/10 py-4 first:pt-0 last:border-0 last:pb-0">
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

/** Los ajustes que cambiaron respecto de lo guardado (para enviar solo eso). */
function diferencias(base: ApiSettings, ahora: ApiSettings): ApiSettingsChanges {
  const cambios: ApiSettingsChanges = {};
  for (const k of BOOLEANOS) if (base[k] !== ahora[k]) cambios[k] = ahora[k];
  if (base.ai_threshold !== ahora.ai_threshold) cambios.ai_threshold = ahora.ai_threshold;
  if (base.duplicate_radius_m !== ahora.duplicate_radius_m) cambios.duplicate_radius_m = ahora.duplicate_radius_m;
  if (JSON.stringify(base.deadlines) !== JSON.stringify(ahora.deadlines)) cambios.deadlines = ahora.deadlines;
  return cambios;
}

function validar(f: ApiSettings): string | null {
  for (const c of ALL_CATEGORIES) {
    const d = f.deadlines[c];
    if (!Number.isInteger(d) || d < 1 || d > 90) return `El plazo de «${c}» debe ser un número entero entre 1 y 90 días.`;
  }
  if (!Number.isInteger(f.duplicate_radius_m) || f.duplicate_radius_m < 10 || f.duplicate_radius_m > 500) {
    return "El radio para detectar duplicados debe estar entre 10 y 500 metros.";
  }
  return null;
}

export function ConfiguracionView() {
  const { session, logout, guardarCargo } = useAuth();
  const usuario = session?.user;
  const token = session?.token;

  // --- Ajustes del panel
  const [guardado, setGuardado] = useState<ApiSettings | null>(null);
  const [form, setForm] = useState<ApiSettings | null>(null);
  const [carga, setCarga] = useState<"cargando" | "listo" | "error">("cargando");
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  const cargar = useCallback(() => {
    if (!token) return;
    setCarga("cargando");
    setErrorCarga(null);
    api
      .getSettings(token)
      .then((s) => {
        setGuardado(s);
        setForm(s);
        setCarga("listo");
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          return;
        }
        setErrorCarga(err instanceof Error ? err.message : "No se pudieron cargar los ajustes.");
        setCarga("error");
      });
  }, [token, logout]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambios = useMemo(() => (guardado && form ? diferencias(guardado, form) : {}), [guardado, form]);
  const hayCambios = Object.keys(cambios).length > 0;

  function tocar(parcial: Partial<ApiSettings>) {
    setForm((f) => (f ? { ...f, ...parcial } : f));
    setAviso(null);
  }

  async function guardarAjustes(e: FormEvent) {
    e.preventDefault();
    if (!token || !form || !hayCambios) return;
    const problema = validar(form);
    if (problema) {
      setAviso({ ok: false, texto: problema });
      return;
    }
    setGuardando(true);
    setAviso(null);
    try {
      const nuevo = await api.updateSettings(cambios, token);
      setGuardado(nuevo);
      setForm(nuevo);
      setAviso({ ok: true, texto: "Cambios guardados." });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setAviso({ ok: false, texto: err instanceof Error ? err.message : "No se pudieron guardar los cambios." });
    } finally {
      setGuardando(false);
    }
  }

  // --- Cargo
  const [cargo, setCargo] = useState("");
  const [guardandoCargo, setGuardandoCargo] = useState(false);
  const [avisoCargo, setAvisoCargo] = useState<{ ok: boolean; texto: string } | null>(null);
  const cargoGuardado = usuario?.cargo ?? "";
  useEffect(() => setCargo(cargoGuardado), [cargoGuardado]);
  const cargoCambio = cargo.trim() !== cargoGuardado;

  async function enviarCargo(e: FormEvent) {
    e.preventDefault();
    if (!cargoCambio) return;
    setGuardandoCargo(true);
    setAvisoCargo(null);
    try {
      await guardarCargo(cargo);
      setAvisoCargo({ ok: true, texto: "Cargo guardado." });
    } catch (err) {
      setAvisoCargo({ ok: false, texto: err instanceof Error ? err.message : "No se pudo guardar el cargo." });
    } finally {
      setGuardandoCargo(false);
    }
  }

  const inicial = usuario?.name.trim().charAt(0).toUpperCase() || "M";
  const boton =
    "inline-flex h-10 items-center rounded-xl border-2 border-[#1c1a17] bg-sun px-4 text-sm font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] disabled:cursor-not-allowed disabled:opacity-50 focus-ring";

  return (
    <MuniShell
      title="Configuración"
      description="Tu cuenta y los ajustes del panel. Los ajustes se guardan en el servidor y valen para todo el personal."
    >
      <div className="muni-escalon grid max-w-3xl gap-5">
        {/* Tu cuenta */}
        <Seccion title="Tu cuenta">
          <div className="flex flex-wrap items-center gap-4">
            <PlacaUsuario inicial={inicial} verificado={false} grande />
            <div className="min-w-[12rem] flex-1">
              <p className="text-lg font-bold text-white [overflow-wrap:anywhere]">{usuario?.name ?? "Personal municipal"}</p>
              <p className="text-sm text-fg-muted [overflow-wrap:anywhere]">
                {cargoGuardado ? `${cargoGuardado} · ` : ""}
                {usuario?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:text-white focus-ring"
            >
              <LogOut aria-hidden="true" className="size-4" /> Cerrar sesión
            </button>
          </div>

          <form onSubmit={enviarCargo} className="mt-5">
            <label htmlFor="cfg-cargo" className="text-sm font-semibold text-white">
              Cargo
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                id="cfg-cargo"
                value={cargo}
                onChange={(e) => {
                  setCargo(e.target.value.slice(0, 100));
                  setAvisoCargo(null);
                }}
                maxLength={100}
                autoComplete="organization-title"
                placeholder="Ej.: Coordinador de Operaciones"
                className={cn(inputClass, "min-w-0 flex-1 basis-64")}
              />
              <button type="submit" disabled={!cargoCambio || guardandoCargo} className={boton}>
                {guardandoCargo ? "Guardando…" : "Guardar cargo"}
              </button>
            </div>
            <p role="status" className={cn("mt-2 min-h-5 text-[13px]", avisoCargo?.ok ? "text-[#4ade80]" : "text-[#ff8a7a]")}>
              {avisoCargo?.texto}
            </p>
          </form>
        </Seccion>

        {/* Ajustes del panel */}
        {carga === "cargando" && (
          <div className={cn(cardClass, "p-6 text-sm text-white/60")} role="status">
            Cargando los ajustes…
          </div>
        )}

        {carga === "error" && (
          <div className={cn(cardClass, "flex flex-wrap items-center justify-between gap-4 p-5")} role="alert">
            <p className="flex items-start gap-2.5 text-sm text-[#ff8a7a]">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{errorCarga}</span>
            </p>
            <button
              type="button"
              onClick={cargar}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-sm font-semibold text-white/80 hover:border-white/30 hover:text-white focus-ring"
            >
              <RefreshCw aria-hidden="true" className="size-4" /> Reintentar
            </button>
          </div>
        )}

        {carga === "listo" && form && (
          <form onSubmit={guardarAjustes} noValidate className="grid gap-5">
            <Seccion
              id="clasificacion"
              title="Clasificación automática"
              description="Qué se sugiere al recibir cada reporte. El personal siempre puede revisar y corregir."
            >
              <Interruptor
                id="ai-classify"
                label="Asignar la categoría"
                hint="Bache, basura, alumbrado u otro, a partir de la descripción del vecino."
                checked={form.ai_classify}
                onChange={(v) => tocar({ ai_classify: v })}
              />
              <Interruptor
                id="ai-priority"
                label="Asignar la urgencia"
                hint="Alta, media o baja según riesgo, lugar sensible, tipo de vía y magnitud."
                checked={form.ai_priority}
                onChange={(v) => tocar({ ai_priority: v })}
              />
              <Interruptor
                id="ai-entity"
                label="Sugerir la entidad responsable"
                hint="Municipalidad, empresa de distribución eléctrica o Sedapal."
                checked={form.ai_entity}
                onChange={(v) => tocar({ ai_entity: v })}
              />
              <Interruptor
                id="ai-duplicates"
                label="Agrupar reportes duplicados"
                hint="Mismo problema, misma categoría y ubicación cercana. Ya está en uso."
                checked={form.ai_duplicates}
                onChange={(v) => tocar({ ai_duplicates: v })}
              />
              <div className="mt-5 border-t border-white/10 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[15px] font-semibold">Umbral de confianza</span>
                  <span className="font-mono text-sm font-semibold text-sun">{form.ai_threshold}%</span>
                </div>
                <Slider
                  value={[form.ai_threshold]}
                  onValueChange={([v]) => tocar({ ai_threshold: v ?? form.ai_threshold })}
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
                          value={Number.isNaN(form.deadlines[c]) ? "" : (form.deadlines[c] ?? "")}
                          onChange={(e) => tocar({ deadlines: { ...form.deadlines, [c]: e.target.value === "" ? NaN : Number(e.target.value) } })}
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
                    <span className="block text-sm text-fg-muted">Distancia máxima entre dos reportes del mismo problema.</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={10}
                      max={500}
                      step={10}
                      value={Number.isNaN(form.duplicate_radius_m) ? "" : form.duplicate_radius_m}
                      onChange={(e) => tocar({ duplicate_radius_m: e.target.value === "" ? NaN : Number(e.target.value) })}
                      className={cn(numberClass, "w-20")}
                    />
                    <span className="text-sm text-fg-muted">m</span>
                  </span>
                </label>
              </div>
            </Seccion>

            <Seccion title="Avisos al personal">
              <Interruptor
                id="alert-urgent"
                label="Correo por reportes de urgencia alta"
                hint="Aviso inmediato cuando llega un reporte con urgencia alta."
                checked={form.alert_urgent}
                onChange={(v) => tocar({ alert_urgent: v })}
              />
              <Interruptor
                id="alert-overdue"
                label="Reportes vencidos"
                hint="Resumen diario de los reportes que superaron su plazo."
                checked={form.alert_overdue}
                onChange={(v) => tocar({ alert_overdue: v })}
              />
              <Interruptor
                id="alert-weekly"
                label="Resumen semanal"
                hint="Reportes recibidos, resueltos y pendientes de la semana."
                checked={form.alert_weekly}
                onChange={(v) => tocar({ alert_weekly: v })}
              />
            </Seccion>

            {/* Barra de guardado pegada abajo mientras haya cambios */}
            <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141311]/95 px-4 py-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)]">
              <p
                role="status"
                className={cn(
                  "flex items-center gap-2 text-sm font-medium",
                  aviso ? (aviso.ok ? "text-[#4ade80]" : "text-[#ff8a7a]") : "text-white/55",
                )}
              >
                {aviso?.ok && <Check aria-hidden="true" className="size-4" />}
                {aviso ? aviso.texto : hayCambios ? "Tienes cambios sin guardar." : "Todo guardado."}
              </p>
              <div className="flex items-center gap-2">
                {hayCambios && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm(guardado);
                      setAviso(null);
                    }}
                    className="h-10 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/80 hover:border-white/30 hover:text-white focus-ring"
                  >
                    Descartar
                  </button>
                )}
                <button type="submit" disabled={!hayCambios || guardando} className={boton}>
                  {guardando ? "Guardando…" : "Guardar cambios"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </MuniShell>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { ReportCategory } from "@/lib/reports";

export const Route = createFileRoute("/configuracion")({
  head: () => ({
    meta: [
      { title: "Configuración — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Perfil del operador, clasificación automática, plazos de atención y avisos del panel municipal.",
      },
    ],
  }),
  component: ConfiguracionPage,
});

const fieldClass =
  "w-full rounded-md border border-paper/15 bg-paper/5 px-3 py-2 text-sm font-semibold text-paper outline-none focus:border-signal-light";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-paper/10 bg-ink/40 p-5 shadow-document-dark md:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-paper/75">{description}</p>}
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
    <div className="flex items-center justify-between gap-6 border-b border-paper/10 py-4 first:pt-0 last:border-0 last:pb-0">
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-paper/75">
          {hint}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        aria-describedby={`${id}-hint`}
        className="data-[state=checked]:bg-safe-light data-[state=unchecked]:bg-paper/25"
      />
    </div>
  );
}

const categories: ReportCategory[] = ["Bache", "Vereda", "Escalón", "Alumbrado", "Basura", "Fuga de agua", "Otro"];

function ConfiguracionPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "María Alejandra Torres",
    role: "Coordinadora de Operaciones",
    email: "ma.torres@muniate.gob.pe",
  });
  const [ai, setAi] = useState({ classify: true, priority: true, entity: true, duplicates: true });
  const [threshold, setThreshold] = useState(75);
  const [deadlines, setDeadlines] = useState<Record<ReportCategory, number>>({
    Bache: 15,
    Vereda: 12,
    Basura: 3,
    "Escalón": 10,
    Alumbrado: 7,
    "Fuga de agua": 2,
    Otro: 10,
  });
  const [radius, setRadius] = useState(50);
  const [alerts, setAlerts] = useState({ urgent: true, overdue: true, weekly: false });

  useEffect(() => {
    setAuthenticated(window.sessionStorage.getItem("fmc-municipal-session") === "active");
    setCheckingSession(false);
  }, []);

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

  if (checkingSession) return <div className="min-h-screen bg-steel" />;

  if (!authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 text-paper">
        <div className="max-w-md text-center">
          <h1 className="font-display text-3xl">Acceso institucional requerido</h1>
          <p className="mt-2 text-sm text-paper/75">
            Inicia sesión en el panel municipal para ver la configuración.
          </p>
          <Button asChild size="lg" className="mt-6 font-bold">
            <Link to="/municipalidad">Ir al panel municipal</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-steel text-paper">
      <nav className="sticky top-0 z-[1100] flex bg-steel/95 backdrop-blur min-h-16 items-center justify-between gap-3 border-b border-paper/15 px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal-light font-display text-sm text-signal-light">
            A
          </span>
          <span className="text-lg font-black">FixMyCity</span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
          >
            <Link to="/municipalidad">
              <ArrowRight aria-hidden="true" className="rotate-180" /> Panel municipal
            </Link>
          </Button>
          <Button
            onClick={() => window.sessionStorage.removeItem("fmc-municipal-session")}
            variant="ghost"
            size="sm"
            className="text-paper hover:bg-paper/10 hover:text-paper"
            aria-label="Cerrar sesión municipal"
          >
            <LogOut aria-hidden="true" /> <span className="hidden sm:inline">Cerrar sesión</span>
          </Button>
        </div>
      </nav>

      <main className="page-content px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <header className="mb-8 flex items-end justify-between gap-6 border-b-2 border-paper/20 pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-light">(05)</span>
            <div>
              <p className="font-mono text-[10px] uppercase text-paper/75">Ajustes</p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Configuración</h1>
            </div>
          </div>
          <p className="hidden font-mono text-[10px] uppercase text-paper/75 sm:block">
            Municipalidad de Ate
          </p>
        </header>

        <form onSubmit={save} className="mx-auto grid max-w-3xl gap-6">
          <Card title="Perfil del operador">
            <div className="mb-5 flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-signal-light font-bold text-ink">
                {profile.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")}
              </span>
              <div>
                <p className="font-bold">{profile.name}</p>
                <p className="text-sm text-paper/75">{profile.role} · Muni Ate</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1 block font-mono text-[10px] uppercase text-paper/75">
                  Nombre completo
                </span>
                <input
                  value={profile.name}
                  onChange={(e) => touch(setProfile)({ ...profile, name: e.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase text-paper/75">
                  Cargo
                </span>
                <input
                  value={profile.role}
                  onChange={(e) => touch(setProfile)({ ...profile, role: e.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase text-paper/75">
                  Correo electrónico
                </span>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => touch(setProfile)({ ...profile, email: e.target.value })}
                  className={fieldClass}
                />
              </label>
            </div>
          </Card>

          <Card
            title="Clasificación automática"
            description="Qué hace la inteligencia artificial al recibir cada reporte. El personal siempre puede revisar y corregir."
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
            <div className="mt-5 border-t border-paper/10 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <span id="umbral-label" className="font-semibold">
                  Umbral de confianza
                </span>
                <span className="font-mono text-sm text-safe-light">{threshold}%</span>
              </div>
              <Slider
                value={[threshold]}
                onValueChange={([v]) => touch(setThreshold)(v ?? threshold)}
                min={50}
                max={95}
                step={5}
                thumbLabel="Umbral de confianza"
                className="max-w-sm [&_[role=slider]]:border-safe-light [&_[role=slider]]:bg-paper [&>span:first-child]:bg-paper/20 [&>span:first-child>span]:bg-safe-light"
              />
              <p className="mt-3 text-sm text-paper/75">
                Los reportes clasificados con una confianza menor quedan marcados para revisión
                manual.
              </p>
            </div>
          </Card>

          <Card
            title="Plazos de atención"
            description="Plazo de referencia por categoría. Al superarlo sin resolverse, el reporte pasa a «Vencido»."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((c) => (
                <label
                  key={c}
                  className="flex items-center justify-between gap-3 rounded-md border border-paper/10 bg-paper/5 px-4 py-3"
                >
                  <span className="font-semibold">{c}</span>
                  <span className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={deadlines[c]}
                      onChange={(e) =>
                        touch(setDeadlines)({ ...deadlines, [c]: Number(e.target.value) })
                      }
                      className="w-16 rounded-md border border-paper/15 bg-ink/40 px-2 py-1 text-right font-mono text-sm text-paper outline-none focus:border-signal-light"
                    />
                    <span className="text-sm text-paper/75">días</span>
                  </span>
                </label>
              ))}
              <label className="flex items-center justify-between gap-3 rounded-md border border-paper/10 bg-paper/5 px-4 py-3 sm:col-span-2">
                <span>
                  <span className="block font-semibold">Radio para detectar duplicados</span>
                  <span className="block text-sm text-paper/75">
                    Distancia máxima entre dos reportes del mismo problema.
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <input
                    type="number"
                    min={10}
                    max={500}
                    step={10}
                    value={radius}
                    onChange={(e) => touch(setRadius)(Number(e.target.value))}
                    className="w-20 rounded-md border border-paper/15 bg-ink/40 px-2 py-1 text-right font-mono text-sm text-paper outline-none focus:border-signal-light"
                  />
                  <span className="text-sm text-paper/75">m</span>
                </span>
              </label>
            </div>
          </Card>

          <Card title="Avisos al personal">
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
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-4">
            <p role="status" className="flex items-center gap-2 text-sm text-safe-light">
              {saved && (
                <>
                  <Check aria-hidden="true" size={16} /> Cambios guardados
                </>
              )}
            </p>
            <Button type="submit" size="lg" className="font-bold">
              Guardar cambios
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

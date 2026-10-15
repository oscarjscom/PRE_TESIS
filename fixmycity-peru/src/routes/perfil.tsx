import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Bell, ChevronRight, FileSearch, History, Map as MapIcon, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReports } from "@/lib/reports-store";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — FixMyCity Ate" },
      {
        name: "description",
        content: "Resumen de tus reportes, consulta de expedientes y ayuda para vecinos de Ate.",
      },
    ],
  }),
  component: PerfilPage,
});

const faqs = [
  {
    q: "¿Necesito crear una cuenta?",
    a: "No. Al enviar un reporte recibes un código de expediente (por ejemplo, EXP-1240). Con ese código puedes consultar su estado cuando quieras.",
  },
  {
    q: "¿Quién decide la categoría y la urgencia?",
    a: "La aplicación las asigna automáticamente a partir de tu descripción: si hay riesgo para las personas, si está cerca de un colegio, hospital o paradero, el tipo de vía y la magnitud del problema. El personal municipal puede revisarlas y corregirlas.",
  },
  {
    q: "¿Qué significa «Vencido»?",
    a: "Que el reporte superó el plazo de atención que la municipalidad definió para ese tipo de problema y todavía no se resuelve.",
  },
  {
    q: "¿Por qué mi reporte se derivó a otra entidad?",
    a: "No todos los problemas los atiende la municipalidad: el alumbrado de las vías públicas corresponde a la empresa de distribución eléctrica y las fugas en la red de agua o desagüe, a Sedapal.",
  },
];

function PerfilPage() {
  const { reports } = useReports();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [notFound, setNotFound] = useState(false);

  const stats = [
    { label: "Reportes", value: reports.length },
    { label: "Resueltos", value: reports.filter((r) => r.status === "Resuelto").length },
    { label: "Vencidos", value: reports.filter((r) => r.status === "Vencido").length },
  ];

  function lookup(e: FormEvent) {
    e.preventDefault();
    const raw = code.trim().toUpperCase();
    const id = raw.startsWith("EXP-") ? raw : `EXP-${raw}`;
    if (reports.some((r) => r.id === id)) {
      navigate({ to: "/reporte/$id", params: { id } });
    } else {
      setNotFound(true);
    }
  }

  const links = [
    {
      to: "/notificaciones" as const,
      label: "Notificaciones",
      hint: "Cambios de estado de tus reportes",
      icon: Bell,
    },
    {
      to: "/ciudadano" as const,
      label: "Mis reportes",
      hint: "Historial completo y nuevo reporte",
      icon: History,
    },
    {
      to: "/reportes" as const,
      label: "Mapa público",
      hint: "Reportes de tu sector",
      icon: MapIcon,
    },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink">
      <nav className="sticky top-0 z-[1100] flex bg-paper/95 backdrop-blur min-h-16 flex-wrap items-center justify-between gap-3 border-b-2 border-ink px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal-light font-display text-sm text-signal-light">
            A
          </span>
          <span className="text-lg font-black tracking-tight">FixMyCity</span>
        </Link>
        <Button asChild variant="outline" size="sm">
          <Link to="/ciudadano">Reportar</Link>
        </Button>
      </nav>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-8 md:py-12">
        <header className="mb-8 flex items-center gap-4 border-b-2 border-ink pb-4">
          <span className="font-mono text-xs text-signal-strong">(05)</span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">Vecino</p>
            <h1 className="font-display text-4xl leading-none md:text-5xl">Mi perfil</h1>
          </div>
        </header>

        <section
          className="flex items-center gap-4 rounded-lg bg-steel p-5 text-paper shadow-document"
          aria-label="Datos del vecino"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-signal-light text-ink">
            <UserRound aria-hidden="true" size={28} />
          </span>
          <div>
            <p className="text-lg font-bold">Vecino de Ate</p>
            <p className="text-sm text-paper/75">
              Sin cuenta: sigues tus reportes con su código de expediente.
            </p>
          </div>
        </section>

        <dl className="mt-4 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10"
            >
              <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink/65">
                {s.label}
              </dt>
              <dd className="mt-1 font-display text-3xl leading-none">{s.value}</dd>
            </div>
          ))}
        </dl>

        <form
          onSubmit={lookup}
          className="mt-8 rounded-md bg-card p-5 shadow-document ring-1 ring-ink/10"
        >
          <label htmlFor="codigo" className="font-bold">
            Consultar un expediente
          </label>
          <p className="mt-1 text-sm text-ink/75">
            Escribe el código que recibiste al enviar tu reporte.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              id="codigo"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setNotFound(false);
              }}
              placeholder="EXP-1240"
              aria-describedby={notFound ? "codigo-error" : undefined}
              aria-invalid={notFound}
              className="min-w-0 flex-1 rounded-md border border-ink/20 bg-paper px-3 py-2 font-mono text-sm uppercase outline-none placeholder:text-ink/60 focus:border-signal"
            />
            <Button type="submit" disabled={!code.trim()} className="font-bold">
              <FileSearch aria-hidden="true" /> Consultar
            </Button>
          </div>
          {notFound && (
            <p
              id="codigo-error"
              role="alert"
              className="mt-2 text-sm font-semibold text-destructive"
            >
              No encontramos ese expediente. Revisa el código e inténtalo de nuevo.
            </p>
          )}
        </form>

        <ul className="mt-8 space-y-3">
          {links.map(({ to, label, hint, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex items-center gap-4 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring"
              >
                <Icon aria-hidden="true" size={20} className="shrink-0 text-steel" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{label}</span>
                  <span className="block text-sm text-ink/75">{hint}</span>
                </span>
                <ChevronRight aria-hidden="true" size={18} className="text-ink/65" />
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-10" aria-labelledby="ayuda">
          <h2
            id="ayuda"
            className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/65"
          >
            Ayuda
          </h2>
          <div className="divide-y divide-ink/10 rounded-md bg-card shadow-document ring-1 ring-ink/10">
            {faqs.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold focus-ring">
                  {f.q}
                  <ChevronRight
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-2 text-sm text-ink/75">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import heroAte from "@/assets/hero-ate.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FixMyCity Ate — Reporta tu barrio" },
      {
        name: "description",
        content:
          "Plataforma de reportes ciudadanos de la Municipalidad de Ate, Lima. Reporta baches, basura y alumbrado con foto y seguimiento de expediente.",
      },
      { property: "og:title", content: "FixMyCity Ate — La calle es de todos" },
      {
        property: "og:description",
        content:
          "Cada aviso vecinal se convierte en un expediente oficial con seguimiento. Ciudadano y Municipalidad conectados.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="relative overflow-hidden">
        <img
          src={heroAte}
          alt="Calle de un barrio de Ate al anochecer con grietas en el asfalto"
          className="absolute inset-0 h-full w-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />

        <nav className="relative z-10 flex h-16 items-center justify-between border-b border-paper/15 px-8 md:px-14">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-full border-2 border-signal font-display text-sm text-signal">
              A
            </span>
            <span className="text-lg font-black tracking-tight">FixMyCity</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/50">
              Municipalidad de Ate
            </span>
          </div>
          <div className="hidden items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/50 sm:flex">
            <span>Lima, Perú</span>
            <span className="size-1 rounded-full bg-signal" />
            <span>Est. 2024</span>
          </div>
        </nav>

        <div className="relative z-10 px-8 pb-24 pt-16 md:px-14 md:pb-32 md:pt-24">
          <div className="mb-6 flex items-center gap-3 animate-fmc-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-signal/60 bg-ink/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
              <span className="size-1.5 rounded-full bg-signal" />
              Plataforma activa
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/50">
              Señalética · Expediente N° 001–1240
            </span>
          </div>
          <h1 className="max-w-[16ch] font-display text-[clamp(3.5rem,13vw,11rem)] leading-[0.82] tracking-tight text-balance animate-fmc-up [animation-delay:60ms]">
            LA CALLE
            <br />
            ES
            <br />
            <span className="text-signal">DE TODOS</span>
          </h1>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end">
            <p className="max-w-[42ch] text-lg leading-snug text-pretty text-paper/75 animate-fmc-up [animation-delay:140ms]">
              Reporta un bache, una luminaria apagada o la basura acumulada.
              Cada aviso se convierte en un expediente oficial con seguimiento.
            </p>
            <div className="flex flex-wrap gap-3 animate-fmc-up [animation-delay:200ms]">
              <Link
                to="/ciudadano"
                className="group inline-flex items-center gap-2 rounded-md bg-signal px-6 py-3.5 font-bold tracking-tight text-paper transition-colors hover:bg-signal/85"
              >
                Reportar desde el barrio{" "}
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                to="/municipalidad"
                className="inline-flex items-center gap-2 rounded-md bg-paper px-6 py-3.5 font-bold tracking-tight text-ink transition-colors hover:bg-paper/85"
              >
                Panel municipal
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="grid border-t border-paper/15 sm:grid-cols-3">
        <Link
          to="/ciudadano"
          className="group flex items-center justify-between gap-4 border-b border-paper/15 px-8 py-8 transition-colors hover:bg-paper/5 md:px-14 sm:border-b-0 sm:border-r"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
              Vista 01
            </p>
            <p className="mt-1 text-lg font-semibold tracking-tight">Vista Ciudadano</p>
            <p className="mt-0.5 text-[13px] text-paper/60">
              Reporta con foto, dirección y sigue tu expediente.
            </p>
          </div>
          <span className="shrink-0 text-2xl text-signal transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
        <Link
          to="/municipalidad"
          className="group flex items-center justify-between gap-4 border-b border-paper/15 px-8 py-8 transition-colors hover:bg-paper/5 md:px-14 sm:border-b-0 sm:border-r"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
              Vista 02
            </p>
            <p className="mt-1 text-lg font-semibold tracking-tight">
              Vista Municipalidad
            </p>
            <p className="mt-0.5 text-[13px] text-paper/60">
              Tablero de incidencias, zonas, prioridades y métricas.
            </p>
          </div>
          <span className="shrink-0 text-2xl text-signal transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
        <Link
          to="/reportes"
          className="group flex items-center justify-between gap-4 px-8 py-8 transition-colors hover:bg-paper/5 md:px-14"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
              Vista 03
            </p>
            <p className="mt-1 text-lg font-semibold tracking-tight">
              Reportes públicos
            </p>
            <p className="mt-0.5 text-[13px] text-paper/60">
              Todos los reportes de Ate y su ubicación en el mapa.
            </p>
          </div>
          <span className="shrink-0 text-2xl text-signal transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </section>

      <footer className="flex flex-col items-center justify-between gap-4 border-t border-paper/15 px-8 py-8 md:flex-row md:px-14">
        <div className="flex items-center gap-3">
          <span className="grid size-7 place-items-center rounded-full border-2 border-signal font-display text-xs text-signal">
            A
          </span>
          <span className="font-black tracking-tight">FixMyCity</span>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">
          Municipalidad de Ate · Lima, Perú
        </p>
      </footer>
    </div>
  );
}

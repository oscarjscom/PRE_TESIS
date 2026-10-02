import { createFileRoute, Link } from "@tanstack/react-router";
import { ALL_STATUSES, type ReportStatus } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import potholeImg from "@/assets/pothole.jpg";

export const Route = createFileRoute("/reporte/$id")({
  head: () => ({
    meta: [
      { title: "Detalle de reporte — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Sigue tu expediente en Ate: foto de evidencia, categoría, dirección, urgencia y línea de tiempo de estados.",
      },
      { property: "og:title", content: "Detalle de reporte — FixMyCity Ate" },
      {
        property: "og:description",
        content: "Foto, categoría, ubicación y línea de tiempo del expediente vecinal.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportDetail,
});

const urgencyStyle: Record<string, string> = {
  Alta: "bg-signal/15 text-signal",
  Media: "bg-steel/15 text-steel",
  Baja: "bg-safe/15 text-safe",
};

function ReportDetail() {
  const { id } = Route.useParams();
  const { reports } = useReports();
  const report = reports.find((r) => r.id === id);

  if (!report) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-8 text-ink">
        <div className="text-center">
          <h1 className="font-display text-4xl tracking-tight">Expediente no encontrado</h1>
          <p className="mt-2 text-sm text-ink/60">
            El reporte {id} no existe en esta sesión.
          </p>
          <Link
            to="/ciudadano"
            className="mt-6 inline-block rounded-md bg-signal px-4 py-2 text-sm font-bold text-paper"
          >
            Volver a mis reportes
          </Link>
        </div>
      </div>
    );
  }

  const history = report.history ?? [{ status: report.status, date: report.date ?? "—" }];
  const doneMap = new Map<ReportStatus, string>();
  history.forEach((h) => doneMap.set(h.status, h.date));
  const timeline = ALL_STATUSES.filter((s) => s !== "Vencido" || doneMap.has("Vencido"));

  return (
    <div className="min-h-screen bg-paper text-ink">
      <nav className="flex h-16 items-center justify-between border-b-2 border-ink px-8 md:px-14">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal font-display text-sm text-signal">
            A
          </span>
          <span className="text-lg font-black tracking-tight">FixMyCity</span>
        </Link>
        <Link
          to="/ciudadano"
          className="rounded-md border border-ink/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors hover:border-signal hover:text-signal"
        >
          ← Mis reportes
        </Link>
      </nav>

      <section className="px-8 py-12 md:px-14 md:py-16">
        <div className="mb-10 flex items-end justify-between gap-6 border-b-2 border-ink pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/50">
              Expediente {report.id}
            </p>
            <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
              {report.category}
            </h1>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${urgencyStyle[report.urgency ?? "Media"]}`}
          >
            Urgencia {report.urgency ?? "Media"}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <img
              src={report.photoUrl ?? potholeImg}
              alt={`Evidencia del reporte ${report.id}: ${report.category} en ${report.address}`}
              className="aspect-[16/9] w-full rounded-lg object-cover outline-1 -outline-offset-1 outline-ink/10"
            />

            <div className="mt-6 rounded-lg bg-white/60 p-5 ring-1 ring-ink/10">
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/50">Categoría</dt>
                  <dd className="font-bold">{report.category}</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/50">Dirección</dt>
                  <dd className="text-right font-bold">{report.address}</dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/50">Sector</dt>
                  <dd className="font-semibold">{report.zone}</dd>
                </div>
                {report.coords && (
                  <div className="flex justify-between gap-6">
                    <dt className="text-ink/50">Coordenadas</dt>
                    <dd className="font-mono text-xs">
                      {report.coords.lat.toFixed(5)}, {report.coords.lng.toFixed(5)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-6">
                  <dt className="text-ink/50">Reportado por</dt>
                  <dd className="font-semibold">{report.reporter ?? "Vecino/a"}</dd>
                </div>
              </dl>

              {report.description && (
                <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-pretty text-ink/80">
                  “{report.description}”
                </p>
              )}
              {report.reasoning && (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/45">
                  Clasificación automática: {report.reasoning}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
              Línea de tiempo
            </p>
            <ol className="relative space-y-7 border-l-2 border-ink/15 pl-6">
              {timeline.map((s) => {
                const date = doneMap.get(s);
                const isCurrent = report.status === s;
                return (
                  <li key={s} className="relative">
                    <span
                      className={`absolute -left-[31px] top-1 size-4 rounded-full border-2 ${
                        isCurrent
                          ? "border-signal bg-signal ring-4 ring-signal/20"
                          : date
                            ? "border-ink bg-ink"
                            : "border-ink/25 bg-paper"
                      }`}
                    />
                    <p
                      className={`font-display text-xl leading-none tracking-tight ${
                        date ? "text-ink" : "text-ink/35"
                      }`}
                    >
                      {s}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/45">
                      {date ?? "Pendiente"}
                    </p>
                    {history.find((h) => h.status === s)?.note && (
                      <p className="mt-1 text-sm text-ink/60">
                        {history.find((h) => h.status === s)?.note}
                      </p>
                    )}
                    {isCurrent && (
                      <span className="mt-2 inline-block rounded-full bg-signal/10 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-wide text-signal">
                        Estado actual
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}

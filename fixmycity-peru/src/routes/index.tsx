import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LandingCarousel } from "@/components/LandingCarousel";
import { ReportPhoto } from "@/components/ReportPhoto";
import { initialReports } from "@/lib/reports";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FixMyCity Ate — Reporta tu barrio" },
      {
        name: "description",
        content:
          "Plataforma de reportes ciudadanos de la Municipalidad de Ate, Lima. Reporta baches, veredas dañadas, basura y alumbrado con foto y seguimiento.",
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
    <div className="landing-page min-h-dvh bg-paper text-ink">
      <header className="landing-header">
        <nav
          aria-label="Navegación principal"
          className="landing-nav mx-auto flex items-center justify-between px-5 sm:px-8"
        >
          <Link to="/" className="landing-brand focus-ring" aria-label="FixMyCity Ate, inicio">
            <span className="landing-mark" aria-hidden="true">
              A
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight">FixMyCity</span>
              <span className="landing-brand-caption">Municipalidad de Ate</span>
            </span>
          </Link>
          <div className="flex items-center gap-4 sm:gap-7">
            <Link to="/reportes" className="landing-nav-link hidden sm:inline-flex">
              Reportes públicos
            </Link>
            <Link to="/municipalidad" className="landing-nav-link hidden md:inline-flex">
              Portal municipal
            </Link>
            <Link to="/ciudadano" className="landing-nav-cta">
              Reportar <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero mx-auto grid items-center gap-10 px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
          <div className="landing-copy">
            <p className="landing-eyebrow">
              <span className="landing-live-dot" />
              Distrito de Ate · Lima
            </p>
            <h1 className="landing-title text-balance">
              Una ciudad más cuidada empieza <span>con un aviso.</span>
            </h1>
            <p className="landing-description">
              ¿Un bache, una vereda dañada, una luminaria apagada o basura acumulada? Cuéntanos qué
              ocurre en Ate y sigue el avance de tu reporte.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/ciudadano" className="landing-primary-action">
                Reportar un problema <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/reportes" className="landing-secondary-action">
                Explorar reportes <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="landing-categories" aria-label="Problemas que puedes reportar">
              <span>Baches</span>
              <span>Veredas</span>
              <span>Alumbrado</span>
              <span>Limpieza pública</span>
            </div>
          </div>

          <LandingCarousel />
        </section>

        <section className="landing-paths mx-auto px-5 pb-16 sm:px-8 md:pb-20">
          <div className="landing-section-heading">
            <div>
              <p className="landing-eyebrow">Atención vecinal · Ate</p>
              <h2>Reporta y sigue cada paso.</h2>
            </div>
            <p>Ubicación, descripción y seguimiento en un solo flujo para el distrito de Ate.</p>
          </div>
          <div className="landing-community-grid">
            <section className="landing-how-panel" aria-labelledby="landing-how-title">
              <p className="landing-path-number">ASÍ FUNCIONA</p>
              <h3 id="landing-how-title">Tres pasos, sin perder el hilo.</h3>
              <ol className="landing-how-list">
                <li>
                  <span>01</span>
                  <p>Indica la dirección o comparte tu ubicación dentro de Ate.</p>
                </li>
                <li>
                  <span>02</span>
                  <p>Describe el problema y, si puedes, adjunta una foto.</p>
                </li>
                <li>
                  <span>03</span>
                  <p>Recibe un expediente y consulta sus cambios de estado.</p>
                </li>
              </ol>
              <div className="landing-how-links">
                <Link to="/ciudadano" className="landing-primary-action">
                  Crear reporte <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/municipalidad" className="landing-municipal-link">
                  Portal municipal <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <aside className="landing-recent-panel" aria-labelledby="landing-recent-title">
              <div className="landing-recent-heading">
                <div>
                  <p className="landing-path-number">ACTIVIDAD VECINAL</p>
                  <h3 id="landing-recent-title">Reportes recientes</h3>
                </div>
                <Link to="/reportes" aria-label="Ver todos los reportes de Ate">
                  Ver mapa <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <ul className="landing-recent-list">
                {initialReports.slice(0, 3).map((report) => (
                  <li key={report.id}>
                    <Link
                      to="/reporte/$id"
                      params={{ id: report.id }}
                      className="landing-recent-row"
                    >
                      <ReportPhoto report={report} className="landing-recent-photo" compact />
                      <span className="landing-recent-copy">
                        <span className="landing-recent-meta">
                          {report.zone} · {report.category}
                        </span>
                        <span className="landing-recent-address">{report.address}</span>
                      </span>
                      <span className="landing-recent-status">{report.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="landing-recent-note">
                Los expedientes son referenciales. Las fotos muestran lugares de Ate, no cada
                incidencia.
              </p>
            </aside>
          </div>
        </section>
      </main>

      <footer className="landing-footer px-5 sm:px-8">
        <span className="font-bold tracking-tight">
          FixMyCity <span className="font-normal">· Ate</span>
        </span>
        <span>Una herramienta para cuidar el lugar que compartimos.</span>
        <span>Lima, Perú</span>
      </footer>
    </div>
  );
}

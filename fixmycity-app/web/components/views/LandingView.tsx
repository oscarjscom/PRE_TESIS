"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Camera,
  Eye,
  ListOrdered,
  MapPinned,
  Send,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/kit";
import { CountUp, Reveal } from "@/components/ui/motion";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import { ALL_CATEGORIES } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";

const BENEFICIOS = [
  {
    icon: Timer,
    titulo: "Reporta en un minuto",
    texto: "Marca el lugar, cuenta qué pasa y adjunta una foto. Sin colas ni formularios largos.",
  },
  {
    icon: ListOrdered,
    titulo: "Lo urgente va primero",
    texto:
      "Cada reporte recibe una categoría y una urgencia sugeridas, para que la municipalidad ordene su atención.",
  },
  {
    icon: Eye,
    titulo: "Sigue tu caso",
    texto: "Recibes un código de expediente y ves cada cambio de estado, hasta que se resuelva.",
  },
];

const PASOS = [
  {
    icon: MapPinned,
    titulo: "Indica dónde está",
    texto: "Escribe la dirección o usa tu ubicación. El mapa te muestra el punto exacto.",
  },
  {
    icon: Camera,
    titulo: "Cuenta qué ocurre",
    texto: "Describe el problema con tus palabras y, si puedes, agrega una foto.",
  },
  {
    icon: Send,
    titulo: "Envía y haz seguimiento",
    texto: "Te damos un código de expediente para consultar el avance cuando quieras.",
  },
];

export function LandingView() {
  const { reports, mode } = useReports();

  const cifras = useMemo(() => {
    const resueltos = reports.filter((r) => r.status === "Resuelto").length;
    const enAtencion = reports.filter(
      (r) => r.status === "Recibido" || r.status === "En proceso",
    ).length;
    return {
      total: reports.length,
      resueltos,
      enAtencion,
      tasa: reports.length ? Math.round((resueltos / reports.length) * 100) : 0,
    };
  }, [reports]);

  const recientes = useMemo(
    () => [...reports].sort((a, b) => reportTime(b) - reportTime(a)).slice(0, 4),
    [reports],
  );

  return (
    <SiteShell>
      {/* Portada */}
      <section className="relative isolate overflow-hidden bg-navy text-on-navy">
        <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-40 -z-10 size-[36rem] rounded-full bg-brand-solid/25 blur-3xl"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-line bg-white/5 px-3 py-1.5 text-xs font-semibold text-on-navy">
              <span aria-hidden="true" className="size-2 rounded-full bg-sun" />
              Distrito de Ate · Lima
            </p>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-[3.5rem]">
              Una ciudad más cuidada empieza <span className="text-sun">con un aviso.</span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-on-navy-muted">
              ¿Un bache, una vereda rota, un poste apagado o basura acumulada? Repórtalo a la
              Municipalidad de Ate y sigue el avance de tu caso.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/ciudadano">
                  Reportar un problema <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-navy-line bg-white/5 text-white hover:border-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/reportes">Ver mapa de reportes</Link>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-navy-muted">
              {["Gratis para el vecino", "Menos de un minuto", "Seguimiento público"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="size-4 text-sun" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Panel de cifras */}
          <div
            className="animate-rise rounded-3xl border border-line bg-surface p-5 text-fg shadow-pop [animation-delay:120ms] sm:p-6"
            aria-label="Resumen de reportes en Ate"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Reportes en Ate</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-fg-muted">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${mode === "api" ? "bg-ok" : "bg-warn"}`}
                />
                {mode === "api" ? "Datos en línea" : mode === "cargando" ? "Cargando" : "Demostración"}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: "Reportados", value: cifras.total, tono: "text-fg" },
                { label: "En atención", value: cifras.enAtencion, tono: "text-brand" },
                { label: "Resueltos", value: cifras.resueltos, tono: "text-ok" },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl bg-surface-2 p-4">
                  <dd className={`font-display text-3xl font-extrabold leading-none ${c.tono}`}>
                    <CountUp value={c.value} />
                  </dd>
                  <dt className="mt-2 text-xs font-medium text-fg-muted">{c.label}</dt>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-medium text-fg-muted">
                <span>Casos resueltos</span>
                <span>{cifras.tasa}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-ok transition-[width] duration-1000 ease-out"
                  style={{ width: `${cifras.tasa}%` }}
                />
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">
                Últimos reportes
              </p>
              <ul className="mt-2 divide-y divide-line">
                {recientes.map((r) => {
                  const Icono = CATEGORIAS[r.category].icon;
                  return (
                    <li key={r.id}>
                      <Link
                        href={`/reporte/${r.id}`}
                        className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-surface-2 focus-ring"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                          <Icono aria-hidden="true" className="size-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{r.address}</span>
                          <span className="block truncate text-xs text-fg-subtle">
                            {r.category} · {r.timeAgo}
                          </span>
                        </span>
                        <StatusBadge status={r.status} />
                      </Link>
                    </li>
                  );
                })}
                {recientes.length === 0 && (
                  <li className="py-6 text-center text-sm text-fg-subtle">
                    {mode === "cargando" ? "Cargando…" : "Aún no hay reportes."}
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Para qué sirve */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20" aria-labelledby="para-que">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            Para qué sirve
          </p>
          <h2 id="para-que" className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Un canal directo entre los vecinos y la municipalidad
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {BENEFICIOS.map(({ icon: Icon, titulo, texto }, i) => (
            <Reveal key={titulo} delay={i * 0.08}>
              <article className="h-full rounded-2xl border border-line bg-surface p-6 shadow-card transition-transform duration-300 hover:-translate-y-1">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{titulo}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{texto}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Qué se puede reportar */}
      <section className="border-y border-line bg-surface" aria-labelledby="que-reportar">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              Qué puedes reportar
            </p>
            <h2 id="que-reportar" className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
              Problemas de la vía pública en Ate
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">
              No necesitas elegir la categoría: la app la sugiere a partir de lo que describes.
            </p>
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
            {ALL_CATEGORIES.filter((c) => c !== "Otro").map((c, i) => {
              const { icon: Icon, plural, ejemplo } = CATEGORIAS[c];
              return (
                <li key={c}>
                  <Reveal delay={i * 0.05}>
                    <div className="flex h-full items-start gap-4 rounded-2xl bg-canvas p-5">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-sun">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <div>
                        <h3 className="font-bold">{plural}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{ejemplo}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Cómo se usa */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20" aria-labelledby="como-se-usa">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            Cómo se usa
          </p>
          <h2 id="como-se-usa" className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Tres pasos, desde tu celular
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {PASOS.map(({ icon: Icon, titulo, texto }, i) => (
            <li key={titulo}>
              <Reveal delay={i * 0.08}>
                <div className="relative h-full rounded-2xl border border-line bg-surface p-6 shadow-card">
                  <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-surface-2">
                    {i + 1}
                  </span>
                  <span className="relative grid size-11 place-items-center rounded-xl bg-sun text-sun-ink">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{titulo}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{texto}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-8">
          <Link
            href="/como-funciona"
            className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand underline-offset-4 hover:underline focus-ring"
          >
            Ver la guía completa <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Reveal>
      </section>

      {/* Cierre */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-20">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy px-6 py-10 text-on-navy sm:px-10 sm:py-12">
            <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                  ¿Viste algo que necesita arreglo?
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-on-navy-muted">
                  Tu reporte ayuda a que Ate sepa dónde actuar primero.
                </p>
              </div>
              <Button asChild variant="accent" size="lg">
                <Link href="/ciudadano">
                  Reportar ahora <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}

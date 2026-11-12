"use client";

import Link from "next/link";
import { ArrowRight, Camera, ChevronDown, MapPinned, Send } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { PageHeader, StatusBadge, cardClass } from "@/components/ui/kit";
import { Reveal } from "@/components/ui/motion";
import type { ReportStatus } from "@/lib/reports";
import { cn } from "@/lib/utils";

const PASOS = [
  {
    icon: MapPinned,
    titulo: "Indica dónde está el problema",
    texto:
      "Escribe la dirección o una referencia y elige tu zona de Ate. Si estás en el lugar, toca «Usar mi ubicación» y el mapa marcará el punto exacto.",
    consejo: "Mientras más precisa la ubicación, más rápido la encuentra la cuadrilla.",
  },
  {
    icon: Camera,
    titulo: "Cuenta qué está pasando",
    texto:
      "Describe el problema con tus palabras: qué es, si hay riesgo para las personas y qué tan grande es. Si puedes, agrega una foto.",
    consejo: "Con tu descripción la app sugiere la categoría y la urgencia del reporte.",
  },
  {
    icon: Send,
    titulo: "Envía y sigue tu expediente",
    texto:
      "Al enviar recibes un código, por ejemplo EXP-1240. Con él consultas el estado cuando quieras, y te avisamos cada vez que cambie.",
    consejo: "Encuentras todos tus avisos en la sección Notificaciones.",
  },
];

const ESTADOS: Array<{ status: ReportStatus; texto: string }> = [
  { status: "Recibido", texto: "Tu reporte quedó registrado y espera ser asignado." },
  { status: "En proceso", texto: "El personal municipal ya lo está atendiendo." },
  { status: "Resuelto", texto: "El problema fue atendido y el caso se cerró." },
  { status: "Vencido", texto: "Superó el plazo de atención y sigue pendiente." },
];

const PREGUNTAS = [
  {
    q: "¿Necesito una cuenta?",
    a: "Para enviar reportes, sí: con tu cuenta de vecino confirmamos que cada reporte lo hace una persona real. Para consultar un expediente basta con su código.",
  },
  {
    q: "¿Quién decide la categoría y la urgencia?",
    a: "La aplicación las sugiere a partir de tu descripción: si hay riesgo para las personas, si está cerca de un colegio, hospital o paradero, el tipo de vía y la magnitud del problema. El personal municipal puede revisarlas y corregirlas.",
  },
  {
    q: "¿Por qué mi reporte se derivó a otra entidad?",
    a: "No todos los problemas los atiende la municipalidad: el alumbrado de las vías públicas corresponde a la empresa de distribución eléctrica y las fugas en la red de agua o desagüe, a Sedapal.",
  },
  {
    q: "¿Mis datos se publican?",
    a: "No. En el mapa público solo se muestran el problema, su ubicación y su estado. Tu nombre y tus datos de contacto no aparecen.",
  },
];

export function ComoFuncionaView() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl animate-rise px-4 py-8 sm:px-6 md:py-12">
        <PageHeader
          eyebrow="Guía rápida"
          title="Cómo reportar en Ate"
          description="Reportar toma menos de un minuto. Así funciona, paso a paso."
        />

        <ol className="space-y-4">
          {PASOS.map(({ icon: Icon, titulo, texto, consejo }, i) => (
            <li key={titulo}>
              <Reveal delay={i * 0.06}>
                <article className={cn(cardClass, "flex gap-4 p-5 sm:gap-5 sm:p-6")}>
                  <div className="flex flex-col items-center gap-2">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun text-sun-ink">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="text-xs font-bold text-fg-subtle">Paso {i + 1}</span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold">{titulo}</h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-fg-muted">{texto}</p>
                    <p className="mt-3 rounded-lg bg-brand-soft px-3 py-2 text-[13px] font-medium text-brand-ink">
                      {consejo}
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        <section className="mt-12" aria-labelledby="estados">
          <h2 id="estados" className="text-2xl font-extrabold">
            Qué significa cada estado
          </h2>
          <dl className={cn(cardClass, "mt-4 divide-y divide-line px-5")}>
            {ESTADOS.map(({ status, texto }) => (
              <div key={status} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-4">
                <dt className="w-28 shrink-0">
                  <StatusBadge status={status} />
                </dt>
                <dd className="min-w-0 flex-1 text-[15px] text-fg-muted">{texto}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12" aria-labelledby="preguntas">
          <h2 id="preguntas" className="text-2xl font-extrabold">
            Preguntas frecuentes
          </h2>
          <div className={cn(cardClass, "mt-4 divide-y divide-line")}>
            {PREGUNTAS.map((f) => (
              <details key={f.q} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-4 text-[15px] font-semibold focus-ring [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-fg-subtle transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 text-[15px] leading-relaxed text-fg-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-10 flex justify-center">
          <Button asChild size="lg">
            <Link href="/ciudadano">
              Reportar un problema <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </main>
    </SiteShell>
  );
}

"use client";

// Sección "Preguntas" con estilo de pegatinas (como "Competencias clave" de strike.uno),
// pero ordenadas: los estados del reporte son pegatinas de color con su explicación, y
// cada pregunta frecuente es una pegatina que, al tocarla, muestra su respuesta en una
// nota pegada con cinta. Todo es estático, sin animaciones de scroll.

import { useState } from "react";
import { MarcaAgua } from "@/components/ui/marca-agua";
import type { ReportStatus } from "@/lib/reports";
import { cn } from "@/lib/utils";

const ESTADOS: Array<{ status: ReportStatus; texto: string }> = [
  { status: "Recibido", texto: "Tu reporte quedó registrado y espera ser asignado." },
  { status: "En proceso", texto: "El personal municipal ya lo está atendiendo." },
  { status: "Resuelto", texto: "El problema fue atendido y el caso se cerró." },
  { status: "Vencido", texto: "Superó el plazo de atención y sigue pendiente." },
];

const COLOR_ESTADO: Record<ReportStatus, { fondo: string; texto: string; giro: string }> = {
  Recibido: { fondo: "#f3f1ed", texto: "#1c1a17", giro: "-rotate-2" },
  "En proceso": { fondo: "#ffb020", texto: "#1c1a17", giro: "rotate-1" },
  Resuelto: { fondo: "#4ade80", texto: "#1c1a17", giro: "-rotate-1" },
  Vencido: { fondo: "#e2462b", texto: "#ffffff", giro: "rotate-2" },
};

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

const ESTILO_PREGUNTA = [
  { fondo: "#c6f432", forma: "rounded-md", giro: "-rotate-2" },
  { fondo: "#38d3f5", forma: "rounded-full", giro: "rotate-1" },
  { fondo: "#ff4fa3", forma: "rounded-2xl", giro: "rotate-2" },
  { fondo: "#f3f1ed", forma: "rounded-md", giro: "-rotate-1" },
];

const pegatina =
  "border-2 border-[#1c1a17] shadow-[4px_4px_0_0_rgba(0,0,0,0.55)]";

export function PreguntasFrecuentes() {
  const [abierta, setAbierta] = useState(0);
  const actual = PREGUNTAS[abierta];

  return (
    <section aria-labelledby="preguntas-titulo" className="relative isolate overflow-hidden bg-navy text-on-navy">
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10" />
      <MarcaAgua className="top-24" />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="preguntas-titulo"
            className="font-bloque text-4xl leading-none text-[#f3f1ed] sm:text-6xl"
          >
            Preguntas
            <br />
            frecuentes
          </h2>
          <p className="max-w-sm text-sm text-on-navy-muted">
            Cada pegatina es una duda frecuente. Tócala para ver la respuesta.
          </p>
        </div>

        {/* Estados del reporte */}
        <h3 className="mt-14 font-bloque text-lg text-sun">Qué significa cada estado</h3>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ESTADOS.map(({ status, texto }) => {
            const c = COLOR_ESTADO[status];
            return (
              <li key={status}>
                <div
                  className={cn("h-full rounded-xl px-4 py-4", pegatina, c.giro)}
                  style={{ background: c.fondo, color: c.texto }}
                >
                  <p className="flex items-center gap-2 font-marcador text-2xl leading-none">
                    <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                    {status}
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-snug opacity-85">{texto}</p>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Preguntas: pegatinas a la izquierda, respuesta en una nota a la derecha */}
        <div className="mt-16 grid items-start gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <ul className="flex flex-wrap gap-x-5 gap-y-6" aria-label="Preguntas frecuentes">
            {PREGUNTAS.map((p, i) => {
              const e = ESTILO_PREGUNTA[i % ESTILO_PREGUNTA.length];
              const on = i === abierta;
              return (
                <li key={p.q}>
                  <button
                    type="button"
                    onClick={() => setAbierta(i)}
                    aria-pressed={on}
                    aria-controls="respuesta-pregunta"
                    className={cn(
                      "flex items-center gap-2 px-5 py-3 text-left font-bloque text-sm uppercase leading-snug text-[#1c1a17] transition-transform duration-200 focus-ring sm:text-base",
                      pegatina,
                      e.forma,
                      e.giro,
                      on ? "scale-105 ring-4 ring-sun/70" : "hover:scale-[1.03]",
                    )}
                    style={{ background: e.fondo }}
                  >
                    {on && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#1c1a17]" />}
                    {p.q}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="relative rotate-1">
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 z-10 h-6 w-28 -translate-x-1/2 -rotate-3 bg-[#f3f1ed]/75 shadow-sm"
            />
            <div
              id="respuesta-pregunta"
              aria-live="polite"
              className="rounded-sm bg-[#f3f1ed] px-6 pb-6 pt-8 text-[#1c1a17] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)]"
            >
              <p className="font-marcador text-2xl leading-tight sm:text-3xl">{actual.q}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-[#3d3a35]">{actual.a}</p>
              <p className="mt-6 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c2410c]">
                FixMyCity · Municipalidad de Ate
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { Report, ReportCategory } from "@/lib/reports";
import { cn } from "@/lib/utils";

const vitartePhoto = "/images/ate-vitarte.jpg";
const huaycanPhoto = "/images/ate-huaycan-plaza.png";
const huaycanAgencyPhoto = "/images/ate-huaycan-agency.jpg";

// Cuando un reporte no trae foto se muestra una imagen de contexto de Ate, con su crédito.
const referencePhotos: Partial<
  Record<ReportCategory, { src: string; alt: string; credit: string; source: string }>
> = {
  Bache: {
    src: vitartePhoto,
    alt: "Espacio público del sector de Vitarte, distrito de Ate",
    credit: "Municipalidad de Ate · CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Ciudad_Vitarte-Ate-Lima.jpg",
  },
  Vereda: {
    src: vitartePhoto,
    alt: "Espacio público del sector de Vitarte, distrito de Ate",
    credit: "Municipalidad de Ate · CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Ciudad_Vitarte-Ate-Lima.jpg",
  },
  Basura: {
    src: huaycanPhoto,
    alt: "Vista de la plaza de armas de Huaycán, distrito de Ate",
    credit: "Santi Chuco · CC BY 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Plaza_de_armas_de_Huayc%C3%A1n.png",
  },
  Alumbrado: {
    src: huaycanAgencyPhoto,
    alt: "Agencia municipal de Huaycán, distrito de Ate",
    credit: "Santi Chuco · CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Agencia_Municipal_de_Huayc%C3%A1n.jpg",
  },
  Escalón: {
    src: "/images/parallax/escalon-960.jpg",
    alt: "Escalera de concreto desgastada, con la pintura levantada",
    credit: "PattayaPatrol · CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:DSC_7577_A_weathered_concrete_staircase_with_peeling_paint_and_balustrades_leading_up_to_an_open_sunlit_landing_overlooking_a_clear_sky_and_distant_palm.jpg",
  },
  "Fuga de agua": {
    src: "/images/parallax/fuga-960.jpg",
    alt: "Zanja abierta en una calle para reparar una tubería de agua reventada",
    credit: "Jordiferrer · CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2016_Canonada_d%27aigua_rebentada_al_carrer_Ganduxer_01.jpg",
  },
  Otro: {
    src: vitartePhoto,
    alt: "Espacio público del sector de Vitarte, distrito de Ate",
    credit: "Municipalidad de Ate · CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Ciudad_Vitarte-Ate-Lima.jpg",
  },
};

/**
 * Foto de un reporte. El tamaño lo decide quien la usa con `className`
 * (por ejemplo "size-14" o "aspect-video w-full"). Con `caption` se indica debajo
 * si es la foto adjunta o una imagen de contexto, con su crédito.
 */
export function ReportPhoto({
  report,
  className,
  caption = false,
}: {
  report: Pick<Report, "category" | "photoUrl" | "code" | "address">;
  className?: string;
  caption?: boolean;
}) {
  const reference = referencePhotos[report.category];
  const src = report.photoUrl ?? reference?.src;
  const [rota, setRota] = useState(false);
  const esAdjunta = Boolean(report.photoUrl) && !rota;

  return (
    <figure className={cn("min-w-0", !caption && className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-surface-2",
          caption ? className : "size-full",
        )}
      >
        {src && !rota ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={
              report.photoUrl
                ? `Foto adjunta al reporte ${report.code} de ${report.category} en ${report.address}`
                : (reference?.alt ?? `Imagen referencial para un reporte de ${report.category}`)
            }
            loading="lazy"
            decoding="async"
            onError={() => setRota(true)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-fg-subtle">
            <ImageOff aria-hidden="true" className="size-5" />
            <span className="sr-only">{rota ? "No se pudo cargar la foto" : "Sin imagen"}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 text-xs text-fg-subtle">
          {esAdjunta ? (
            "Foto adjunta por el vecino."
          ) : reference && !report.photoUrl ? (
            <>
              Imagen de contexto de Ate, no es evidencia del caso.{" "}
              <a
                href={reference.source}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-fg"
              >
                {reference.credit}
              </a>
            </>
          ) : (
            "Sin foto disponible."
          )}
        </figcaption>
      )}
    </figure>
  );
}

"use client";

import { useState } from "react";
import type { Report, ReportCategory } from "@/lib/reports";

const vitartePhoto = "/images/ate-vitarte.jpg";
const huaycanPhoto = "/images/ate-huaycan-plaza.png";
const huaycanAgencyPhoto = "/images/ate-huaycan-agency.jpg";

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

export function ReportPhoto({
  report,
  className = "",
  creditLink = false,
  compact = false,
}: {
  report: Pick<Report, "category" | "photoUrl" | "code" | "address">;
  className?: string;
  creditLink?: boolean;
  compact?: boolean;
}) {
  const reference = referencePhotos[report.category];
  const src = report.photoUrl ?? reference?.src;
  const [rota, setRota] = useState(false);

  return (
    <figure className={`report-photo ${className}`.trim()}>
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
          onError={() => setRota(true)}
        />
      ) : (
        <div
          className="report-photo-empty"
          aria-label={rota ? "No se pudo cargar la foto" : "No hay imagen referencial para esta categoría"}
        >
          {rota ? "Foto no disponible" : "Sin imagen"}
        </div>
      )}
      <figcaption>
        {report.photoUrl && !rota ? (
          <span>Foto adjunta</span>
        ) : reference && !report.photoUrl ? (
          compact ? (
            <span>Ate · contexto</span>
          ) : creditLink ? (
            <a href={reference.source} target="_blank" rel="noreferrer">
              Ate · imagen contextual, no evidencia · {reference.credit}
            </a>
          ) : (
            <span title={`${reference.credit} · Wikimedia Commons`}>
              Ate · imagen contextual, no evidencia · {reference.credit}
            </span>
          )
        ) : (
          <span>Sin imagen referencial</span>
        )}
      </figcaption>
    </figure>
  );
}

import type { Report, ReportCategory } from "@/lib/reports";
import vitartePhoto from "@/assets/ate-vitarte.jpg";
import huaycanPhoto from "@/assets/ate-huaycan-plaza.png";
import huaycanAgencyPhoto from "@/assets/ate-huaycan-agency.jpg";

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
  report: Pick<Report, "category" | "photoUrl" | "id" | "address">;
  className?: string;
  creditLink?: boolean;
  compact?: boolean;
}) {
  const reference = referencePhotos[report.category];
  const src = report.photoUrl ?? reference?.src;

  return (
    <figure className={`report-photo ${className}`.trim()}>
      {src ? (
        <img
          src={src}
          alt={
            report.photoUrl
              ? `Foto adjunta al reporte ${report.id} de ${report.category} en ${report.address}`
              : (reference?.alt ?? `Imagen referencial para un reporte de ${report.category}`)
          }
          loading="lazy"
        />
      ) : (
        <div
          className="report-photo-empty"
          aria-label="No hay imagen referencial para esta categoría"
        >
          Sin imagen
        </div>
      )}
      <figcaption>
        {report.photoUrl ? (
          <span>Foto adjunta</span>
        ) : reference ? (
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

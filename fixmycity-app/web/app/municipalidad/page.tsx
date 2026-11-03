import type { Metadata } from "next";
import { MunicipalidadView } from "@/components/views/MunicipalidadView";

export const metadata: Metadata = {
  title: "Panel Municipalidad — FixMyCity Ate",
  description:
    "Panel de incidencias de la Municipalidad de Ate: expedientes, zonas, prioridades, estados y métricas de resolución.",
  openGraph: {
    title: "Panel Municipalidad — FixMyCity Ate",
    description: "Gestiona expedientes vecinales por zona, prioridad y estado.",
    type: "website",
  },
};

export default function MunicipalidadPage() {
  return <MunicipalidadView />;
}

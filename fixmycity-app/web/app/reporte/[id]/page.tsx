import type { Metadata } from "next";
import { ReporteDetailView } from "@/components/views/ReporteDetailView";

export const metadata: Metadata = {
  title: "Detalle de reporte — FixMyCity Ate",
  description:
    "Sigue tu expediente en Ate: foto de evidencia, categoría, dirección, urgencia y línea de tiempo de estados.",
  openGraph: {
    title: "Detalle de reporte — FixMyCity Ate",
    description: "Foto, categoría, ubicación y línea de tiempo del expediente vecinal.",
    type: "article",
  },
};

export default function ReporteDetailPage({ params }: { params: { id: string } }) {
  return <ReporteDetailView id={decodeURIComponent(params.id)} />;
}

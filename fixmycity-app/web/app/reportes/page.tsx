import type { Metadata } from "next";
import { ReportesView } from "@/components/views/ReportesView";

export const metadata: Metadata = {
  title: "Reportes públicos — FixMyCity Ate",
  description:
    "Todos los reportes ciudadanos de Ate, Lima: estado, categoría y ubicación en el mapa. Transparencia y evita duplicados.",
};

export default function ReportesPage() {
  return <ReportesView />;
}

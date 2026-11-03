import type { Metadata } from "next";
import { AnaliticasView } from "@/components/views/AnaliticasView";

export const metadata: Metadata = {
  title: "Analíticas — FixMyCity Ate",
  description: "Tendencia de reportes, distribución por zona y tiempo de resolución en Ate, Lima.",
};

export default function AnaliticasPage() {
  return <AnaliticasView />;
}

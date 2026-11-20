// Versión para el celular de app/mis-reportes/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { MisReportesView } from "@/components/movil/views/MisReportesView";

export const metadata: Metadata = {
  title: "Mis reportes — FixMyCity Ate",
  description: "Revisa todos los problemas que reportaste en Ate y en qué estado está cada uno.",
};

export default function MisReportesPage() {
  return <MisReportesView />;
}

import type { Metadata } from "next";
import { PerfilView } from "@/components/views/PerfilView";

export const metadata: Metadata = {
  title: "Mi perfil — FixMyCity Ate",
  description: "Resumen de tus reportes, consulta de expedientes y ayuda para vecinos de Ate.",
};

export default function PerfilPage() {
  return <PerfilView />;
}

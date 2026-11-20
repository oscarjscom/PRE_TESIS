// Versión para el celular de app/perfil/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { PerfilView } from "@/components/movil/views/PerfilView";

export const metadata: Metadata = {
  title: "Mi perfil — FixMyCity Ate",
  description: "Resumen de tus reportes, consulta de expedientes y ayuda para vecinos de Ate.",
};

export default function PerfilPage() {
  return <PerfilView />;
}

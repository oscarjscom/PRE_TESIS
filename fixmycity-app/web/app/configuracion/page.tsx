import type { Metadata } from "next";
import { ConfiguracionView } from "@/components/views/ConfiguracionView";

export const metadata: Metadata = {
  title: "Configuración — FixMyCity Ate",
  description:
    "Perfil del operador, clasificación automática, plazos de atención y avisos del panel municipal.",
};

export default function ConfiguracionPage() {
  return <ConfiguracionView />;
}

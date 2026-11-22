import type { Metadata } from "next";
import { AvisosVecinosView } from "@/components/views/AvisosVecinosView";

export const metadata: Metadata = {
  title: "Avisos para los vecinos — FixMyCity Ate",
  description: "Publica mantenimientos, novedades y avisos importantes para los vecinos de Ate.",
};

export default function AvisosVecinosPage() {
  return <AvisosVecinosView />;
}

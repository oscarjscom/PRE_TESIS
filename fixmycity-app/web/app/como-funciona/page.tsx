import type { Metadata } from "next";
import { ComoFuncionaView } from "@/components/views/ComoFuncionaView";

export const metadata: Metadata = {
  title: "Cómo reportar — FixMyCity Ate",
  description: "Los tres pasos para reportar un problema en tu barrio y hacerle seguimiento.",
};

export default function ComoFuncionaPage() {
  return <ComoFuncionaView />;
}

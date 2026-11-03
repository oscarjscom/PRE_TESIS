import type { Metadata } from "next";
import { ColaPrioridadView } from "@/components/views/ColaPrioridadView";

export const metadata: Metadata = {
  title: "Cola de Prioridad — FixMyCity Ate",
  description:
    "Expedientes de Ate ordenados por prioridad orientativa para apoyar al personal municipal.",
};

export default function ColaPrioridadPage() {
  return <ColaPrioridadView />;
}

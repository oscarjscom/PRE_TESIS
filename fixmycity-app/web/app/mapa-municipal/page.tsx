import type { Metadata } from "next";
import { MapaMunicipalView } from "@/components/views/MapaMunicipalView";

export const metadata: Metadata = {
  title: "Mapa municipal — FixMyCity Ate",
  description: "Mapa de los reportes del distrito para el personal de la Municipalidad de Ate.",
};

export default function MapaMunicipalPage() {
  return <MapaMunicipalView />;
}

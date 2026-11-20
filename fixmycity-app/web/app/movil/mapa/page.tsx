// Versión para el celular: mapa a pantalla completa (el middleware la sirve en /mapa).
import type { Metadata } from "next";
import { MapaView } from "@/components/movil/views/MapaView";

export const metadata: Metadata = {
  title: "Mapa de reportes — FixMyCity Ate",
  description: "Todos los reportes de Ate en el mapa: baches, veredas, alumbrado, basura y agua.",
};

export default function MapaMovilPage() {
  return <MapaView />;
}

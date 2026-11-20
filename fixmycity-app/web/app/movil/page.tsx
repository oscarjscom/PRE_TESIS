// Versión para el celular de app/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { LandingView } from "@/components/movil/views/LandingView";

export const metadata: Metadata = {
  title: "FixMyCity Ate — Reporta tu barrio",
  description:
    "Plataforma de reportes ciudadanos de la Municipalidad de Ate, Lima. Reporta baches, veredas dañadas, basura y alumbrado con foto y seguimiento.",
  openGraph: {
    title: "FixMyCity Ate — La calle es de todos",
    description:
      "Cada aviso vecinal se convierte en un expediente oficial con seguimiento. Ciudadano y Municipalidad conectados.",
    type: "website",
  },
};

export default function HomePage() {
  return <LandingView />;
}

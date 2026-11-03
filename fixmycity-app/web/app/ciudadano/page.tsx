import type { Metadata } from "next";
import { CiudadanoView } from "@/components/views/CiudadanoView";

export const metadata: Metadata = {
  title: "Vista Ciudadano — FixMyCity Ate",
  description:
    "Reporta baches, veredas dañadas, basura y alumbrado en Ate, Lima. Adjunta foto, marca tu ubicación y sigue el estado de tu expediente.",
  openGraph: {
    title: "Vista Ciudadano — FixMyCity Ate",
    description: "Describe el problema, sube la foto, marca el punto y sigue el estado de tu aviso.",
    type: "website",
  },
};

export default function CiudadanoPage() {
  return <CiudadanoView />;
}

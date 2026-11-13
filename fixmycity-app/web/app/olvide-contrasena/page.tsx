import type { Metadata } from "next";
import { OlvideContrasenaView } from "@/components/views/OlvideContrasenaView";

export const metadata: Metadata = {
  title: "Recuperar contraseña — FixMyCity Ate",
  description: "Pide un enlace por correo para elegir una contraseña nueva.",
};

export default function OlvideContrasenaPage() {
  return <OlvideContrasenaView />;
}

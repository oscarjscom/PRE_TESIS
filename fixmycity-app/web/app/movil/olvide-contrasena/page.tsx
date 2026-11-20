// Versión para el celular de app/olvide-contrasena/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { OlvideContrasenaView } from "@/components/movil/views/OlvideContrasenaView";

export const metadata: Metadata = {
  title: "Recuperar contraseña — FixMyCity Ate",
  description: "Pide un enlace por correo para elegir una contraseña nueva.",
};

export default function OlvideContrasenaPage() {
  return <OlvideContrasenaView />;
}

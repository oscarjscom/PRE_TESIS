// Versión para el celular de app/restablecer-contrasena/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { RestablecerContrasenaView } from "@/components/movil/views/RestablecerContrasenaView";

export const metadata: Metadata = {
  title: "Nueva contraseña — FixMyCity Ate",
  description: "Elige una contraseña nueva para tu cuenta de FixMyCity Ate.",
};

export default function RestablecerContrasenaPage() {
  return <RestablecerContrasenaView />;
}

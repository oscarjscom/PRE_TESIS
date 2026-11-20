// Versión para el celular de app/registro/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { RegistroView } from "@/components/movil/views/RegistroView";

export const metadata: Metadata = {
  title: "Crear cuenta — FixMyCity Ate",
  description: "Crea tu cuenta de vecino para enviar reportes en Ate.",
};

export default function RegistroPage() {
  return <RegistroView />;
}

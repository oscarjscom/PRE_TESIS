import type { Metadata } from "next";
import { RestablecerContrasenaView } from "@/components/views/RestablecerContrasenaView";

export const metadata: Metadata = {
  title: "Nueva contraseña — FixMyCity Ate",
  description: "Elige una contraseña nueva para tu cuenta de FixMyCity Ate.",
};

export default function RestablecerContrasenaPage() {
  return <RestablecerContrasenaView />;
}

// Versión para el celular de app/notificaciones/page.tsx (el middleware la sirve en la misma dirección).
import type { Metadata } from "next";
import { NotificacionesView } from "@/components/movil/views/NotificacionesView";

export const metadata: Metadata = {
  title: "Notificaciones — FixMyCity Ate",
  description: "Avisos de los cambios de estado de tus reportes en Ate, Lima.",
};

export default function NotificacionesPage() {
  return <NotificacionesView />;
}

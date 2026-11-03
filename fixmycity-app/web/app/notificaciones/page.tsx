import type { Metadata } from "next";
import { NotificacionesView } from "@/components/views/NotificacionesView";

export const metadata: Metadata = {
  title: "Notificaciones — FixMyCity Ate",
  description: "Avisos de los cambios de estado de tus reportes en Ate, Lima.",
};

export default function NotificacionesPage() {
  return <NotificacionesView />;
}

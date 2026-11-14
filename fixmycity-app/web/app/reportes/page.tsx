import { redirect } from "next/navigation";

// El mapa de reportes ahora es una sección del inicio.
export default function ReportesPage() {
  redirect("/#mapa");
}

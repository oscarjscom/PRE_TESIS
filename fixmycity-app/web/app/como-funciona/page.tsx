import { redirect } from "next/navigation";

// "Cómo funciona" ahora son secciones del inicio (recorrido y preguntas frecuentes).
export default function ComoFuncionaPage() {
  redirect("/#como-funciona");
}

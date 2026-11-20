import { redirect } from "next/navigation";

// En la web el mapa es una sección del inicio. /mapa existe para la app del celular
// (el middleware la cambia por la pantalla de mapa móvil); en computadora lleva al inicio.
export default function MapaPage() {
  redirect("/#mapa");
}

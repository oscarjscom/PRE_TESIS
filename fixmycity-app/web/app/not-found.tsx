import Link from "next/link";
import { Home, Map as MapIcon } from "lucide-react";
import { BOTON_ESTADO, BOTON_ESTADO_SECUNDARIO, PaginaEstado } from "@/components/PaginaEstado";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <PaginaEstado
        codigo="404"
        titulo="¡Ups! Esta calle no está en el mapa."
        texto="La página que buscas no existe o cambió de dirección. Nuestro inspector la buscó por todo Ate y no la encontró."
        className="min-h-[calc(100dvh-4rem)]"
        acciones={
          <>
            <Link href="/" className={BOTON_ESTADO}>
              <Home aria-hidden="true" className="size-4" /> Volver al inicio
            </Link>
            <Link href="/#mapa" className={BOTON_ESTADO_SECUNDARIO}>
              <MapIcon aria-hidden="true" className="size-4" /> Ver mapa de reportes
            </Link>
          </>
        }
      />
    </SiteShell>
  );
}

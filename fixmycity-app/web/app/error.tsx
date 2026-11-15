"use client";

// Página de error (algo se rompió al cargar). No usa la barra ni el pie del sitio a
// propósito: si el error viene de ellos, volver a mostrarlos lo repetiría.

import Link from "next/link";
import { useEffect } from "react";
import { Home, RotateCw } from "lucide-react";
import { BOTON_ESTADO, BOTON_ESTADO_SECUNDARIO, PaginaEstado } from "@/components/PaginaEstado";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <PaginaEstado
        personaje="mecanico"
        codigo="500"
        titulo="Algo se averió en el camino."
        texto="Tuvimos un problema al cargar esta página. Nuestro mecánico ya está revisándolo: intenta de nuevo en un momento."
        className="min-h-dvh"
        acciones={
          <>
            <button type="button" onClick={reset} className={BOTON_ESTADO}>
              <RotateCw aria-hidden="true" className="size-4" /> Intentar de nuevo
            </button>
            <Link href="/" className={BOTON_ESTADO_SECUNDARIO}>
              <Home aria-hidden="true" className="size-4" /> Volver al inicio
            </Link>
          </>
        }
      />
    </main>
  );
}

import Link from "next/link";
import { Map as MapIcon } from "lucide-react";
import { LogoIsotipo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4 text-fg">
      <div className="max-w-md animate-rise text-center">
        <LogoIsotipo className="mx-auto size-12" />
        <p className="mt-6 font-display text-7xl font-extrabold leading-none text-brand">404</p>
        <h1 className="mt-4 text-2xl font-extrabold">No encontramos esta página</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">
          La dirección no existe o cambió. Desde el inicio puedes llegar a todo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/">Volver al inicio</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/reportes">
              <MapIcon aria-hidden="true" /> Ver el mapa
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

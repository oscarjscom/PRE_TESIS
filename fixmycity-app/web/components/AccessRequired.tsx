import { Backdrop } from "@/components/ui/backdrop";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Pantalla para las vistas del personal cuando no hay una sesión municipal. */
export function AccessRequired({ what }: { what: string }) {
  return (
    <main className="relative isolate grid min-h-screen place-items-center bg-ink px-4 text-paper">
      <Backdrop word="ACCESO" accent={3} shapes={5} />
      <div className="max-w-md text-center">
        <ShieldAlert aria-hidden="true" className="mx-auto mb-4 text-signal" size={32} />
        <h1 className="font-display text-3xl">Acceso institucional requerido</h1>
        <p className="mt-2 text-sm text-paper/75">
          Inicia sesión en el panel municipal para ver {what}.
        </p>
        <Button asChild size="lg" className="mt-6 font-bold">
          <Link href="/municipalidad">Ir al panel municipal</Link>
        </Button>
      </div>
    </main>
  );
}

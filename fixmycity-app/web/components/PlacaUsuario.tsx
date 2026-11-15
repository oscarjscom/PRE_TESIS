import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Placa del usuario: la inicial en una pegatina amarilla, con un check verde si ya
 * verificó su DNI (el dato viene en la sesión; no se pide nada nuevo al backend). */
export function PlacaUsuario({
  inicial,
  verificado,
  grande = false,
  className,
}: {
  inicial: string;
  verificado: boolean;
  grande?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 -rotate-3 place-items-center rounded-xl border-2 border-[#1c1a17] bg-sun font-bloque text-[#1c1a17] shadow-[2px_2px_0_0_rgba(243,241,237,0.85)]",
        grande ? "size-11 text-lg" : "size-9 text-base",
        className,
      )}
    >
      {inicial}
      {verificado && (
        <span
          className="absolute -bottom-1.5 -right-1.5 grid size-4 rotate-3 place-items-center rounded-full bg-[#4ade80] text-[#0f2f25] ring-2 ring-[#141311]"
          title="Identidad verificada"
        >
          <Check aria-hidden="true" className="size-2.5" strokeWidth={4} />
        </span>
      )}
    </span>
  );
}

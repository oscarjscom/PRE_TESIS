// Palabra gigante y tenue detrás del contenido de las secciones oscuras (como una marca
// de agua), con el mismo estilo de plumón del logo. Es solo decorativa.

import { cn } from "@/lib/utils";

export function MarcaAgua({
  texto = "FixMyCity",
  className,
}: {
  texto?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 -z-10 flex select-none justify-center overflow-hidden",
        className,
      )}
    >
      <span className="-rotate-6 whitespace-nowrap font-marcador text-[20vw] uppercase leading-none text-sun/[0.06] [text-shadow:8px_8px_0_rgb(226_70_43_/_0.07)] lg:text-[15rem]">
        {texto}
      </span>
    </div>
  );
}

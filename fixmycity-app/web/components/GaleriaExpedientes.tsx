"use client";

// Galería de expedientes de la bandeja municipal: fotos del mismo tamaño que entran en cascada.
// Al tocar una, el expediente se abre en el panel lateral (components/PanelExpediente.tsx), el
// mismo que usan la cola de prioridad, el mapa y el buscador del menú.
// Las fotos de la galería son miniaturas (components/miniatura.ts); la foto completa solo se
// carga dentro del panel.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Copy, Route } from "lucide-react";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { useMiniatura } from "@/components/miniatura";
import { COLOR_URGENCIA, PanelExpediente } from "@/components/PanelExpediente";
import { CATEGORIAS } from "@/lib/categorias";
import { ENTIDADES, type Report } from "@/lib/reports";
import { cn } from "@/lib/utils";

function Tarjeta({ r, orden, onAbrir }: { r: Report; orden: number; onAbrir: (id: string) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const Icono = CATEGORIAS[r.category].icon;
  const mini = useMiniatura(r.id, r.photoUrl, visible);

  // La miniatura se genera solo cuando la tarjeta entra en pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onAbrir(r.id)}
      aria-label={`Abrir ${r.code}, ${r.address}`}
      style={{ "--i": Math.min(orden, 14) } as CSSProperties}
      className="muni-teja group relative block h-48 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#161513] text-left transition-[border-color,transform] duration-300 [contain:layout_paint] hover:-translate-y-0.5 hover:border-white/25 focus-ring"
    >
      {mini ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mini}
          alt=""
          decoding="async"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#2f2b26,#161513_70%)] text-white/25">
          <Icono aria-hidden="true" className="size-12" strokeWidth={1.6} />
        </span>
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
        <span className="grid size-7 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17]">
          <Icono aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
        </span>
        {r.urgency && (
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", COLOR_URGENCIA[r.urgency])}>
            {r.urgency}
          </span>
        )}
      </span>
      {r.status !== "Resuelto" && (r.posiblesDuplicados?.length ?? 0) > 0 && (
        <span
          title="Hay otro caso del mismo tipo muy cerca"
          className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#ffb020] px-2 py-0.5 text-[10px] font-bold text-[#1c1a17]"
        >
          <Copy aria-hidden="true" className="size-3" /> ¿Duplicado?
        </span>
      )}
      {r.entidadResponsable && r.entidadResponsable !== "municipalidad" && (
        <span
          title={`Derivado a ${ENTIDADES[r.entidadResponsable]}`}
          className={cn(
            "absolute right-2.5 inline-flex items-center gap-1 rounded-full bg-[#1c1a17]/90 px-2 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/25",
            r.status !== "Resuelto" && (r.posiblesDuplicados?.length ?? 0) > 0 ? "top-9" : "top-2.5",
          )}
        >
          <Route aria-hidden="true" className="size-3" /> {ENTIDADES[r.entidadResponsable]}
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 p-3">
        <span className="block font-mono text-[11px] font-semibold text-sun">{r.code}</span>
        <span className="mt-0.5 block truncate text-sm font-bold text-white">{r.address}</span>
        <span className="mt-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
            <span className="size-2 rounded-full" style={{ background: COLOR_ESTADO[r.status] }} />
            {r.status}
          </span>
          <span className="truncate text-[11px] text-white/55">{r.timeAgo}</span>
        </span>
      </span>
    </button>
  );
}

export function GaleriaExpedientes({
  reports,
  mostrar,
  abiertoId,
  onAbrir,
}: {
  /** Todos los expedientes filtrados: el panel los recorre con ← →. */
  reports: Report[];
  /** Los que se ven en la galería (la página actual). Si no se pasa, se ven todos. */
  mostrar?: Report[];
  abiertoId: string | null;
  /** Abre (o cierra con null) un expediente. */
  onAbrir: (id: string | null) => void;
}) {
  if (reports.length === 0) return null;
  return (
    <>
      <ul aria-label="Expedientes" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {(mostrar ?? reports).map((r, i) => (
          <li key={r.id} className="[content-visibility:auto] [contain-intrinsic-size:12rem]">
            <Tarjeta r={r} orden={i} onAbrir={onAbrir} />
          </li>
        ))}
      </ul>
      <PanelExpediente abiertoId={abiertoId} lista={reports} onAbrir={onAbrir} />
    </>
  );
}

"use client";

// App instalable (PWA): registra el service worker y ofrece el botón "Instalar la app".
// No toca la API ni la sesión: la app instalada es la misma web.

import { useEffect, useState } from "react";
import { Check, Download, Share, SquarePlus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Registra /sw.js solo en producción (en desarrollo guardaría código viejo). */
export function RegistrarPWA() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const registrar = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") registrar();
    else window.addEventListener("load", registrar, { once: true });
  }, []);
  return null;
}

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function useInstalarApp() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [instalada, setInstalada] = useState(false);
  const [esIphone, setEsIphone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalada(standalone);
    setEsIphone(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const alOfrecer = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
    };
    const alInstalar = () => {
      setInstalada(true);
      setEvento(null);
    };
    window.addEventListener("beforeinstallprompt", alOfrecer);
    window.addEventListener("appinstalled", alInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", alOfrecer);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    if (outcome === "accepted") setInstalada(true);
    setEvento(null);
  }

  return { puedeInstalar: evento !== null, instalada, esIphone, instalar };
}

/** Botón para instalar la app; en iPhone explica cómo agregarla a la pantalla de inicio. */
export function BotonInstalarApp({ className }: { className?: string }) {
  const { puedeInstalar, instalada, esIphone, instalar } = useInstalarApp();
  const [ayuda, setAyuda] = useState(false);

  if (instalada) {
    return (
      <p className={cn("inline-flex items-center gap-2 text-sm font-semibold text-[#4ade80]", className)}>
        <Check aria-hidden="true" className="size-4" /> Ya tienes la app instalada
      </p>
    );
  }

  const boton =
    "inline-flex h-12 items-center gap-2.5 rounded-xl border-2 border-[#1c1a17] bg-sun px-5 text-[15px] font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_rgba(243,241,237,0.85)] focus-ring";

  return (
    <div className={className}>
      <button
        type="button"
        className={boton}
        onClick={() => (puedeInstalar ? void instalar() : setAyuda((v) => !v))}
        aria-expanded={puedeInstalar ? undefined : ayuda}
      >
        <Download aria-hidden="true" className="size-5" /> Instalar la app
      </button>
      {ayuda && (
        <div className="mt-3 max-w-sm rounded-xl border border-white/10 bg-white/[0.05] p-4 text-sm text-on-navy-muted">
          {esIphone ? (
            <ol className="space-y-2">
              <li className="flex items-center gap-2">
                <Share aria-hidden="true" className="size-4 shrink-0 text-sun" />
                En Safari, toca el botón <strong className="text-white">Compartir</strong>.
              </li>
              <li className="flex items-center gap-2">
                <SquarePlus aria-hidden="true" className="size-4 shrink-0 text-sun" />
                Elige <strong className="text-white">Agregar a pantalla de inicio</strong>.
              </li>
            </ol>
          ) : (
            <p>
              Abre esta página en <strong className="text-white">Chrome</strong> desde tu celular y toca{" "}
              <strong className="text-white">Instalar app</strong> en el menú ⋮ (o en el aviso que aparece abajo).
            </p>
          )}
        </div>
      )}
    </div>
  );
}

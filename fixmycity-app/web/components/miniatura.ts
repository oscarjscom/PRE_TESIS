"use client";

// Miniaturas livianas de las fotos de los reportes para la galería de la bandeja.
// La API entrega cada foto completa (a veces de varios MB, en base64). Pintar 10 o 20 de esas
// fotos a la vez hace pesada la página, así que cada una se reduce UNA vez a ~360 px, solo
// cuando entra en pantalla y de una en una (para no trabar), y se guarda en memoria.
// La foto completa solo se usa cuando el personal abre el expediente.

import { useEffect, useState } from "react";

const ANCHO = 360;
const CALIDAD = 0.72;

const cache = new Map<string, string>();
let cola: Promise<void> = Promise.resolve();

function generar(id: string, url: string): Promise<string> {
  return new Promise((resolve) => {
    cola = cola.then(
      () =>
        new Promise<void>((listo) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            try {
              const escala = Math.min(1, ANCHO / img.width);
              const lienzo = document.createElement("canvas");
              lienzo.width = Math.max(1, Math.round(img.width * escala));
              lienzo.height = Math.max(1, Math.round(img.height * escala));
              lienzo.getContext("2d")?.drawImage(img, 0, 0, lienzo.width, lienzo.height);
              const mini = lienzo.toDataURL("image/jpeg", CALIDAD);
              cache.set(id, mini);
              resolve(mini);
            } catch {
              resolve(url);
            }
            listo();
          };
          img.onerror = () => {
            resolve(url);
            listo();
          };
          img.src = url;
        }),
    );
  });
}

/**
 * Devuelve la miniatura de la foto (o null si no hay). Con `activa` en false no hace nada
 * (se usa para generarla solo cuando la tarjeta es visible).
 */
export function useMiniatura(id: string, url: string | undefined, activa: boolean): string | null {
  const [src, setSrc] = useState<string | null>(() => cache.get(id) ?? null);

  useEffect(() => {
    if (!url || !activa) return;
    const guardada = cache.get(id);
    if (guardada) {
      setSrc(guardada);
      return;
    }
    // Una foto con dirección web normal ya es liviana: se usa tal cual.
    if (!url.startsWith("data:")) {
      setSrc(url);
      return;
    }
    let vivo = true;
    void generar(id, url).then((mini) => vivo && setSrc(mini));
    return () => {
      vivo = false;
    };
  }, [id, url, activa]);

  return url ? src : null;
}

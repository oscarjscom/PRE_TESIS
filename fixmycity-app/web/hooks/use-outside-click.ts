import { useEffect, type RefObject } from "react";

/** Llama a `callback` cuando se toca o hace clic fuera del elemento de `ref`. */
export function useOutsideClick(ref: RefObject<HTMLElement | null>, callback: () => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      // No hace nada si el clic fue dentro del elemento.
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      callback();
    };

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, callback]);
}

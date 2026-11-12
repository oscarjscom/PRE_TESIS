"use client";

// Zona para adjuntar la foto del reporte: arrastrar y soltar, o tocar para elegir un
// archivo (en el celular abre la cámara). Usa react-dropzone.

import { useDropzone } from "react-dropzone";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

export function FotoDropzone({
  onFile,
  className,
}: {
  onFile: (file: File) => void;
  className?: string;
}) {
  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    multiple: false,
    noClick: true,
    noKeyboard: true,
    accept: { "image/*": [] },
    onDrop: (accepted) => {
      if (accepted[0]) onFile(accepted[0]);
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "rounded-xl border-2 border-dashed transition-colors duration-200",
        isDragActive ? "border-brand bg-brand-soft" : "border-line-strong bg-surface-2/60",
        className,
      )}
    >
      <input {...getInputProps({ capture: "environment" })} />
      <button
        type="button"
        onClick={open}
        className="flex w-full flex-col items-center gap-2 rounded-xl px-4 py-9 text-center focus-ring"
      >
        <span
          className={cn(
            "grid size-12 place-items-center rounded-full bg-brand-soft text-brand transition-transform duration-200",
            isDragActive && "scale-110",
          )}
        >
          <Camera aria-hidden="true" className="size-6" />
        </span>
        <span className="text-[15px] font-semibold text-fg">
          {isDragActive ? "Suelta la imagen aquí" : "Toma o sube una foto del problema"}
        </span>
        <span className="text-[13px] text-fg-subtle">
          Toca para elegir, o arrastra la imagen. Se reduce sola antes de enviarse.
        </span>
      </button>
    </div>
  );
}

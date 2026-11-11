"use client";

// Zona para adjuntar la foto del reporte: arrastrar y soltar, o tocar para elegir un
// archivo. Usa react-dropzone (como el registro "file-upload" de Aceternity), pero con
// los colores y el patrón de puntos propios de FixMyCity en vez del estilo genérico.

import { useDropzone } from "react-dropzone";
import { motion } from "motion/react";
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
      onClick={open}
      className={cn(
        "group/foto relative flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-md border-2 border-dashed transition-colors",
        isDragActive
          ? "border-signal bg-signal/10"
          : "border-paper/25 bg-paper/[0.03] hover:border-signal hover:bg-paper/5",
        className,
      )}
    >
      {/* react-dropzone engancha el input real; el click del recuadro lo abre a mano
          (noClick) para que el patrón/ícono de atrás no interfiera con el arrastre. */}
      <input {...getInputProps({ capture: "environment" })} />
      <div
        aria-hidden="true"
        className="pattern-dots absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)]"
      />
      <motion.div
        animate={isDragActive ? { scale: 1.08, rotate: -2 } : { scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative z-10 flex flex-col items-center gap-2 px-4 text-center"
      >
        <Camera aria-hidden="true" className="size-7 text-signal" />
        <span className="font-display text-2xl text-paper">FOTO</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-paper/75">
          {isDragActive ? "Suelta la imagen aquí" : "Toma, arrastra o sube una imagen del problema"}
        </span>
      </motion.div>
    </div>
  );
}

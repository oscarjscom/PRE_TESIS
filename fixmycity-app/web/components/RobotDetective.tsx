// Personaje de "Expediente no encontrado": un robot detective confundido. Sombrero, un solo
// ojo grande mirando de lado con la ceja levantada, un globo con "?", una lupa en la mano y
// un propulsor en vez de piernas. Hecho en SVG: no pesa.

import { cn } from "@/lib/utils";

export function RobotDetective({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 400" role="img" aria-label="Robot detective confundido" className={cn("h-auto w-full", className)}>
      <defs>
        <linearGradient id="det-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f4a45" />
          <stop offset="1" stopColor="#201f1d" />
        </linearGradient>
        <radialGradient id="det-brillo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#38d3f5" stopOpacity="0.35" />
          <stop offset="1" stopColor="#38d3f5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="det-lente" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#38d3f5" stopOpacity="0.35" />
          <stop offset="1" stopColor="#38d3f5" stopOpacity="0.08" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="165" r="130" fill="url(#det-brillo)" />

      {/* Globo con signo de pregunta */}
      <g>
        <circle cx="252" cy="58" r="30" fill="#f3f1ed" />
        <path d="M232 80l-10 16 22-8z" fill="#f3f1ed" />
        <text x="252" y="70" textAnchor="middle" fontSize="38" fontWeight="800" fill="#1c1a17" fontFamily="Arial, sans-serif">?</text>
      </g>

      {/* Sombrero de detective */}
      <path d="M88 96h144l-14 12H102z" fill="#1c1a17" />
      <path d="M108 96c4-30 22-44 52-44s48 14 52 44z" fill="#2f2b28" />
      <rect x="108" y="84" width="104" height="10" fill="#38d3f5" />

      {/* Cabeza */}
      <rect x="92" y="104" width="136" height="110" rx="30" fill="url(#det-metal)" />

      {/* Un solo ojo grande mirando de lado, con la ceja levantada */}
      <circle cx="160" cy="158" r="36" fill="#0f0e0d" stroke="#38d3f5" strokeWidth="6" />
      <circle cx="174" cy="150" r="14" fill="#f3f1ed" />
      <circle cx="178" cy="147" r="5" fill="#1c1a17" />
      <path d="M126 112q20 -14 44 -4" fill="none" stroke="#f3f1ed" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="160" cy="200" rx="7" ry="5" fill="#f3f1ed" />

      {/* Cuello */}
      <rect x="144" y="212" width="32" height="14" rx="5" fill="#2a2826" />

      {/* Cuerpo tipo cápsula con una carpeta de expediente */}
      <rect x="110" y="222" width="100" height="96" rx="40" fill="url(#det-metal)" />
      <rect x="138" y="244" width="44" height="54" rx="6" fill="#f0c9a0" />
      <rect x="138" y="244" width="44" height="12" rx="4" fill="#e2b48a" />
      <path d="M146 268h28M146 278h20M146 288h24" stroke="#8a6a4a" strokeWidth="3" strokeLinecap="round" />

      {/* Brazo levantado con la lupa */}
      <path d="M208 246c24-6 36-24 38-48" fill="none" stroke="#3a3733" strokeWidth="14" strokeLinecap="round" />
      <path d="M246 196l14-24" stroke="#8a847c" strokeWidth="10" strokeLinecap="round" />
      <circle cx="270" cy="152" r="26" fill="url(#det-lente)" stroke="#8a847c" strokeWidth="8" />
      <path d="M258 140a14 14 0 0112-6" fill="none" stroke="#f3f1ed" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

      {/* Brazo rascándose la "barbilla" */}
      <path d="M112 248c-20 2-30 -10 -28 -30" fill="none" stroke="#3a3733" strokeWidth="14" strokeLinecap="round" />
      <circle cx="86" cy="214" r="11" fill="#56504a" />

      {/* Propulsor en vez de piernas */}
      <path d="M134 316h52l-8 26h-36z" fill="#2a2826" />
      <path d="M144 342h32l-16 34z" fill="#38d3f5" opacity="0.85" />
      <path d="M152 342h16l-8 18z" fill="#f3f1ed" opacity="0.9" />
    </svg>
  );
}

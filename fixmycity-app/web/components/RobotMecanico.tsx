// Personaje de la página de error: un robot "mecánico" preocupado. Cabeza redonda con una
// curita, antena de resorte con el foco quebrado y humito, un medidor en la panza marcando
// la zona roja, una llave en la mano y orugas en vez de piernas. Hecho en SVG: no pesa.

import { cn } from "@/lib/utils";

export function RobotMecanico({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 400" role="img" aria-label="Robot mecánico preocupado" className={cn("h-auto w-full", className)}>
      <defs>
        <linearGradient id="mec-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#56504a" />
          <stop offset="1" stopColor="#24221f" />
        </linearGradient>
        <radialGradient id="mec-brillo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff6b5b" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ff6b5b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="160" r="128" fill="url(#mec-brillo)" />

      {/* Humo que sale del foco */}
      <g fill="#8a847c" opacity="0.55">
        <circle cx="176" cy="22" r="9" />
        <circle cx="190" cy="10" r="6" />
        <circle cx="164" cy="12" r="5" />
      </g>

      {/* Antena de resorte con el foco quebrado */}
      <path d="M160 82l-10-8 20-8-20-8 20-8-10-6" fill="none" stroke="#5a554f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="160" cy="36" r="12" fill="#3a3733" stroke="#ff6b5b" strokeWidth="4" />
      <path d="M154 30l6 6-4 4 8 6" fill="none" stroke="#ff6b5b" strokeWidth="2.5" strokeLinecap="round" />

      {/* Cabeza redonda */}
      <rect x="88" y="78" width="144" height="128" rx="64" fill="url(#mec-metal)" />
      <rect x="106" y="100" width="108" height="80" rx="40" fill="#0f0e0d" stroke="#ff6b5b" strokeWidth="5" />

      {/* Cara preocupada: cejas caídas, ojos chicos y boca ondulada */}
      <g stroke="#f3f1ed" strokeLinecap="round" fill="none">
        <path d="M128 130l18 -8M192 130l-18 -8" strokeWidth="5" />
        <path d="M140 164q8 -8 16 0t16 0" strokeWidth="4.5" />
      </g>
      <circle cx="140" cy="142" r="7" fill="#f3f1ed" />
      <circle cx="180" cy="142" r="7" fill="#f3f1ed" />

      {/* Gota de sudor */}
      <path d="M222 112c-6 9-8 13-8 17a8 8 0 0016 0c0-4-2-8-8-17z" fill="#38d3f5" />

      {/* Curita en la cabeza */}
      <g transform="rotate(-28 116 92)">
        <rect x="96" y="84" width="42" height="16" rx="8" fill="#f0c9a0" />
        <rect x="111" y="84" width="12" height="16" fill="#e2b48a" />
      </g>

      {/* Cuello */}
      <rect x="142" y="204" width="36" height="14" rx="5" fill="#2a2826" />

      {/* Cuerpo con el medidor en la zona roja */}
      <rect x="96" y="214" width="128" height="104" rx="44" fill="url(#mec-metal)" />
      <path d="M128 280a32 32 0 0164 0" fill="none" stroke="#3a3733" strokeWidth="10" />
      <path d="M174 252a32 32 0 0118 28" fill="none" stroke="#ff6b5b" strokeWidth="10" />
      <path d="M160 280l22-20" stroke="#f3f1ed" strokeWidth="4" strokeLinecap="round" />
      <circle cx="160" cy="280" r="5" fill="#f3f1ed" />

      {/* Brazo con la llave */}
      <path d="M100 250c-24 4-40 18-46 38" fill="none" stroke="#3a3733" strokeWidth="15" strokeLinecap="round" />
      <g transform="rotate(-35 48 300)">
        <rect x="42" y="292" width="12" height="44" rx="4" fill="#8a847c" />
        <path d="M30 282a18 18 0 0036 0l-7 0-4 8h-14l-4-8z" fill="#8a847c" />
      </g>

      {/* Brazo caído */}
      <path d="M222 252c18 10 26 26 26 44" fill="none" stroke="#3a3733" strokeWidth="15" strokeLinecap="round" />
      <circle cx="248" cy="300" r="11" fill="#56504a" />

      {/* Orugas */}
      <rect x="92" y="326" width="136" height="44" rx="22" fill="#1c1a17" stroke="#3a3733" strokeWidth="4" />
      <g fill="#56504a">
        <circle cx="120" cy="348" r="12" />
        <circle cx="160" cy="348" r="12" />
        <circle cx="200" cy="348" r="12" />
      </g>
      <g fill="#1c1a17">
        <circle cx="120" cy="348" r="4" />
        <circle cx="160" cy="348" r="4" />
        <circle cx="200" cy="348" r="4" />
      </g>
    </svg>
  );
}

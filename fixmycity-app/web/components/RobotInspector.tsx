// Personaje de las páginas de estado (404 y error): un robotito "inspector de calles" con
// chaleco de cinta de obra, un pin del mapa en la antena y un cono en la mano. Está hecho
// en SVG (no es una imagen), así que pesa casi nada y se ve nítido en cualquier pantalla.
// `averiado` le pone ojos en X y chispas, para la página de error.

import { cn } from "@/lib/utils";

export function RobotInspector({ averiado = false, className }: { averiado?: boolean; className?: string }) {
  const ojos = averiado ? "#ff6b5b" : "#f3f1ed";
  return (
    <svg viewBox="0 0 320 400" role="img" aria-label={averiado ? "Robot inspector averiado" : "Robot inspector de calles perdido"} className={cn("h-auto w-full", className)}>
      <defs>
        <linearGradient id="robot-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4641" />
          <stop offset="1" stopColor="#1f1e1c" />
        </linearGradient>
        <linearGradient id="robot-metal-claro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a554f" />
          <stop offset="1" stopColor="#2a2826" />
        </linearGradient>
        <radialGradient id="robot-brillo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={averiado ? "#ff6b5b" : "#ffc21a"} stopOpacity="0.45" />
          <stop offset="1" stopColor={averiado ? "#ff6b5b" : "#ffc21a"} stopOpacity="0" />
        </radialGradient>
        <pattern id="robot-cinta" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="#ffc21a" />
          <rect width="11" height="22" fill="#1c1a17" />
        </pattern>
        <pattern id="robot-pantalla" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Halo de luz detrás de la cabeza */}
      <circle cx="160" cy="150" r="130" fill="url(#robot-brillo)" />

      {/* Antena con el pin del mapa */}
      <line x1="160" y1="72" x2="160" y2="38" stroke="#5a554f" strokeWidth="6" strokeLinecap="round" />
      <path d="M160 6c-11 0-20 9-20 20 0 15 20 32 20 32s20-17 20-32c0-11-9-20-20-20z" fill={averiado ? "#ff6b5b" : "#ffc21a"} />
      <circle cx="160" cy="26" r="7" fill="#1c1a17" />

      {/* Orejas */}
      <rect x="62" y="118" width="22" height="46" rx="9" fill="url(#robot-metal-claro)" />
      <rect x="236" y="118" width="22" height="46" rx="9" fill="url(#robot-metal-claro)" />

      {/* Cabeza con la pantalla */}
      <rect x="78" y="70" width="164" height="144" rx="36" fill="url(#robot-metal)" />
      <rect x="96" y="88" width="128" height="108" rx="24" fill="#0f0e0d" stroke={averiado ? "#ff6b5b" : "#ffc21a"} strokeWidth="6" />
      <rect x="99" y="91" width="122" height="102" rx="21" fill="url(#robot-pantalla)" />

      {averiado ? (
        <g stroke={ojos} strokeWidth="7" strokeLinecap="round">
          <path d="M126 128l18 18M144 128l-18 18" />
          <path d="M176 128l18 18M194 128l-18 18" />
          <path d="M138 172q22 -10 44 0" fill="none" strokeWidth="5" />
        </g>
      ) : (
        <g fill={ojos}>
          <rect x="124" y="122" width="20" height="30" rx="10" />
          <rect x="176" y="122" width="20" height="30" rx="10" />
          <path d="M140 170q20 12 40 0" fill="none" stroke={ojos} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {/* Chispas (solo averiado) */}
      {averiado && (
        <g stroke="#ffc21a" strokeWidth="4" strokeLinecap="round">
          <path d="M252 78l14-14M262 96l20-4M246 60l4-18" />
        </g>
      )}

      {/* Cuello */}
      <rect x="140" y="212" width="40" height="18" rx="6" fill="#2a2826" />

      {/* Cuerpo con el chaleco de cinta de obra */}
      <rect x="102" y="226" width="116" height="100" rx="26" fill="url(#robot-metal)" />
      <rect x="102" y="262" width="116" height="26" fill="url(#robot-cinta)" />
      <rect x="102" y="226" width="116" height="100" rx="26" fill="none" stroke="#000000" strokeOpacity="0.25" strokeWidth="2" />
      <circle cx="140" cy="246" r="5" fill="#4ade80" />
      <circle cx="160" cy="246" r="5" fill="#ffc21a" />
      <circle cx="180" cy="246" r="5" fill="#ff6b5b" />

      {/* Brazo izquierdo saludando */}
      <path d="M104 250c-22-6-38-24-44-50" fill="none" stroke="#3a3733" strokeWidth="16" strokeLinecap="round" />
      <circle cx="58" cy="194" r="13" fill="url(#robot-metal-claro)" />

      {/* Brazo derecho con un cono de tránsito */}
      <path d="M216 252c20 6 34 20 40 38" fill="none" stroke="#3a3733" strokeWidth="16" strokeLinecap="round" />
      <path d="M262 262l-20 54h40z" fill="#ff7a2f" />
      <path d="M255 281h14M249 297h26" stroke="#f3f1ed" strokeWidth="5" strokeLinecap="round" />
      <rect x="236" y="314" width="52" height="8" rx="3" fill="#c2410c" />

      {/* Piernas */}
      <rect x="124" y="320" width="24" height="44" rx="10" fill="#2a2826" />
      <rect x="172" y="320" width="24" height="44" rx="10" fill="#2a2826" />
      <rect x="114" y="358" width="42" height="18" rx="9" fill="url(#robot-metal-claro)" />
      <rect x="164" y="358" width="42" height="18" rx="9" fill="url(#robot-metal-claro)" />
    </svg>
  );
}

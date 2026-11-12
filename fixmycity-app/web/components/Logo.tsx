import { useId } from "react";

/** Pin con check, en coordenadas de 24 x 24. */
function Pin() {
  return (
    <>
      <ellipse cx="12" cy="21.4" rx="4.2" ry="1.1" fill="#ffffff" opacity="0.45" />
      <path
        d="M12 1.6c-4.1 0-7.4 3.2-7.4 7.2 0 5.3 6.2 11.6 6.9 12.3a.7.7 0 0 0 1 0c.7-.7 6.9-7 6.9-12.3 0-4-3.3-7.2-7.4-7.2z"
        fill="#ffc21a"
        stroke="#070b16"
        strokeWidth="1.3"
      />
      <path
        d="M8.6 8.9l2.4 2.4 4.4-4.6"
        fill="none"
        stroke="#070b16"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

/**
 * Logo completo, pensado para fondo oscuro. El isotipo es un pin de ubicación (el lugar
 * que el vecino reporta) con un check adentro (el problema resuelto); al lado van el
 * nombre y "Municipalidad de Ate".
 * textLength fija el ancho de cada texto, así el logo se ve igual aunque cambie la fuente.
 */
export function LogoCompleto({ className }: { className?: string }) {
  const rayas = useId();
  return (
    <svg viewBox="0 0 182 48" aria-hidden="true" className={className}>
      <defs>
        <pattern id={rayas} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="3" height="6" fill="#ffc21a" />
          <rect x="3" width="3" height="6" fill="#070b16" />
        </pattern>
      </defs>
      <rect x="1.5" y="4.5" width="39" height="39" rx="9" fill="#1d4ed8" stroke="#ffc21a" strokeWidth="2.5" />
      <g transform="translate(5.5 8) scale(1.3)">
        <Pin />
      </g>
      <text
        x="50"
        y="22"
        textLength="128"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="var(--font-jakarta), 'Arial Black', sans-serif"
        fontWeight="800"
        fontSize="23"
      >
        <tspan fill="#ffffff">FixMy</tspan>
        <tspan fill="#ffc21a">City</tspan>
      </text>
      <rect x="50" y="26" width="128" height="3" rx="1" fill={`url(#${rayas})`} />
      <text
        x="50"
        y="44.5"
        textLength="128"
        lengthAdjust="spacing"
        fontFamily="var(--font-inter), ui-sans-serif, sans-serif"
        fontWeight="600"
        fontSize="9.2"
        fill="#eef2fc"
        fillOpacity="0.8"
      >
        MUNICIPALIDAD DE ATE
      </text>
    </svg>
  );
}

/** Solo el isotipo, para espacios pequeños. */
export function LogoIsotipo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 42 42" aria-hidden="true" className={className}>
      <rect x="1.5" y="1.5" width="39" height="39" rx="9" fill="#1d4ed8" stroke="#ffc21a" strokeWidth="2.5" />
      <g transform="translate(5.5 5) scale(1.3)">
        <Pin />
      </g>
    </svg>
  );
}

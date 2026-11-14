import { useId } from "react";

/**
 * Isotipo en coordenadas de 48 x 48: una señal de obra (rombo con borde de cinta amarilla
 * y carbón) con una pista que sube y termina en un check naranja: el problema de la calle
 * que se reporta y se resuelve.
 */
function Senal() {
  const id = useId().replace(/:/g, "");
  const cinta = `cinta-${id}`;
  const dentro = `dentro-${id}`;
  return (
    <>
      <defs>
        <pattern id={cinta} width="5.2" height="5.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2.6" height="5.2" fill="#ffc21a" />
          <rect x="2.6" width="2.6" height="5.2" fill="#1f1e1c" />
        </pattern>
        <clipPath id={dentro}>
          <rect x="12.4" y="12.4" width="23.2" height="23.2" rx="3.4" transform="rotate(45 24 24)" />
        </clipPath>
      </defs>
      <rect
        x="7.6"
        y="7.6"
        width="32.8"
        height="32.8"
        rx="6.4"
        transform="rotate(45 24 24)"
        fill={`url(#${cinta})`}
        stroke="#ffc21a"
        strokeWidth="1.6"
      />
      <rect
        x="12.4"
        y="12.4"
        width="23.2"
        height="23.2"
        rx="3.4"
        transform="rotate(45 24 24)"
        fill="#f3f1ed"
        stroke="#1f1e1c"
        strokeWidth="1.2"
      />
      <g clipPath={`url(#${dentro})`}>
        <path d="M18.2 41 L29.8 41 L25.7 27.6 L22.3 27.6 Z" fill="#1f1e1c" />
        <path d="M24 40 L24 29" stroke="#ffc21a" strokeWidth="1.1" strokeDasharray="2 1.6" />
        <path
          d="M16 21.6 L23.6 28.2 L32.6 16.6"
          fill="none"
          stroke="#a34a1c"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  );
}

/**
 * Logo completo, pensado para fondo oscuro: el isotipo (señal de obra con la pista que
 * termina en un check) y al lado el nombre y "Municipalidad de Ate".
 * textLength fija el ancho de cada texto, así el logo se ve igual aunque cambie la fuente.
 */
export function LogoCompleto({ className }: { className?: string }) {
  const rayas = useId();
  return (
    <svg viewBox="0 0 182 48" aria-hidden="true" className={className}>
      <defs>
        <pattern id={rayas} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="3" height="6" fill="#ffc21a" />
          <rect x="3" width="3" height="6" fill="#1f1e1c" />
        </pattern>
      </defs>
      <g transform="translate(0 1) scale(0.96)">
        <Senal />
      </g>
      <text
        x="50"
        y="22"
        textLength="128"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="'Plus Jakarta Sans', 'Arial Black', sans-serif"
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
        fontFamily="Inter, ui-sans-serif, sans-serif"
        fontWeight="600"
        fontSize="9.2"
        fill="#f3f1ed"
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
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <Senal />
    </svg>
  );
}

/**
 * Logo solo texto, con letra de plumón (Permanent Marker): "FIXMYCITY" en amarillo con
 * sombra roja, como una firma pintada. Se usa en la barra y en el pie de página.
 */
export function LogoTexto({ className }: { className?: string }) {
  return (
    <span
      className={[
        "inline-block -rotate-2 select-none font-marcador uppercase leading-none tracking-wide text-sun [text-shadow:2px_2px_0_#e2462b,3px_3px_0_rgb(0_0_0_/_0.45)]",
        className ?? "text-2xl",
      ].join(" ")}
    >
      FixMyCity
    </span>
  );
}

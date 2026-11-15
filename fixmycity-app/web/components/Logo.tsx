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

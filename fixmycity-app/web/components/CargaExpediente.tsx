// Animación de carga mientras se busca un expediente: un radar que gira sobre un mini mapa,
// con un pin amarillo que rebota y puntos de reportes que parpadean. Solo usa animaciones de
// CSS de transform y opacidad (las más livianas para el navegador), así no pone pesada la
// página. Con "reducir movimiento" activado, todo se queda quieto.

const PUNTOS = [
  { pos: "left-[22%] top-[30%]", ret: "0s" },
  { pos: "left-[68%] top-[24%]", ret: "-0.6s" },
  { pos: "left-[74%] top-[66%]", ret: "-1.2s" },
  { pos: "left-[30%] top-[70%]", ret: "-1.8s" },
];

export function CargaExpediente({ texto = "Buscando el expediente" }: { texto?: string }) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="relative isolate grid min-h-[calc(100dvh-4rem)] place-items-center overflow-hidden bg-[#0f0e0d] px-4 text-white"
    >
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10 opacity-70" />
      <div className="flex flex-col items-center text-center">
        <div aria-hidden="true" className="relative size-56 sm:size-64">
          {/* Mapa: anillos y cruces del radar */}
          <div className="absolute inset-0 rounded-full border border-white/10 bg-[radial-gradient(closest-side,#1c1a18,#121110)]" />
          <div className="absolute inset-[18%] rounded-full border border-white/10" />
          <div className="absolute inset-[36%] rounded-full border border-white/10" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />

          {/* Barrido del radar (solo gira) */}
          <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgb(255_194_26_/_0.38),rgb(255_194_26_/_0)_28%,transparent)] motion-safe:animate-[spin_2.6s_linear_infinite]" />

          {/* Reportes que va encontrando (parpadean) */}
          {PUNTOS.map((p) => (
            <span
              key={p.pos}
              className={`absolute size-2.5 rounded-full bg-[#f3f1ed] shadow-[0_0_0_4px_rgb(243_241_237_/_0.12)] motion-safe:animate-pulse ${p.pos}`}
              style={{ animationDelay: p.ret }}
            />
          ))}

          {/* Pin al centro, rebotando */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[85%]">
            <svg viewBox="0 0 40 52" className="h-14 w-11 motion-safe:animate-bounce">
              <path d="M20 2C10 2 2 10 2 20c0 14 18 30 18 30s18-16 18-30C38 10 30 2 20 2z" fill="#ffc21a" />
              <circle cx="20" cy="20" r="7" fill="#1c1a17" />
            </svg>
          </div>
          <span className="absolute left-1/2 top-1/2 h-1.5 w-8 -translate-x-1/2 translate-y-1 rounded-full bg-black/50" />
        </div>

        <p className="mt-8 text-xl font-extrabold sm:text-2xl">
          {texto}
          <span aria-hidden="true" className="inline-flex w-6 justify-start">
            <span className="motion-safe:animate-pulse">.</span>
            <span className="motion-safe:animate-pulse [animation-delay:0.2s]">.</span>
            <span className="motion-safe:animate-pulse [animation-delay:0.4s]">.</span>
          </span>
        </p>
        <p className="mt-2 text-sm text-white/55">El inspector está revisando el mapa de Ate.</p>
      </div>
    </section>
  );
}

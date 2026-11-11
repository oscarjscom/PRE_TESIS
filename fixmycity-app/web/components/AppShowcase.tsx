// Vista previa de la aplicación móvil dentro de la portada: tres celulares con las
// pantallas principales (mapa, foto y seguimiento). Son ilustraciones dibujadas con
// HTML; no son capturas de una app publicada. Por eso los botones de las tiendas están
// marcados como "Próximamente".

import { Apple, Bell, Camera, Check, ChevronLeft, Locate, Play, Search } from "lucide-react";
import { AppBackdrop } from "@/components/AppBackdrop";
import { Backdrop } from "@/components/ui/backdrop";
import { FOTOS, fotoSrc, fotoSrcSet } from "@/lib/fotos-portada";
import { cn } from "@/lib/utils";

const BENEFICIOS = [
  { titulo: "Foto y ubicación", texto: "Marca el punto en el mapa y adjunta una foto del problema." },
  { titulo: "Seguimiento real", texto: "Mira cada cambio de estado de tu expediente, paso a paso." },
  { titulo: "Avisos en el celular", texto: "Recibe una notificación cuando tu reporte avance o se resuelva." },
];

function Phone({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "relative h-[26rem] w-[12.5rem] shrink-0 rounded-[2.1rem] border-[5px] border-[#070b16] bg-[#070b16] shadow-[6px_6px_0_var(--color-tech-1),12px_12px_0_var(--color-tech-3)]",
        className,
      )}
    >
      <div className="absolute left-1/2 top-1.5 z-20 h-4 w-16 -translate-x-1/2 rounded-full bg-[#070b16]" />
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.6rem] bg-white text-[#0a1224]">
        <div className="flex items-center justify-between bg-[#1d4ed8] px-4 pb-0 pt-2 text-[9px] font-bold text-white">
          <span>9:41</span>
          <span className="tracking-widest">●●● 5G</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function AppBar({ left, title, right }: { left?: React.ReactNode; title: string; right?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center bg-[#1d4ed8] px-2 pb-2 pt-1.5 text-white">
      <span className="justify-self-start rounded bg-white/20 px-1.5 py-0.5 text-[8px] font-bold">{left}</span>
      <span className="px-1 text-[10px] font-extrabold">{title}</span>
      <span className="justify-self-end rounded bg-[#ffc21a] px-1.5 py-0.5 text-[8px] font-extrabold text-[#070b16]">
        {right}
      </span>
    </div>
  );
}

function MapaScreen() {
  return (
    <>
      <AppBar left="Borradores 1" title="FixMyCity" right="Cuenta" />
      <div className="relative flex-1 bg-[#dfe8f5]">
        <div className="absolute inset-x-2 top-2 z-10 flex items-center gap-1.5 rounded-md border border-[#c3cee0] bg-white px-2 py-1.5 text-[9px] text-[#46536f] shadow">
          <Search aria-hidden="true" className="size-3" /> Busca o mueve el mapa
        </div>
        <svg viewBox="0 0 200 300" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="300" fill="#e3ebf6" />
          <rect x="10" y="60" width="60" height="50" rx="4" fill="#cfe3d6" />
          <rect x="120" y="150" width="70" height="60" rx="4" fill="#cfe3d6" />
          <path d="M-10 230 C 50 200, 90 250, 210 215" stroke="#a9c8ee" strokeWidth="14" fill="none" />
          <g stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round">
            <path d="M-5 120 L 205 90" />
            <path d="M70 -5 L 95 305" />
            <path d="M-5 190 L 205 175" />
            <path d="M150 -5 L 130 305" />
          </g>
          <g stroke="#c3cee0" strokeWidth="1" fill="none">
            <path d="M-5 120 L 205 90" />
            <path d="M70 -5 L 95 305" />
          </g>
          {[
            [88, 122, "#ffc21a"],
            [140, 175, "#ff7a2f"],
            [48, 188, "#2f6bff"],
          ].map(([x, y, fill]) => (
            <g key={String(x)} transform={`translate(${x} ${y})`}>
              <path d="M0 0 C -12 -16, -12 -30, 0 -30 C 12 -30, 12 -16, 0 0 Z" fill={String(fill)} stroke="#070b16" strokeWidth="2.5" />
              <circle cx="0" cy="-20" r="4" fill="#070b16" />
            </g>
          ))}
        </svg>
        <div className="absolute inset-x-2 bottom-2 rounded-lg border-2 border-[#070b16] bg-white p-2 shadow-[2px_2px_0_#2f6bff]">
          <p className="text-[8px] font-bold uppercase tracking-wider text-[#1e3a8a]">Cerca de ti</p>
          <p className="text-[10px] font-extrabold">2 reportes en Ate Centro</p>
        </div>
      </div>
    </>
  );
}

function FotoScreen() {
  return (
    <>
      <AppBar
        left={
          <span className="inline-flex items-center gap-0.5">
            <ChevronLeft aria-hidden="true" className="size-2.5" /> Atrás
          </span>
        }
        title="Agregar foto"
        right="Omitir"
      />
      <div className="flex flex-1 flex-col gap-2 bg-[#f4f7fc] p-3">
        <p className="text-[12px] font-black leading-tight">
          Agrega una foto <span className="font-medium text-[#46536f]">(opcional)</span>
        </p>
        <div className="grid flex-1 place-items-center rounded-lg border-2 border-dashed border-[#2f6bff] bg-white">
          <div className="grid justify-items-center gap-1 text-[#1d4ed8]">
            <Camera aria-hidden="true" className="size-10" strokeWidth={1.6} />
            <span className="text-[9px] font-bold">Toca para tomar una foto</span>
          </div>
        </div>
        <p className="text-[8px] leading-snug text-[#46536f]">
          La sugerencia de categoría y urgencia se basa en tu descripción.
        </p>
        <span className="rounded-md border-2 border-[#070b16] bg-[#ffc21a] py-1.5 text-center text-[9px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0_#070b16]">
          Tomar foto
        </span>
      </div>
    </>
  );
}

function SeguimientoScreen() {
  const foto = FOTOS.bache;
  const pasos = [
    { nombre: "Recibido", hecho: true },
    { nombre: "En proceso", hecho: false },
    { nombre: "Resuelto", hecho: false },
  ];
  return (
    <>
      <AppBar
        left={
          <span className="inline-flex items-center gap-0.5">
            <ChevronLeft aria-hidden="true" className="size-2.5" /> Atrás
          </span>
        }
        title="Expediente"
        right={<Bell aria-hidden="true" className="size-2.5" />}
      />
      <div className="flex flex-1 flex-col gap-2 bg-[#f4f7fc] p-3">
        <div className="relative h-24 shrink-0 overflow-hidden rounded-lg border-2 border-[#070b16]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fotoSrc(foto)}
            srcSet={fotoSrcSet(foto)}
            sizes="12rem"
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
          <span className="absolute left-1.5 top-1.5 rounded bg-[#1d4ed8] px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-white">
            Recibido
          </span>
        </div>
        <div>
          <p className="font-mono text-[8px] uppercase tracking-wider text-[#46536f]">EXP-ECD42A · Bache</p>
          <p className="text-[11px] font-black leading-tight">Av. Nicolás Ayllón 5200</p>
        </div>
        <ol className="grid gap-1.5">
          {pasos.map((paso) => (
            <li key={paso.nombre} className="flex items-center gap-2 text-[9px] font-bold">
              <span
                className={cn(
                  "grid size-4 place-items-center rounded-full border-2 border-[#070b16]",
                  paso.hecho ? "bg-[#ffc21a]" : "bg-white",
                )}
              >
                {paso.hecho && <Check aria-hidden="true" className="size-2.5" strokeWidth={4} />}
              </span>
              <span className={paso.hecho ? "" : "text-[#46536f]"}>{paso.nombre}</span>
            </li>
          ))}
        </ol>
        <span className="mt-auto flex items-center justify-center gap-1 rounded-md border-2 border-[#070b16] bg-white py-1.5 text-[9px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0_#2f6bff]">
          <Locate aria-hidden="true" className="size-3" /> Ver en el mapa
        </span>
      </div>
    </>
  );
}

function StoreBadge({ icon: Icon, tienda, pequeno }: { icon: typeof Apple; tienda: string; pequeno: string }) {
  return (
    <div
      aria-disabled="true"
      className="relative flex min-w-44 items-center gap-3 rounded-lg border-[3px] border-[#edf1f8]/70 bg-[#0f1e3d] px-4 py-2.5 text-[#edf1f8]"
    >
      <Icon aria-hidden="true" className="size-7" />
      <span className="grid leading-tight">
        <span className="text-[10px] uppercase tracking-wider text-[#edf1f8]/80">{pequeno}</span>
        <span className="text-base font-extrabold">{tienda}</span>
      </span>
      <span className="absolute -right-2 -top-2.5 rotate-3 rounded bg-[#ffc21a] px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-wider text-[#070b16]">
        Próximamente
      </span>
    </div>
  );
}

export function AppShowcase() {
  return (
    // La foto y las marcas de obra van en este envoltorio de ancho completo (no dentro
    // del section, que tiene un ancho máximo de 90rem y se ve centrado): así cubren de
    // borde a borde aunque el contenido quede centrado adentro.
    <div className="relative isolate border-t-4 border-dashed border-tech-2/50">
      <AppBackdrop />
      <Backdrop word="APP" accent={3} shapes={5} />
      <section
        id="app"
        aria-labelledby="app-titulo"
        className="relative mx-auto grid w-[min(100%,90rem)] items-center gap-12 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[0.9fr_1.1fr]"
      >
      <div className="max-w-xl">
        <p className="landing-eyebrow">App móvil · vista previa</p>
        <h2
          id="app-titulo"
          className="mt-4 font-display text-5xl font-black leading-[0.95] tracking-tight text-balance text-white [text-shadow:4px_4px_0_var(--color-tech-1)] md:text-8xl"
        >
          Lleva el reporte <span className="text-gradient-tech">en tu bolsillo.</span>
        </h2>
        <p className="mt-5 text-base text-[#edf1f8]/85 md:text-lg">
          Reporta desde la calle, en el momento en que ves el problema. La app guardará tu ubicación y tu
          foto, y te avisará cuando el expediente cambie de estado.
        </p>

        <ul className="mt-6 grid gap-3">
          {BENEFICIOS.map((b, i) => (
            <li key={b.titulo} className="flex gap-3">
              <span
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded border-2 border-[#070b16] font-mono text-[10px] font-extrabold text-[#070b16]",
                  ["bg-tech-1", "bg-tech-2", "bg-tech-3"][i],
                )}
              >
                {i + 1}
              </span>
              <p className="text-sm text-[#edf1f8]/85">
                <strong className="block text-base text-white">{b.titulo}</strong>
                {b.texto}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-5">
          <StoreBadge icon={Apple} pequeno="Descárgala en" tienda="App Store" />
          <StoreBadge icon={Play} pequeno="Disponible en" tienda="Google Play" />
        </div>
        {/* Todavía no hay una página de descarga de la app móvil: por ahora este botón
            no lleva a ningún lado. Cuando exista esa página, cambiar este span por un Link. */}
        <span className="landing-primary-action mt-5 inline-flex cursor-default opacity-80">
          Descargar aplicación móvil
        </span>
      </div>

      <div
        role="img"
        aria-label="Vista previa de la aplicación móvil: mapa con reportes cercanos, pantalla para agregar una foto y pantalla de seguimiento del expediente."
        className="relative mx-auto h-[28rem] w-full max-w-[40rem] sm:h-[30rem]"
      >
        <Phone className="absolute left-[2%] top-10 hidden -rotate-[7deg] animate-[tech-float-reverse_7s_ease-in-out_infinite] sm:block">
          <FotoScreen />
        </Phone>
        <Phone className="absolute right-[2%] top-10 hidden rotate-[7deg] animate-[tech-float-reverse_8s_ease-in-out_infinite] sm:block">
          <SeguimientoScreen />
        </Phone>
        <Phone className="absolute left-1/2 top-0 z-10 -translate-x-1/2 animate-[tech-float_7s_ease-in-out_infinite]">
          <MapaScreen />
        </Phone>
      </div>
      </section>
    </div>
  );
}

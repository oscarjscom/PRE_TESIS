"use client";

// Marco de las vistas del personal municipal: menú lateral fijo en escritorio, barra con
// pestañas en celular y control de acceso. Sin sesión de personal muestra el ingreso.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Inbox,
  ListOrdered,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Map as MapIcon,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { clave } from "@/components/ListaGrande";
import { LogoTexto } from "@/components/Logo";
import { COLOR_ESTADO } from "@/components/MapaOscuro";
import { BOTON_ACCESO } from "@/components/MarcoAcceso";
import { PanelExpediente } from "@/components/PanelExpediente";
import { PlacaUsuario } from "@/components/PlacaUsuario";
import { MarcaAgua } from "@/components/ui/marca-agua";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { useMunicipalAccess } from "@/lib/municipal";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const SECCIONES = [
  { name: "Bandeja", href: "/municipalidad", icon: Inbox },
  { name: "Mapa", href: "/mapa-municipal", icon: MapIcon },
  { name: "Cola de prioridad", href: "/cola-prioridad", icon: ListOrdered },
  { name: "Analíticas", href: "/analiticas", icon: BarChart3 },
  { name: "Avisos", href: "/avisos-vecinos", icon: Megaphone },
  { name: "Configuración", href: "/configuracion", icon: Settings },
];

// Lo que ofrece el panel, con el mismo estilo de íconos amarillos del resto de la app.
const VENTAJAS_PANEL = [
  { icono: Inbox, titulo: "Una sola bandeja", texto: "Todos los reportes del distrito, con foto y ubicación." },
  { icono: ListOrdered, titulo: "Cola por urgencia", texto: "Decide qué se atiende primero según el riesgo." },
  { icono: Bell, titulo: "El vecino se entera", texto: "Cada cambio de estado le llega como aviso." },
];

const ESTADOS_PANEL = [
  { nombre: "Recibido", color: "#f3f1ed" },
  { nombre: "En proceso", color: "#ffb020" },
  { nombre: "Resuelto", color: "#4ade80" },
  { nombre: "Vencido", color: "#ff6b5b" },
];

function MuniLogin() {
  const { login } = useAuth();
  const { mode, reports } = useReports();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, "administrador");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="zona-oscura relative isolate flex min-h-dvh items-center justify-center bg-[#0f0e0d] px-4 py-10 text-white sm:px-6">
      <div aria-hidden="true" className="grid-navy absolute inset-0 -z-10 opacity-60" />
      <div className="grid w-full max-w-5xl animate-rise overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.75)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Panel de la marca */}
        <section className="grid-navy relative isolate flex flex-col overflow-hidden px-6 py-8 sm:px-9 sm:py-10">
          <MarcaAgua texto="Ate" className="bottom-6" />
          <Link href="/" className="inline-flex w-fit rounded-md focus-ring" aria-label="FixMyCity, inicio">
            <LogoTexto className="text-4xl" />
          </Link>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
            Municipalidad de Ate
          </p>
          <h2 className="mt-8 font-bloque text-2xl leading-tight text-[#f3f1ed] sm:text-3xl">
            El panel donde <span className="text-sun">Ate</span> ordena y atiende sus reportes
          </h2>
          <ul className="mt-7 space-y-4">
            {VENTAJAS_PANEL.map(({ icono: Icono, titulo, texto }) => (
              <li key={titulo} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                  <Icono aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{titulo}</span>
                  <span className="block text-[13px] text-white/60">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">Estados de un reporte</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {ESTADOS_PANEL.map((e) => (
                <li
                  key={e.nombre}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141311]/90 px-2.5 py-1 text-xs font-semibold"
                >
                  <span className="size-2 rounded-full" style={{ background: e.color }} />
                  {e.nombre}
                </li>
              ))}
            </ul>
            {reports.length > 0 && (
              <p className="mt-4 text-[13px] text-white/55">
                <span className="mr-2 inline-block size-2 rounded-full bg-[#4ade80] align-middle" />
                {reports.length} reportes de vecinos registrados
              </p>
            )}
          </div>
        </section>

        {/* Formulario */}
        <section className="border-t border-white/10 bg-[#161513] px-6 py-8 sm:px-9 sm:py-10 lg:border-l lg:border-t-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-sun/30 bg-sun/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-sun">
            <ShieldCheck aria-hidden="true" className="size-3.5" /> Acceso institucional
          </p>
          <h1 className="mt-4 text-[28px] font-extrabold leading-tight sm:text-[32px]">Panel municipal</h1>
          <p className="mt-1.5 text-[15px] text-white/60">
            Ingresa con la cuenta institucional que te asignó el administrador del sistema.
          </p>

          <DataNotice className="mb-0 mt-5" sinDemo />

          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
            <Field id="muni-email" label="Correo institucional">
              <input
                id="muni-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@muniate.gob.pe"
                className={inputClass}
              />
            </Field>
            <Field id="muni-pass" label="Contraseña">
              <div className="relative">
                <input
                  id="muni-pass"
                  type={verClave ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputClass, "pr-11")}
                />
                <button
                  type="button"
                  onClick={() => setVerClave((v) => !v)}
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={verClave}
                  className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-white/55 hover:text-white focus-ring"
                >
                  {verClave ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </Field>
            {error && (
              <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={loading || mode === "cargando" || !email || !password}
              className={cn(BOTON_ACCESO, "mt-2 h-12")}
            >
              {loading ? "Verificando…" : "Entrar al panel"}
              {!loading && <LogIn aria-hidden="true" />}
            </Button>
          </form>

          <p className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-[13px] leading-relaxed text-white/55">
            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/45" />
            Acceso exclusivo para personal autorizado de la Municipalidad de Ate.
          </p>

          <p className="mt-6 text-center text-sm text-white/60">
            ¿Eres vecino?{" "}
            <Link href="/login" className="font-semibold text-sun underline-offset-4 hover:underline">
              Ingresa por aquí
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}


// ---- Menú minimizado: íconos con su tarjeta al pasar el mouse ----

/** Tarjeta que aparece a la derecha del ícono (como la vista previa de pestañas de Brave). */
function TarjetaRiel({ titulo, detalle }: { titulo: string; detalle?: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 z-50 w-max max-w-60 -translate-x-1 -translate-y-1/2 rounded-xl border border-white/10 bg-[#1f1d1a] px-3.5 py-2.5 opacity-0 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)] transition-[opacity,transform] duration-150 group-hover/riel:translate-x-0 group-hover/riel:opacity-100 group-focus-within/riel:translate-x-0 group-focus-within/riel:opacity-100"
    >
      <span aria-hidden="true" className="absolute -left-[5px] top-1/2 size-2.5 -translate-y-1/2 rotate-45 border-b border-l border-white/10 bg-[#1f1d1a]" />
      <span className="block text-[13px] font-bold text-white">{titulo}</span>
      {detalle && <span className="mt-0.5 block truncate text-xs text-white/50">{detalle}</span>}
    </span>
  );
}

function EnlaceRiel({
  href,
  titulo,
  detalle,
  icono: Icono,
  activo,
  insignia,
  orden,
}: {
  href: string;
  titulo: string;
  detalle?: string;
  icono: LucideIcon;
  activo: boolean;
  insignia: number;
  orden: number;
}) {
  return (
    <div className="group/riel relative" style={{ "--i": orden } as CSSProperties}>
      <Link
        href={href}
        aria-label={titulo}
        aria-current={activo ? "page" : undefined}
        {...(href.startsWith("/#") ? { target: "_blank", rel: "noopener" } : {})}
        className={cn(
          "relative grid size-10 place-items-center rounded-xl transition-[background-color,color,transform] duration-200 focus-ring",
          activo
            ? "bg-sun text-[#1c1a17] shadow-[0_8px_24px_-12px_rgba(255,194,26,0.6)]"
            : "text-white/55 hover:scale-105 hover:bg-white/[0.07] hover:text-white",
        )}
      >
        <Icono aria-hidden="true" className="size-[19px]" />
        {insignia > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#e2462b] px-1 text-[10px] font-bold text-white ring-2 ring-[#161513]">
            {insignia}
          </span>
        )}
      </Link>
      {/* Marca de la sección activa en el borde, como en Brave */}
      {activo && <span aria-hidden="true" className="absolute -left-[10px] top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-sun" />}
      <TarjetaRiel titulo={titulo} detalle={detalle} />
    </div>
  );
}

function BotonRiel({
  onClick,
  titulo,
  detalle,
  icono: Icono,
  className,
}: {
  onClick: () => void;
  titulo: string;
  detalle?: string;
  icono: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn("group/riel relative", className)}>
      <button
        type="button"
        onClick={onClick}
        aria-label={titulo}
        className="grid size-10 place-items-center rounded-xl text-white/55 transition-[background-color,color] duration-200 hover:bg-white/[0.07] hover:text-white focus-ring"
      >
        <Icono aria-hidden="true" className="size-[19px]" />
      </button>
      <TarjetaRiel titulo={titulo} detalle={detalle} />
    </div>
  );
}

const CLAVE_BARRA = "fmc:muni-barra-oculta";

// La entrada grande del panel (el marco sube y el menú aparece ítem por ítem) solo se ve la
// primera vez que se abre en esta pestaña; al cambiar de sección solo entra el contenido.
let panelYaEntro = false;

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/35">{titulo}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

export function MuniShell({
  title,
  description,
  actions,
  completa = false,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** El contenido llena todo el espacio junto al menú (sin encabezado ni márgenes), ej. el mapa.
   *  El menú se puede esconder con su botón (o Ctrl + B) para usar toda la pantalla. */
  completa?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { session } = useAuth();
  const { checking, allowed, exit } = useMunicipalAccess();
  const { reports, mode } = useReports();
  const [entrada] = useState(() => !panelYaEntro);
  const [busqueda, setBusqueda] = useState("");
  // Celular: buscador desplegable en la cabecera y hoja "Más" desde abajo.
  const [buscarMovil, setBuscarMovil] = useState(false);
  const [mas, setMas] = useState(false);
  useEffect(() => setMas(false), [pathname]);
  // Expediente abierto desde los resultados del buscador (encima de la sección actual).
  const [abiertoBusqueda, setAbiertoBusqueda] = useState<string | null>(null);
  const coincidencias = useMemo(() => {
    const q = clave(busqueda);
    if (q.length < 2) return [];
    return reports.filter((r) => [r.code, r.address, r.zone, r.category].some((t) => clave(t).includes(q)));
  }, [busqueda, reports]);
  const [hoy, setHoy] = useState("");
  const buscador = useRef<HTMLInputElement>(null);
  const buscadorMovil = useRef<HTMLInputElement>(null);

  useEffect(() => {
    panelYaEntro = true;
    const f = new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
    setHoy(f.charAt(0).toUpperCase() + f.slice(1));
  }, []);

  // Menú lateral escondible (como la barra lateral de Brave): al esconderlo el contenido usa todo el
  // ancho. Se recuerda en el navegador y se alterna también con Ctrl + B.
  const [oculta, setOculta] = useState(false);
  useEffect(() => {
    try {
      setOculta(localStorage.getItem(CLAVE_BARRA) === "1");
    } catch {
      // sin almacenamiento: se queda visible
    }
  }, []);
  function alternarBarra() {
    setOculta((v) => {
      try {
        localStorage.setItem(CLAVE_BARRA, v ? "0" : "1");
      } catch {
        // no pasa nada si no se puede guardar
      }
      return !v;
    });
  }
  useEffect(() => {
    const alTecla = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === "b") {
        e.preventDefault();
        alternarBarra();
      } else if (k === "k") {
        e.preventDefault();
        setOculta(false);
        window.setTimeout(() => buscador.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", alTecla);
    return () => window.removeEventListener("keydown", alTecla);
  }, []);

  function buscar(e: FormEvent) {
    e.preventDefault();
    const q = busqueda.trim();
    // Si ya está en la bandeja, la búsqueda se aplica al instante.
    if (pathname === "/municipalidad") window.dispatchEvent(new CustomEvent("fmc:buscar", { detail: q }));
    router.push(q ? `/municipalidad?q=${encodeURIComponent(q)}` : "/municipalidad");
  }

  if (checking) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#0f0e0d] text-sm text-white/55" role="status">
        Cargando el panel…
      </div>
    );
  }
  if (!allowed) return <MuniLogin />;

  const urgentes = reports.filter((r) => r.urgency === "Alta" && r.status !== "Resuelto").length;
  const nombre = session?.user.name ?? "Personal municipal";
  const inicial = nombre.trim().charAt(0).toUpperCase() || "M";
  const cargo = session?.user.cargo?.trim();
  const abiertos = reports.filter((r) => r.status !== "Resuelto").length;
  const enMapa = reports.filter((r) => r.coords).length;
  const nIa = reports.filter((r) => r.aiCategory).length;
  const conIa = nIa.toLocaleString("es-PE");
  const pctIa = reports.length ? Math.round((nIa / reports.length) * 100) : 0;
  const DATO_SECCION = (href: string) =>
    ({
      "/municipalidad": `${reports.length} expedientes · ${abiertos} abiertos`,
      "/mapa-municipal": `${enMapa} reportes en el mapa`,
      "/cola-prioridad": urgentes > 0 ? `${urgentes} de urgencia alta por atender` : "Nada urgente por ahora",
      "/analiticas": "Cifras y gráficos del distrito",
      "/avisos-vecinos": "Publicar avisos para los vecinos",
      "/configuracion": "Tu cuenta y ajustes del panel",
      "/#mapa": "El mapa que ven los vecinos (otra pestaña)",
    })[href];

  // Resultados del buscador (menú de escritorio y cabecera del celular): al tocar uno se abre aquí.
  const resultados = busqueda.trim().length >= 2 && (
            <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#1c1a17]" aria-live="polite">
              {coincidencias.length === 0 ? (
                <p className="px-3.5 py-3 text-xs text-white/45">Sin expedientes con «{busqueda.trim()}».</p>
              ) : (
                <ul className="max-h-64 overflow-y-auto p-1 [scrollbar-width:thin]">
                  {coincidencias.slice(0, 6).map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setAbiertoBusqueda(r.id)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.06] focus-ring"
                      >
                        <span className="size-2 shrink-0 rounded-full" style={{ background: COLOR_ESTADO[r.status] }} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-white">{r.address}</span>
                          <span className="block truncate font-mono text-[10.5px] text-white/45">
                            {r.code} · {r.status}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {coincidencias.length > 0 && (
                <button
                  type="submit"
                  className="block w-full border-t border-white/10 px-3.5 py-2.5 text-left text-xs font-semibold text-sun hover:bg-white/[0.04] focus-ring"
                >
                  Ver los {coincidencias.length.toLocaleString("es-PE")} en la bandeja ↵
                </button>
              )}
            </div>
          );

  const enlace = (href: string, name: string, Icon: LucideIcon, i: number, extra?: ReactNode) => {
    const on = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={on ? "page" : undefined}
        style={{ "--i": i } as CSSProperties}
        {...(href.startsWith("/#") ? { target: "_blank", rel: "noopener", title: "Se abre en otra pestaña" } : {})}
        className={cn(
          "group/item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-[background-color,color] duration-200 focus-ring",
          on
            ? "bg-sun text-[#1c1a17] shadow-[0_8px_24px_-12px_rgba(255,194,26,0.6)]"
            : "text-white/60 hover:bg-white/[0.05] hover:text-white",
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn("size-[18px] transition-transform duration-200", !on && "group-hover/item:translate-x-0.5")}
        />
        <span className="flex-1">{name}</span>
        {extra}
      </Link>
    );
  };

  // Todo el panel usa la estética oscura de FixMyCity (zona-oscura redefine los colores
  // del tema para tarjetas, campos y botones).
  return (
    <div
      data-oculta={oculta}
      className={cn(
        "group/shell zona-oscura bg-[#0f0e0d] text-fg",
        completa ? "flex h-dvh flex-col overflow-hidden" : "min-h-dvh",
        oculta ? "lg:pl-[84px]" : "lg:pl-[284px]",
      )}
    >
      {/* Menú minimizado (escritorio): columna de íconos, como la barra lateral de Brave. Al pasar
          el mouse por un ícono aparece una tarjeta con el nombre y un dato de la sección. */}
      {oculta && (
        <aside
          aria-label="Menú del panel (minimizado)"
          className="fixed inset-y-3 left-3 z-40 hidden w-[60px] flex-col items-center rounded-3xl border border-white/10 bg-[#161513] py-3 text-white shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] lg:flex"
        >
          <BotonRiel
            onClick={alternarBarra}
            titulo="Mostrar el menú"
            detalle="Ctrl + B"
            icono={PanelLeftOpen}
          />
          <Link
            href="/municipalidad"
            aria-label="FixMyCity, panel municipal"
            className="mt-2 grid size-10 place-items-center rounded-xl bg-sun font-bloque text-lg text-[#1c1a17] focus-ring"
          >
            F
          </Link>
          <BotonRiel
            onClick={() => {
              setOculta(false);
              try {
                localStorage.setItem(CLAVE_BARRA, "0");
              } catch {
                // no pasa nada si no se puede guardar
              }
              window.setTimeout(() => buscador.current?.focus(), 0);
            }}
            titulo="Buscar expediente"
            detalle="Ctrl + K"
            icono={Search}
            className="mt-2"
          />
          <span aria-hidden="true" className="my-2.5 h-px w-7 bg-white/10" />
          <nav aria-label="Secciones del panel" className="muni-menu flex flex-col items-center gap-1">
            {[...SECCIONES, { name: "Ver mapa público", href: "/#mapa", icon: Globe }].map(({ name, href, icon }, i) => (
              <Fragment key={href}>
                {i === 4 && <span aria-hidden="true" className="my-1.5 h-px w-7 bg-white/10" />}
                <EnlaceRiel
                  href={href}
                  titulo={name}
                  detalle={DATO_SECCION(href)}
                  icono={icon}
                  activo={pathname === href}
                  insignia={href === "/cola-prioridad" ? urgentes : 0}
                  orden={i}
                />
              </Fragment>
            ))}
          </nav>
          <div className="mt-auto flex flex-col items-center gap-1">
            <div className="group/riel relative mt-1">
              <span className="block rounded-full focus-ring" tabIndex={0} aria-label={`${nombre}, ${session?.user.email ?? ""}`}>
                <PlacaUsuario inicial={inicial} verificado={false} />
              </span>
              <TarjetaRiel titulo={nombre} detalle={cargo || session?.user.email || ""} />
            </div>
            <BotonRiel onClick={exit} titulo="Cerrar sesión" detalle="Salir del panel" icono={LogOut} />
          </div>
        </aside>
      )}

      {/* Menú lateral flotante (escritorio) */}
      <aside
        aria-hidden={oculta}
        className={cn(
          "fixed inset-y-3 left-3 z-40 hidden w-[260px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#161513] text-white shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] lg:flex",
          oculta && "lg:hidden",
          entrada && "muni-marco",
        )}
      >
        <div className="flex items-start justify-between px-5 pt-5">
          <Link
            href="/municipalidad"
            className="inline-flex w-fit flex-col rounded-md focus-ring"
            aria-label="FixMyCity, panel municipal"
          >
            <LogoTexto className="text-[1.75rem]" />
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
              Panel municipal · Ate
            </span>
          </Link>
          <button
            type="button"
            onClick={alternarBarra}
            aria-label="Esconder el menú lateral"
            title="Esconder el menú (Ctrl + B)"
            className="-mr-1.5 grid size-9 place-items-center rounded-lg text-white/45 transition-colors hover:bg-white/10 hover:text-white focus-ring"
          >
            <PanelLeftClose aria-hidden="true" className="size-5" />
          </button>
        </div>

        {/* Buscador: lleva a la bandeja filtrada (Ctrl + K para escribir) */}
        <form onSubmit={buscar} role="search" className="mx-4 mt-5">
          <label className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pl-3.5 pr-1.5 transition-colors focus-within:border-sun/60">
            <Search aria-hidden="true" className="size-4 shrink-0 text-white/40" />
            <input
              ref={buscador}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setBusqueda("")}
              placeholder="Buscar expediente…"
              aria-label="Buscar expediente por código o dirección"
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
            />
            <kbd className="rounded-full bg-white/10 px-2 py-0.5 font-sans text-[10.5px] font-semibold text-white/55">
              Ctrl K
            </kbd>
          </label>
          {resultados}
        </form>

        <nav aria-label="Secciones del panel" className="mt-5 flex-1 space-y-5 overflow-y-auto px-3">
          <Grupo titulo="General">
            <div className={cn("space-y-0.5", entrada && "muni-menu")}>
              {SECCIONES.slice(0, 4).map(({ name, href, icon }, i) =>
                enlace(
                  href,
                  name,
                  icon,
                  i,
                  href === "/cola-prioridad" && urgentes > 0 ? (
                    <span
                      className="grid h-5 min-w-5 place-items-center rounded-full bg-[#e2462b] px-1.5 text-[11px] font-bold text-white"
                      aria-label={`${urgentes} de urgencia alta pendientes`}
                    >
                      {urgentes}
                    </span>
                  ) : undefined,
                ),
              )}
            </div>
          </Grupo>
          <Grupo titulo="Gestión">
            <div className={cn("space-y-0.5", entrada && "muni-menu")}>
              {SECCIONES.slice(4).map(({ name, href, icon }, i) => enlace(href, name, icon, i + 4))}
              {enlace(
                "/#mapa",
                "Ver mapa público",
                Globe,
                6,
                <ExternalLink aria-hidden="true" className="size-3.5 text-white/35" />,
              )}
            </div>
          </Grupo>
        </nav>

        {/* Clasificación automática: cuántos reportes ya tienen tipo y urgencia sugeridos */}
        <div className="p-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[13px] font-semibold text-white">Clasificación automática</p>
              <span className="font-mono text-[11px] tabular-nums text-white/45">{pctIa}%</span>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-white/45">
              {conIa} de {reports.length.toLocaleString("es-PE")} reportes con tipo y urgencia sugeridos
            </p>
            <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
              <span className="block h-full rounded-full bg-sun" style={{ width: `${pctIa}%` }} />
            </span>
            <Link
              href="/configuracion#clasificacion"
              className="mt-3 inline-flex rounded text-xs font-semibold text-sun underline-offset-4 hover:underline focus-ring"
            >
              Ajustar criterios →
            </Link>
          </div>
          <button
            type="button"
            onClick={exit}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white focus-ring"
          >
            <LogOut aria-hidden="true" className="size-[18px]" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Celular y tablet: cabecera compacta con buscador (arriba) */}
      <header className="sticky top-0 z-40 shrink-0 border-b border-white/10 bg-[#141311]/95 pt-[env(safe-area-inset-top)] text-white backdrop-blur-md lg:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <Link href="/municipalidad" className="inline-flex items-baseline gap-2 rounded-md focus-ring" aria-label="Panel municipal">
            <LogoTexto className="text-2xl" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">Panel</span>
          </Link>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBuscarMovil((v) => !v);
                window.setTimeout(() => buscadorMovil.current?.focus(), 0);
              }}
              aria-label="Buscar expediente"
              aria-expanded={buscarMovil}
              className={cn(
                "grid size-10 place-items-center rounded-full transition-colors focus-ring",
                buscarMovil ? "bg-sun text-[#1c1a17]" : "text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              <Search aria-hidden="true" className="size-[18px]" />
            </button>
            <button type="button" onClick={() => setMas(true)} aria-label="Tu cuenta y más opciones" className="rounded-full focus-ring">
              <PlacaUsuario inicial={inicial} verificado={false} />
            </button>
          </div>
        </div>
        {buscarMovil && (
          <form onSubmit={buscar} role="search" className="px-3 pb-3">
            <label className="flex h-11 items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 focus-within:border-sun/60">
              <Search aria-hidden="true" className="size-4 shrink-0 text-white/40" />
              <input
                ref={buscadorMovil}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setBuscarMovil(false)}
                placeholder="Código, calle o zona…"
                aria-label="Buscar expediente por código o dirección"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/35"
              />
            </label>
            {resultados}
          </form>
        )}
      </header>

      {/* Celular y tablet: barra inferior como en la app del vecino */}
      <nav
        aria-label="Secciones del panel"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#141311]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {SECCIONES.slice(0, 4).map(({ name, href, icon: Icon }) => {
            const on = pathname === href;
            const corto = name === "Cola de prioridad" ? "Cola" : name;
            return (
              <li key={href} className="grid">
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  aria-label={href === "/cola-prioridad" && urgentes > 0 ? `${name}, ${urgentes} urgentes` : name}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-ring",
                    on ? "text-sun" : "text-white/55",
                  )}
                >
                  <span className="relative">
                    <Icon aria-hidden="true" className="size-[22px]" strokeWidth={on ? 2.5 : 2} />
                    {href === "/cola-prioridad" && urgentes > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#e2462b] px-1 text-[10px] font-bold text-white ring-2 ring-[#141311]">
                        {urgentes > 99 ? "99+" : urgentes}
                      </span>
                    )}
                  </span>
                  {corto}
                </Link>
              </li>
            );
          })}
          <li className="grid">
            <button
              type="button"
              onClick={() => setMas(true)}
              aria-expanded={mas}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-ring",
                mas || SECCIONES.slice(4).some((x) => x.href === pathname) ? "text-sun" : "text-white/55",
              )}
            >
              <Menu aria-hidden="true" className="size-[22px]" />
              Más
            </button>
          </li>
        </ul>
      </nav>

      {/* Hoja "Más" (celular): cuenta, avisos, configuración y salida */}
      <AnimatePresence>
        {mas && (
          <div className="zona-oscura fixed inset-0 z-[60] lg:hidden" key="mas">
            <motion.div
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMas(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Más opciones del panel"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-white/10 bg-[#161513] px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 text-white"
            >
              <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-white/20" />
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
                <PlacaUsuario inicial={inicial} verificado={false} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{nombre}</p>
                  <p className="truncate text-xs text-white/45">{cargo || session?.user.email}</p>
                </div>
              </div>
              <ul className="mt-3 space-y-1">
                {SECCIONES.slice(4).map(({ name, href, icon: Icon }) => {
                  const on = pathname === href;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={on ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold focus-ring",
                          on ? "bg-sun text-[#1c1a17]" : "text-white/80 hover:bg-white/[0.05]",
                        )}
                      >
                        <Icon aria-hidden="true" className="size-5" /> {name}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/#mapa"
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-semibold text-white/80 hover:bg-white/[0.05] focus-ring"
                  >
                    <Globe aria-hidden="true" className="size-5" /> Ver mapa público
                    <ExternalLink aria-hidden="true" className="ml-auto size-4 text-white/35" />
                  </Link>
                </li>
              </ul>
              <div className="mt-3 rounded-2xl border border-white/10 p-3.5">
                <div className="flex items-baseline justify-between">
                  <p className="text-[13px] font-semibold">Clasificación automática</p>
                  <span className="font-mono text-[11px] text-white/45">{pctIa}%</span>
                </div>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                  <span className="block h-full rounded-full bg-sun" style={{ width: `${pctIa}%` }} />
                </span>
                <p className="mt-1.5 text-xs text-white/45">{conIa} reportes con tipo y urgencia sugeridos</p>
              </div>
              <button
                type="button"
                onClick={exit}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 py-3 text-[15px] font-semibold text-white/80 hover:bg-white/[0.05] focus-ring"
              >
                <LogOut aria-hidden="true" className="size-5" /> Cerrar sesión
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PanelExpediente abiertoId={abiertoBusqueda} lista={coincidencias} onAbrir={setAbiertoBusqueda} />
      {completa ? (
        <main className="relative min-h-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:p-3 lg:pb-3 lg:pl-0">
          <div className="relative size-full overflow-hidden lg:rounded-3xl lg:border lg:border-white/10">{children}</div>
        </main>
      ) : (
        <main
          className={cn(
            "mx-auto w-full px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:py-6",
            oculta ? "lg:max-w-none" : "max-w-[1400px]",
          )}
        >
          {/* Encabezado: título a la izquierda; fecha, conexión y usuario a la derecha */}
          <header className="muni-escalon mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 basis-[20rem]">
              <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-white sm:text-[34px]">
                {title}
              </h1>
              {description && <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-white/55">{description}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {actions}
              {hoy && (
                <span className="hidden h-10 items-center gap-2 rounded-full border border-white/10 bg-[#161513] px-4 text-[13px] font-semibold text-white/70 2xl:inline-flex">
                  <CalendarDays aria-hidden="true" className="size-4 text-white/45" /> {hoy}
                </span>
              )}
              <span
                className="hidden h-10 items-center gap-2 rounded-full border border-white/10 bg-[#161513] px-4 text-[13px] font-semibold text-white/70 md:inline-flex"
                title={mode === "api" ? "Conectado al servidor" : "Sin conexión con el servidor"}
              >
                <span className="relative flex size-2">
                  {mode === "api" && <span className="cola-anillo absolute inset-0 rounded-full bg-[#4ade80]" />}
                  <span className={cn("relative size-2 rounded-full", mode === "api" ? "bg-[#4ade80]" : "bg-white/40")} />
                </span>
                {mode === "api" ? "En vivo" : mode === "cargando" ? "Conectando…" : "Sin conexión"}
              </span>
              <span className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-[#161513] py-1 pl-1 pr-4 lg:inline-flex">
                <PlacaUsuario inicial={inicial} verificado={false} />
                <span className="min-w-0 leading-tight">
                  <span className="block max-w-[180px] truncate text-[13px] font-bold text-white">{nombre}</span>
                  <span className="block max-w-[180px] truncate text-[11px] text-white/45">{cargo || session?.user.email}</span>
                </span>
              </span>
            </div>
          </header>
          <DataNotice sinDemo />
          {children}
        </main>
      )}
    </div>
  );
}

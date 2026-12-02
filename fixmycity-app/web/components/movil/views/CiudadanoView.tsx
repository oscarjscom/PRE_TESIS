"use client";

// REPORTAR EN LA APP DEL CELULAR (la web usa components/views/CiudadanoView.tsx).
// Pensado para usarlo en la calle, con una mano:
// 1. Foto: un botón grande abre la cámara (o la galería). El GPS se pide solo al entrar.
// 2. Qué pasa: botones grandes por tipo + descripción (con la vista previa del mapa).
// 3. Dónde: la ubicación ya detectada, un mapa pequeño que NO se arrastra (no atrapa el
//    scroll) con los reportes cercanos, referencia opcional y zona.
// Botones fijos abajo (Atrás / Continuar / Enviar) y progreso arriba.
// El envío es el mismo de siempre: createReport() de lib/reports-store con la foto reducida a
// 1280 px, el GPS, la zona y la descripción. No cambia nada del backend.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  CircleCheckBig,
  ImagePlus,
  LocateFixed,
  MapPin,
  RefreshCw,
  Send,
} from "lucide-react";
import { AvisoFoto } from "@/components/AvisoFoto";
import { NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { DataNotice } from "@/components/DataNotice";
import { MapaOscuro, textoDistancia } from "@/components/MapaOscuro";
import { SiteShell } from "@/components/movil/SiteShell";
import { inputClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { classifyReport } from "@/lib/classify";
import { ALL_CATEGORIES, type ReportCategory } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";
import { useZones } from "@/lib/zonas";

// Una foto de celular sin achicar puede pesar 8-10 MB y, convertida a texto (base64),
// supera el límite del body de la API. Se reduce a 1280 px de lado mayor y se comprime
// a JPEG antes de guardarla en el estado (igual que en la web).
const FOTO_LADO_MAX = 1280;
const FOTO_CALIDAD = 0.8;

const MIN_DESCRIPCION = 10;
const MAX_DESCRIPCION = 400;

const PASOS = ["Foto", "Qué pasa", "Dónde"] as const;

// Frase de inicio de cada tipo: usa las palabras que reconoce el clasificador (lib/classify).
const FRASE_TIPO: Partial<Record<ReportCategory, string>> = {
  Bache: "Hay un bache en la pista ",
  Vereda: "La vereda está rota ",
  Escalón: "La escalera está dañada ",
  Alumbrado: "El poste de luz está apagado ",
  Basura: "Hay basura acumulada ",
  "Fuga de agua": "Hay una fuga de agua ",
};
const FRASES = Object.values(FRASE_TIPO).map((f) => f.trim());

const BOTON_SOL =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-[#1c1a17] bg-sun px-5 text-[15px] font-bold text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)] transition-[transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_rgba(243,241,237,0.85)] disabled:opacity-60 focus-ring";
const BOTON_SECUNDARIO =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-4 text-[15px] font-semibold text-white/85 active:bg-white/[0.08] focus-ring";

export function CiudadanoView() {
  const { reports, createReport, mode } = useReports();
  const { isVecino, isAdmin } = useAuth();
  const zonas = useZones();

  const [paso, setPaso] = useState(0);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("Ate Centro");
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [precision, setPrecision] = useState<number | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ id: string; code: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  const [previa, setPrevia] = useState<ReportCategory | null>(null);
  const camara = useRef<HTMLInputElement>(null);
  const galeria = useRef<HTMLInputElement>(null);

  // Vista previa de la categoría que el clasificador le pondrá al reporte.
  useEffect(() => {
    if (description.trim().length < MIN_DESCRIPCION) {
      setPrevia(null);
      return;
    }
    let vigente = true;
    const espera = window.setTimeout(() => {
      void classifyReport(description).then((r) => {
        if (vigente) setPrevia(r.categoria);
      });
    }, 350);
    return () => {
      vigente = false;
      window.clearTimeout(espera);
    };
  }, [description]);

  // El GPS se pide solo al entrar: cuando el vecino llega al paso "Dónde" ya está listo.
  useEffect(() => {
    usarMiUbicacion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const creado = sent ? reports.find((r) => r.id === sent.id) : undefined;
  const puntoMapa = useMemo(
    () => (coords ? { ...coords, precision: precision ?? undefined } : null),
    [coords, precision],
  );
  const needsAccount = mode === "api" && !isVecino;

  function handlePhoto(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const original = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, FOTO_LADO_MAX / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala) || img.width;
        canvas.height = Math.round(img.height * escala) || img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setPhoto(original);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhoto(canvas.toDataURL("image/jpeg", FOTO_CALIDAD));
      };
      img.onerror = () => setPhoto(original);
      img.src = original;
    };
    reader.readAsDataURL(file);
  }

  function usarMiUbicacion() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoState("error");
      return;
    }
    setGeoState("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPrecision(Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null);
        setGeoState("idle");
        setError(null);
      },
      () => setGeoState("error"),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  }

  function elegirTipo(c: ReportCategory) {
    const nuevo = tipo === c ? null : c;
    setTipo(nuevo);
    if (!nuevo) return;
    const frase = FRASE_TIPO[nuevo];
    if (frase && (!description.trim() || FRASES.includes(description.trim()))) {
      setDescription(frase);
      setError(null);
    }
  }

  function validar(p: number): string | null {
    if (p === 1 && description.trim().length < MIN_DESCRIPCION) {
      return `Cuéntanos un poco más: al menos ${MIN_DESCRIPCION} caracteres.`;
    }
    if (p === 2 && !address.trim() && !coords) {
      return "Usa tu ubicación o escribe una referencia del lugar.";
    }
    return null;
  }

  function continuar() {
    const problema = validar(paso);
    setError(problema);
    if (!problema) {
      setPaso((p) => Math.min(p + 1, PASOS.length - 1));
      window.scrollTo({ top: 0 });
    }
  }

  function atras() {
    setError(null);
    setPaso((p) => Math.max(p - 1, 0));
    window.scrollTo({ top: 0 });
  }

  async function enviar() {
    if (sending) return;
    const problema = validar(1) ?? validar(2);
    if (problema) {
      setError(problema);
      return;
    }
    if (needsAccount) {
      setError(
        isAdmin
          ? "Las cuentas municipales no pueden crear reportes. Usa una cuenta de vecino."
          : "Para enviar tu reporte, inicia sesión con tu cuenta de vecino.",
      );
      return;
    }
    setError(null);
    setSending(true);
    // Si no escribió referencia, se manda el punto GPS como dirección (igual que en la web).
    const direccion =
      address.trim() || (coords ? `Punto GPS ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : "");
    try {
      const created = await createReport({ description, address: direccion, zone, coords, photo });
      setSent({ id: created.id, code: created.code });
      if ("vibrate" in navigator) navigator.vibrate?.(40);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el reporte. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  function otroReporte() {
    setSent(null);
    setDescription("");
    setAddress("");
    setPhoto(null);
    setTipo(null);
    setPaso(0);
    usarMiUbicacion();
  }

  /* ---------- Reporte enviado ---------- */
  if (sent) {
    return (
      <SiteShell>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-5 pb-10 pt-12 text-center" aria-live="polite">
          <span className="grid size-20 animate-rise place-items-center rounded-full bg-[#4ade80]/15 text-[#4ade80] ring-8 ring-[#4ade80]/10">
            <CircleCheckBig aria-hidden="true" className="size-10" />
          </span>
          <h1 className="mt-6 text-[26px] font-extrabold text-white">¡Reporte enviado!</h1>
          <p className="mt-2 text-[15px] text-white/65">Gracias por cuidar tu barrio. Este es tu código:</p>
          <p className="mt-4 rounded-2xl border-2 border-[#1c1a17] bg-sun px-6 py-3 font-mono text-2xl font-bold tracking-wider text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)]">
            {sent.code}
          </p>
          {creado && (
            <p className="mt-4 text-sm text-white/60">
              Se clasificó como <strong className="text-white">{NOMBRE_CORTO[creado.category]}</strong>. Te avisaremos
              cuando la municipalidad avance.
            </p>
          )}
          <div className="mt-8 flex w-full flex-col gap-2.5">
            <Link href={`/reporte/${sent.id}`} className={BOTON_SOL}>
              Ver mi reporte
            </Link>
            <button type="button" onClick={otroReporte} className={BOTON_SECUNDARIO}>
              Reportar otro problema
            </button>
          </div>
        </main>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-md px-4 pb-32 pt-4">
        {/* Progreso */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-white/55">
              Paso {paso + 1} de {PASOS.length}
            </span>
            <span className="text-sun">{PASOS[paso]}</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
            {PASOS.map((p, i) => (
              <span key={p} className={cn("h-1.5 rounded-full", i <= paso ? "bg-sun" : "bg-white/12")} />
            ))}
          </div>
        </div>

        <DataNotice />

        {/* Paso 1: foto */}
        {paso === 0 && (
          <section aria-labelledby="paso-foto" className="animate-fade">
            <h1 id="paso-foto" className="text-[24px] font-extrabold leading-tight text-white">
              Toma una foto del problema
            </h1>
            <p className="mt-1 text-[15px] text-white/60">Ayuda a la municipalidad a entender qué pasa. Es opcional.</p>

            <input
              ref={camara}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                handlePhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <input
              ref={galeria}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handlePhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {photo ? (
              <div className="mt-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt="Foto que vas a enviar"
                  className="aspect-[4/3] w-full rounded-2xl border border-white/10 object-cover"
                />
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => camara.current?.click()} className={BOTON_SECUNDARIO}>
                    <RefreshCw aria-hidden="true" className="size-4" /> Otra foto
                  </button>
                  <button type="button" onClick={() => setPhoto(null)} className={BOTON_SECUNDARIO}>
                    Quitar
                  </button>
                </div>
                <AvisoFoto photo={photo} className="mt-3" />
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => camara.current?.click()}
                  className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-sun/50 bg-sun/[0.06] text-sun active:bg-sun/[0.12] focus-ring"
                >
                  <span className="grid size-20 place-items-center rounded-full border-2 border-[#1c1a17] bg-sun text-[#1c1a17] shadow-[3px_3px_0_0_rgba(243,241,237,0.85)]">
                    <Camera aria-hidden="true" className="size-9" />
                  </span>
                  <span className="text-lg font-extrabold">Tomar foto</span>
                </button>
                <button type="button" onClick={() => galeria.current?.click()} className={cn(BOTON_SECUNDARIO, "w-full")}>
                  <ImagePlus aria-hidden="true" className="size-5" /> Elegir de la galería
                </button>
              </div>
            )}
          </section>
        )}

        {/* Paso 2: qué pasa */}
        {paso === 1 && (
          <section aria-labelledby="paso-problema" className="animate-fade">
            <h1 id="paso-problema" className="text-[24px] font-extrabold leading-tight text-white">
              ¿Qué está pasando?
            </h1>
            <p className="mt-1 text-[15px] text-white/60">Elige el tipo y cuéntalo con tus palabras.</p>

            <div role="group" aria-label="Tipo de problema" className="mt-5 grid grid-cols-3 gap-2">
              {ALL_CATEGORIES.map((c) => {
                const Icono = CATEGORIAS[c].icon;
                const on = tipo === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => elegirTipo(c)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-[13px] font-semibold transition-colors focus-ring",
                      on ? "border-sun bg-sun text-[#1c1a17]" : "border-white/12 bg-white/[0.04] text-white/80",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-full",
                        on ? "bg-[#1c1a17] text-sun" : "bg-[#f3f1ed] text-[#1c1a17]",
                      )}
                    >
                      <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
                    </span>
                    {NOMBRE_CORTO[c]}
                  </button>
                );
              })}
            </div>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-sm font-semibold text-white/85">Describe el problema</span>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value.slice(0, MAX_DESCRIPCION));
                  setError(null);
                }}
                rows={4}
                placeholder="Ej.: La vereda está rota frente al colegio y los niños tropiezan al salir."
                className={cn(inputClass, "h-auto resize-none rounded-xl py-3 text-base leading-relaxed")}
              />
            </label>
            <div className="mt-1.5 flex justify-between gap-4 text-[12px] text-white/50">
              <span>Si hay riesgo o está cerca de un colegio, cuéntalo.</span>
              <span className="shrink-0 tabular-nums">
                {description.length}/{MAX_DESCRIPCION}
              </span>
            </div>
            <VistaPrevia categoria={previa} />
          </section>
        )}

        {/* Paso 3: dónde */}
        {paso === 2 && (
          <section aria-labelledby="paso-lugar" className="animate-fade">
            <h1 id="paso-lugar" className="text-[24px] font-extrabold leading-tight text-white">
              ¿Dónde está?
            </h1>
            <p className="mt-1 text-[15px] text-white/60">Usamos tu ubicación para que la cuadrilla llegue sin perderse.</p>

            {/* Estado del GPS */}
            <div
              className={cn(
                "mt-5 flex items-center gap-3 rounded-2xl border px-4 py-3.5",
                coords ? "border-[#4ade80]/30 bg-[#4ade80]/[0.07]" : "border-white/10 bg-white/[0.04]",
              )}
            >
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full",
                  coords ? "bg-[#4ade80] text-[#0f2f25]" : "bg-white/10 text-white/70",
                )}
              >
                {coords ? <Check aria-hidden="true" className="size-5" strokeWidth={3} /> : <LocateFixed aria-hidden="true" className="size-5" />}
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-bold text-white">
                  {geoState === "loading"
                    ? "Buscando tu ubicación…"
                    : coords
                      ? "Ubicación marcada"
                      : geoState === "error"
                        ? "No pudimos usar tu GPS"
                        : "Sin ubicación"}
                </span>
                <span className="block text-[13px] text-white/55">
                  {coords && precision !== null
                    ? `Precisión: ${textoDistancia(precision)}`
                    : geoState === "error"
                      ? "Revisa el permiso de ubicación o escribe una referencia."
                      : "Activa el GPS para marcar el punto exacto."}
                </span>
              </span>
              <button
                type="button"
                onClick={usarMiUbicacion}
                disabled={geoState === "loading"}
                className="shrink-0 rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-white/85 disabled:opacity-50 focus-ring"
              >
                {coords ? "Actualizar" : "Reintentar"}
              </button>
            </div>

            {/* Mapa pequeño: solo para ver (no se arrastra, así no atrapa el scroll) */}
            {coords && (
              <div className="pointer-events-none mt-3 overflow-hidden rounded-2xl border border-white/10" aria-hidden="true">
                <MapaOscuro
                  reportes={reports}
                  punto={puntoMapa}
                  seleccionado={null}
                  onSeleccionar={() => undefined}
                  claseMapa="h-44"
                />
              </div>
            )}

            <label className="mt-5 block">
              <span className="mb-1.5 block text-sm font-semibold text-white/85">
                Referencia {coords && <span className="font-normal text-white/50">(opcional)</span>}
              </span>
              <input
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setError(null);
                }}
                autoComplete="street-address"
                placeholder="Ej.: Av. Nicolás Ayllón 5200, frente al mercado"
                className={cn(inputClass, "h-12 rounded-xl text-base")}
              />
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-sm font-semibold text-white/85">Zona de Ate</span>
              <select value={zone} onChange={(e) => setZone(e.target.value)} className={cn(inputClass, "h-12 rounded-xl text-base")}>
                {zonas.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>

            {/* Resumen antes de enviar */}
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1a1917] p-3">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-white/40">
                  <Camera aria-hidden="true" className="size-6" />
                </span>
              )}
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-bold text-white">{previa ? NOMBRE_CORTO[previa] : "Tu reporte"}</span>
                <span className="line-clamp-2 text-[13px] text-white/60">{description.trim()}</span>
              </span>
            </div>
          </section>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
            {error}
          </p>
        )}
      </main>

      {/* Botones fijos (encima de la barra de pestañas) */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-white/10 bg-[#141311]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-md gap-2.5">
          {paso > 0 && (
            <button type="button" onClick={atras} className={cn(BOTON_SECUNDARIO, "px-4")} aria-label="Paso anterior">
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
          )}
          {paso === 0 && (
            <button type="button" onClick={continuar} className={cn(BOTON_SECUNDARIO, photo ? "hidden" : "flex-1")}>
              Seguir sin foto
            </button>
          )}
          {paso < PASOS.length - 1 ? (
            (paso > 0 || photo) && (
              <button type="button" onClick={continuar} className={cn(BOTON_SOL, "flex-1")}>
                Continuar
              </button>
            )
          ) : (
            <button type="button" onClick={() => void enviar()} disabled={sending} className={cn(BOTON_SOL, "flex-1")}>
              {sending ? "Enviando…" : "Enviar reporte"}
              {!sending && <Send aria-hidden="true" className="size-4" />}
            </button>
          )}
        </div>
      </div>
    </SiteShell>
  );
}

/** Cómo aparecerá el reporte en el mapa: el pin con el ícono de su categoría. */
function VistaPrevia({ categoria }: { categoria: ReportCategory | null }) {
  if (!categoria) return null;
  const Icono = CATEGORIAS[categoria].icon;
  return (
    <div
      aria-live="polite"
      className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#4ade80]">
        <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">
          Así aparecerá en el mapa
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-white">
          <MapPin aria-hidden="true" className="size-3.5 text-sun" /> {NOMBRE_CORTO[categoria]} · {categoria}
        </span>
      </span>
    </div>
  );
}

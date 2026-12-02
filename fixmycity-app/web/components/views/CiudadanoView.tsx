"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Check,
  CircleCheckBig,
  LocateFixed,
  LogIn,
  MapPinned,
  Send,
  Trash2,
} from "lucide-react";
import { ChipsCategoria, NOMBRE_CORTO } from "@/components/ChipsCategoria";
import { DataNotice } from "@/components/DataNotice";
import { FotoDropzone } from "@/components/FotoDropzone";
import { MapaOscuro, textoDistancia } from "@/components/MapaOscuro";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Field, PageHeader, inputClass } from "@/components/ui/kit";
import { AvisoFoto } from "@/components/AvisoFoto";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS } from "@/lib/categorias";
import { classifyReport } from "@/lib/classify";
import { type ReportCategory } from "@/lib/reports";
import { useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";
import { useZones } from "@/lib/zonas";

const LOGIN_HREF = "/login?next=/ciudadano";
const SIGNUP_HREF = "/registro?next=/ciudadano";

// Una foto de celular sin achicar puede pesar 8-10 MB y, convertida a texto (base64),
// supera el límite del body de la API. Se reduce a 1280 px de lado mayor y se comprime
// a JPEG antes de guardarla en el estado.
const FOTO_LADO_MAX = 1280;
const FOTO_CALIDAD = 0.8;

const MIN_DESCRIPCION = 10;
const MAX_DESCRIPCION = 400;

const PASOS = ["Ubicación", "Problema", "Foto y envío"] as const;
const PISTA_PASO = ["Dónde está el problema", "Qué está pasando", "Opcional, pero ayuda mucho"];

// Frase de inicio que pone cada botoncito de tipo en la descripción. Usa las mismas
// palabras que reconoce el clasificador (lib/classify.ts), así la categoría que asigna
// coincide con el botón elegido. El vecino puede editarla o borrarla.
const FRASE_TIPO: Partial<Record<ReportCategory, string>> = {
  Bache: "Hay un bache en la pista ",
  Vereda: "La vereda está rota ",
  Escalón: "La escalera está dañada ",
  Alumbrado: "El poste de luz está apagado ",
  Basura: "Hay basura acumulada ",
  "Fuga de agua": "Hay una fuga de agua ",
};
const FRASES = Object.values(FRASE_TIPO).map((f) => f.trim());

// Botón principal del panel oscuro: amarillo de la marca, como en el inicio.
const BOTON_SOL = "bg-sun text-[#1c1a17] shadow-none hover:bg-[#ffd04d] focus-visible:ring-sun/40";

export function CiudadanoView() {
  const { reports, createReport, mode } = useReports();
  const { session, isVecino, isAdmin } = useAuth();
  const zonas = useZones();

  const [paso, setPaso] = useState(0);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("Ate Centro");
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  // Precisión del GPS en metros: solo para mostrarla en el mapa (no se envía).
  const [precision, setPrecision] = useState<number | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ id: string; code: string } | null>(null);
  const [errorPaso, setErrorPaso] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  // Reporte elegido en el mapa (solo para mostrar su tarjeta; no afecta el envío).
  const [enMapa, setEnMapa] = useState<string | null>(null);
  // Tipo elegido con los botoncitos: filtra los pines del mapa (no se envía al backend).
  const [tipo, setTipo] = useState<ReportCategory | null>(null);
  // Vista previa de la categoría que el clasificador le pondrá al reporte.
  const [previa, setPrevia] = useState<ReportCategory | null>(null);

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

  const enElMapa = useMemo(
    () => (tipo ? reports.filter((r) => r.category === tipo) : reports),
    [reports, tipo],
  );
  const creado = sent ? reports.find((r) => r.id === sent.id) : undefined;
  // Punto para el mapa (memorizado: si cambiara en cada render, el mapa se movería solo).
  const puntoMapa = useMemo(
    () => (coords ? { ...coords, precision: precision ?? undefined } : null),
    [coords, precision],
  );

  function elegirTipo(c: ReportCategory | null) {
    setTipo(c);
    setEnMapa(null);
    if (!c) return;
    const frase = FRASE_TIPO[c];
    // Solo se escribe la frase si la descripción está vacía o tiene otra frase sin editar.
    if (frase && (!description.trim() || FRASES.includes(description.trim()))) {
      setDescription(frase);
      setErrorPaso(null);
    }
  }

  const needsAccount = mode === "api" && !isVecino;

  // Con la API conectada y sesión de vecino, la lista muestra solo sus reportes.
  const propios = mode === "api" && isVecino && session ? session.user.id : null;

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
      // Si la imagen no se puede procesar (formato raro, etc.), se manda tal cual llegó.
      img.onerror = () => setPhoto(original);
      img.src = original;
    };
    reader.readAsDataURL(file);
  }

  function useMyLocation() {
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
        setErrorPaso(null);
        if (!address.trim()) {
          setAddress(
            `Punto GPS ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
          );
        }
      },
      () => setGeoState("error"),
      // maximumAge: 0 pide una posición nueva (no una guardada de antes).
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  }

  function validar(p: number): string | null {
    if (p === 0 && !address.trim() && !coords) {
      return "Escribe una dirección o usa tu ubicación para marcar el punto.";
    }
    if (p === 1 && description.trim().length < MIN_DESCRIPCION) {
      return `Cuéntanos un poco más: al menos ${MIN_DESCRIPCION} caracteres.`;
    }
    return null;
  }

  function avanzar() {
    const problema = validar(paso);
    setErrorPaso(problema);
    if (!problema) setPaso((p) => Math.min(p + 1, PASOS.length - 1));
  }

  function irA(destino: number) {
    if (destino < paso) {
      setErrorPaso(null);
      setPaso(destino);
    }
  }

  async function enviar() {
    if (sending) return;
    const problema = validar(0) ?? validar(1);
    if (problema) {
      setFormError(problema);
      return;
    }
    if (needsAccount) {
      setFormError(
        isAdmin
          ? "Las cuentas municipales no pueden crear reportes. Usa una cuenta de vecino."
          : "Para enviar tu reporte, inicia sesión con tu cuenta de vecino.",
      );
      return;
    }
    setFormError(null);
    setSending(true);
    try {
      const created = await createReport({ description, address, zone, coords, photo });
      setSent({ id: created.id, code: created.code });
      setDescription("");
      setAddress("");
      setPhoto(null);
      setCoords(null);
      setPrecision(null);
      setPaso(0);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo enviar el reporte. Inténtalo de nuevo.",
      );
    } finally {
      setSending(false);
    }
  }

  // Contenido de cada paso (se muestra desplegado dentro de la línea de pasos).
  const contenidoPaso: ReactNode[] = [
    <div key="ubicacion" className="space-y-4">
      <Field
        id="direccion"
        label="Dirección o referencia"
        hint="Por ejemplo: Av. Nicolás Ayllón 5200, frente al mercado."
      >
        <input
          id="direccion"
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            setErrorPaso(null);
          }}
          autoComplete="street-address"
          placeholder="Calle, avenida o referencia"
          className={inputClass}
        />
      </Field>
      <Field id="zona" label="Zona de Ate">
        <select
          id="zona"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
          className={inputClass}
        >
          {zonas.map((z) => (
            <option key={z.id} value={z.name}>
              {z.name}
            </option>
          ))}
        </select>
      </Field>
      <div>
        <Button
          type="button"
          variant="outline"
          onClick={useMyLocation}
          disabled={geoState === "loading"}
          className="w-full"
        >
          <LocateFixed aria-hidden="true" />
          {geoState === "loading"
            ? "Ubicando…"
            : coords
              ? "Actualizar mi ubicación"
              : "Usar mi ubicación"}
        </Button>
        {coords && geoState !== "error" && (
          <div className="mt-2 space-y-1 text-[13px]">
            <p className="flex items-center gap-2 text-ok">
              <span className="size-2 shrink-0 rounded-full bg-[#ff7a2f]" />
              Punto marcado en el mapa: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
            {precision !== null && (
              <p className={precision > 300 ? "text-warn" : "text-fg-subtle"}>
                {precision > 300
                  ? `Ubicación aproximada (margen de ${textoDistancia(precision)}). En computadora el GPS es menos exacto; en el celular sale preciso. Revisa el punto o escribe la dirección.`
                  : `Precisión del GPS: ${textoDistancia(precision)}.`}
              </p>
            )}
          </div>
        )}
        {geoState === "error" && (
          <p role="alert" className="mt-2 text-[13px] text-warn">
            No pudimos obtener tu GPS. Revisa el permiso de ubicación o escribe la dirección.
          </p>
        )}
      </div>
    </div>,

    <div key="problema" className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-fg">¿Qué tipo de problema es?</p>
        <p className="mt-0.5 text-[13px] text-fg-subtle">
          Toca uno para empezar la descripción y ver en el mapa los que ya se reportaron.
        </p>
        <ChipsCategoria
          valor={tipo}
          onCambiar={elegirTipo}
          conTodos={false}
          etiqueta="Tipo de problema"
          className="mt-2.5"
        />
      </div>
      <Field
        id="descripcion"
        label="Describe el problema"
        hint="Menciona si hay riesgo, si está cerca de un colegio, hospital o paradero, y qué tan grande es el daño."
      >
        <textarea
          id="descripcion"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value.slice(0, MAX_DESCRIPCION));
            setErrorPaso(null);
          }}
          rows={5}
          placeholder="Ej.: La vereda está rota frente al colegio y los niños tropiezan al salir."
          className={cn(inputClass, "h-auto resize-none py-3 leading-relaxed")}
        />
      </Field>
      <div className="flex items-start justify-between gap-4 text-[13px] text-fg-subtle">
        <p>La categoría y la urgencia se sugieren a partir de este texto.</p>
        <span className="shrink-0 tabular-nums">
          {description.length}/{MAX_DESCRIPCION}
        </span>
      </div>
      <VistaPrevia categoria={previa} />
    </div>,

    <div key="foto">
      {photo ? (
        <div className="relative overflow-hidden rounded-xl border border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt="Vista previa de la foto que adjuntaste"
            className="aspect-video w-full object-cover"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setPhoto(null)}
            className="absolute right-2 top-2 shadow-card"
          >
            <Trash2 aria-hidden="true" /> Quitar
          </Button>
        </div>
      ) : (
        <FotoDropzone onFile={handlePhoto} />
      )}
      <AvisoFoto photo={photo} className="mt-2" />
    </div>,
  ];

  // Resumen de los pasos ya completados (lo que el vecino escribió).
  const resumenPaso = [
    `${address.trim() || "Punto GPS marcado"} · ${zone}`,
    description.trim(),
    photo ? "Foto adjunta" : "Sin foto",
  ];

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-6xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader
          eyebrow="Vecinos de Ate"
          title="Reportar un problema"
          description="Tres pasos cortos. Al terminar recibes un código para seguir tu caso."
        />

        <DataNotice />

        {needsAccount && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sun/30 bg-sun/[0.07] px-4 py-3.5 text-sm text-white/85">
            <span>
              {isAdmin
                ? "Estás con una cuenta municipal. Para enviar reportes, ingresa con una cuenta de vecino."
                : "Puedes llenar el reporte ahora; para enviarlo necesitas una cuenta de vecino."}
            </span>
            {!isAdmin && (
              <span className="flex flex-wrap gap-2">
                <Button asChild size="sm" className={BOTON_SOL}>
                  <Link href={LOGIN_HREF}>
                    <LogIn aria-hidden="true" /> Iniciar sesión
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={SIGNUP_HREF}>Crear cuenta</Link>
                </Button>
              </span>
            )}
          </div>
        )}

        {/* Ventana del reporte: panel de pasos a la izquierda y mapa oscuro a la derecha. */}
        <section
          aria-label="Nuevo reporte"
          className="zona-oscura overflow-hidden rounded-[28px] border border-white/10 bg-[#121110] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]"
        >
          <div className="flex flex-col-reverse md:h-[660px] md:flex-row">
            {/* Panel */}
            <div className="flex min-h-0 flex-col bg-[#161513] md:w-[400px] md:shrink-0 md:border-r md:border-white/10">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-sun text-[#1c1a17]">
                    <MapPinned aria-hidden="true" className="size-[18px]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-white">Nuevo reporte</p>
                    <p className="text-xs text-fg-subtle">Ate · Lima</p>
                  </div>
                </div>
                {!sent && (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-fg-muted">
                    Paso {paso + 1} de {PASOS.length}
                  </span>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 [scrollbar-color:rgb(255_255_255_/_0.18)_transparent] [scrollbar-width:thin]">
                {sent ? (
                  <div className="animate-rise py-6 text-center" aria-live="polite">
                    <span className="mx-auto grid size-16 place-items-center rounded-full bg-ok-soft text-ok">
                      <CircleCheckBig aria-hidden="true" className="size-8" />
                    </span>
                    <h2 className="mt-5 text-2xl font-extrabold text-white">Reporte enviado</h2>
                    <p className="mt-2 text-[15px] text-fg-muted">Guarda tu código de expediente:</p>
                    <p className="mx-auto mt-3 w-fit rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 font-mono text-xl font-bold tracking-wider text-sun">
                      {sent.code}
                    </p>
                    {creado && (
                      <div className="mx-auto mt-4 w-fit">
                        <VistaPrevia categoria={creado.category} hecho />
                      </div>
                    )}
                    <div className="mt-7 flex flex-col gap-2.5">
                      <Button asChild size="lg" className={BOTON_SOL}>
                        <Link href={`/reporte/${sent.id}`}>Ver seguimiento</Link>
                      </Button>
                      <Button size="lg" variant="outline" onClick={() => setSent(null)}>
                        Hacer otro reporte
                      </Button>
                    </div>
                  </div>
                ) : (
                  <ol aria-label="Pasos del reporte">
                    {PASOS.map((nombre, i) => {
                      const hecho = i < paso;
                      const actual = i === paso;
                      const ultimo = i === PASOS.length - 1;
                      return (
                        <li key={nombre} className="grid grid-cols-[2rem_1fr] gap-x-3.5">
                          {/* Círculo y línea que une los pasos */}
                          <div aria-hidden="true" className="flex flex-col items-center">
                            <span
                              className={cn(
                                "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-300",
                                actual
                                  ? "bg-sun text-[#1c1a17] ring-4 ring-sun/20"
                                  : hecho
                                    ? "bg-[#4ade80] text-[#0f2f25]"
                                    : "text-fg-subtle ring-1 ring-white/15",
                              )}
                            >
                              {hecho ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                            </span>
                            {!ultimo && (
                              <span
                                className={cn(
                                  "mt-1.5 min-h-5 w-0.5 flex-1 rounded-full transition-colors duration-300",
                                  hecho ? "bg-[#4ade80]/70" : "bg-white/10",
                                )}
                              />
                            )}
                          </div>

                          <div className={cn("min-w-0", !ultimo && "pb-6")}>
                            <button
                              type="button"
                              onClick={() => irA(i)}
                              disabled={!hecho}
                              aria-current={actual ? "step" : undefined}
                              className={cn(
                                "flex min-h-8 w-full items-center justify-between gap-2 rounded text-left text-[15px] font-semibold focus-ring",
                                actual ? "text-white" : hecho ? "text-fg-muted hover:text-white" : "text-fg-subtle",
                              )}
                            >
                              {nombre}
                              {hecho && <span className="text-xs font-semibold text-sun">Editar</span>}
                            </button>

                            {actual ? (
                              <div key={paso} className="mt-3 animate-fade">
                                {contenidoPaso[i]}
                                {(errorPaso || formError) && (
                                  <p
                                    role="alert"
                                    className="mt-4 rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad"
                                  >
                                    {errorPaso ?? formError}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p
                                className={cn(
                                  "mt-0.5 text-[13px]",
                                  hecho ? "line-clamp-2 whitespace-pre-line text-fg-muted" : "text-fg-subtle",
                                )}
                              >
                                {hecho ? resumenPaso[i] : PISTA_PASO[i]}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {!sent && (
                <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                  {paso > 0 ? (
                    <Button type="button" variant="ghost" onClick={() => irA(paso - 1)}>
                      Atrás
                    </Button>
                  ) : (
                    <span />
                  )}
                  {paso < PASOS.length - 1 ? (
                    <Button type="button" size="lg" onClick={avanzar} className={BOTON_SOL}>
                      Continuar
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="lg"
                      onClick={() => void enviar()}
                      disabled={sending}
                      className={BOTON_SOL}
                    >
                      {sending ? "Enviando…" : "Enviar reporte"}
                      {!sending && <Send aria-hidden="true" />}
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Mapa */}
            <MapaOscuro
              reportes={enElMapa}
              punto={puntoMapa}
              seleccionado={enMapa}
              onSeleccionar={setEnMapa}
              className="md:min-w-0 md:flex-1"
              claseMapa="h-96 md:h-auto md:flex-1"
              lado="md"
              idPropio={propios}
              pie={<ChipsCategoria valor={tipo} onCambiar={elegirTipo} soloIconos />}
            />
          </div>
        </section>

      </main>
    </SiteShell>
  );
}

/** Cómo aparecerá el reporte en el mapa: el pin con el ícono de su categoría. */
function VistaPrevia({ categoria, hecho = false }: { categoria: ReportCategory | null; hecho?: boolean }) {
  if (!categoria) {
    return (
      <p className="rounded-xl border border-dashed border-white/12 px-3.5 py-3 text-[13px] text-fg-subtle">
        Cuando describas el problema verás aquí cómo aparecerá en el mapa.
      </p>
    );
  }
  const Icono = CATEGORIAS[categoria].icon;
  return (
    <div
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#4ade80]">
        <Icono aria-hidden="true" className="size-5" strokeWidth={2.2} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">
          {hecho ? "Se clasificó como" : "Así aparecerá en el mapa"}
        </span>
        <span className="mt-0.5 block text-sm font-bold text-white">
          {NOMBRE_CORTO[categoria]} · {categoria}
        </span>
      </span>
    </div>
  );
}

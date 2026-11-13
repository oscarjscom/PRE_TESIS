"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheckBig,
  Inbox,
  LocateFixed,
  LogIn,
  MapPinned,
  Send,
  Trash2,
} from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { FotoDropzone } from "@/components/FotoDropzone";
import { LocationPreviewMap } from "@/components/LocationPreviewMap";
import { ReportPhoto } from "@/components/ReportPhoto";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import {
  Callout,
  EmptyState,
  Field,
  PageHeader,
  StatusBadge,
  cardClass,
  inputClass,
} from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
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
  const [geoState, setGeoState] = useState<"idle" | "loading" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ id: string; code: string } | null>(null);
  const [errorPaso, setErrorPaso] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const needsAccount = mode === "api" && !isVecino;

  // Con la API conectada y sesión de vecino, la lista muestra solo sus reportes.
  const propios = mode === "api" && isVecino && session ? session.user.id : null;
  const lista = useMemo(
    () => (propios ? reports.filter((r) => r.reporterId === propios) : reports).slice(0, 6),
    [propios, reports],
  );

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
        setGeoState("idle");
        setErrorPaso(null);
        if (!address.trim()) {
          setAddress(
            `Punto GPS ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
          );
        }
      },
      () => setGeoState("error"),
      { enableHighAccuracy: true, timeout: 10_000 },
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
      setPaso(0);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo enviar el reporte. Inténtalo de nuevo.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-5xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader
          eyebrow="Vecinos de Ate"
          title="Reportar un problema"
          description="Tres pasos cortos. Al terminar recibes un código para seguir tu caso."
        />

        <DataNotice />

        {needsAccount && (
          <Callout tone="brand" className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span>
              {isAdmin
                ? "Estás con una cuenta municipal. Para enviar reportes, ingresa con una cuenta de vecino."
                : "Puedes llenar el reporte ahora; para enviarlo necesitas una cuenta de vecino."}
            </span>
            {!isAdmin && (
              <span className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href={LOGIN_HREF}>
                    <LogIn aria-hidden="true" /> Iniciar sesión
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={SIGNUP_HREF}>Crear cuenta</Link>
                </Button>
              </span>
            )}
          </Callout>
        )}

        {sent ? (
          <section className={cn(cardClass, "animate-rise px-6 py-12 text-center")} aria-live="polite">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-ok-soft text-ok">
              <CircleCheckBig aria-hidden="true" className="size-8" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold">Reporte enviado</h2>
            <p className="mt-2 text-[15px] text-fg-muted">Guarda tu código de expediente:</p>
            <p className="mx-auto mt-3 w-fit rounded-xl bg-surface-2 px-5 py-2.5 font-mono text-xl font-bold tracking-wider">
              {sent.code}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href={`/reporte/${sent.id}`}>
                  Ver seguimiento <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" onClick={() => setSent(null)}>
                Hacer otro reporte
              </Button>
            </div>
          </section>
        ) : (
          <section className={cn(cardClass, "overflow-hidden")} aria-label="Nuevo reporte">
            {/* Indicador de pasos */}
            <ol className="grid grid-cols-3 border-b border-line bg-surface-2/60">
              {PASOS.map((nombre, i) => {
                const hecho = i < paso;
                const actual = i === paso;
                return (
                  <li key={nombre}>
                    <button
                      type="button"
                      onClick={() => irA(i)}
                      disabled={!hecho}
                      aria-current={actual ? "step" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2.5 px-3 py-3.5 text-left text-sm font-semibold transition-colors focus-ring sm:px-5",
                        actual ? "text-fg" : hecho ? "cursor-pointer text-fg-muted hover:text-fg" : "text-fg-subtle",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors",
                          actual
                            ? "bg-brand-solid text-white"
                            : hecho
                              ? "bg-ok-soft text-ok"
                              : "bg-surface text-fg-subtle ring-1 ring-line-strong",
                        )}
                      >
                        {hecho ? <Check aria-hidden="true" className="size-4" /> : i + 1}
                      </span>
                      <span className="hidden truncate sm:inline">{nombre}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div key={paso} className="animate-fade p-5 sm:p-7">
              {paso === 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-5">
                    <h2 className="text-xl font-bold">¿Dónde está el problema?</h2>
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
                      >
                        <LocateFixed aria-hidden="true" />
                        {geoState === "loading"
                          ? "Ubicando…"
                          : coords
                            ? "Actualizar mi ubicación"
                            : "Usar mi ubicación"}
                      </Button>
                      {geoState === "error" && (
                        <p role="alert" className="mt-2 text-[13px] text-warn">
                          No pudimos obtener tu GPS. Revisa el permiso de ubicación o escribe la
                          dirección.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="relative min-h-64 overflow-hidden rounded-xl border border-line bg-surface-2">
                    {coords ? (
                      <>
                        <div className="absolute inset-0">
                          <LocationPreviewMap lat={coords.lat} lng={coords.lng} />
                        </div>
                        <span className="pointer-events-none absolute bottom-2 left-2 z-[500] rounded-lg bg-navy/85 px-2.5 py-1 text-xs font-medium text-white">
                          {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                        </span>
                      </>
                    ) : (
                      <div className="absolute inset-0 grid place-items-center p-6 text-center">
                        <div>
                          <MapPinned aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
                          <p className="mt-3 text-sm font-semibold text-fg-muted">
                            Aquí verás el punto en el mapa
                          </p>
                          <p className="mt-1 text-[13px] text-fg-subtle">
                            Toca «Usar mi ubicación» para marcarlo.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {paso === 1 && (
                <div className="mx-auto max-w-2xl space-y-5">
                  <h2 className="text-xl font-bold">¿Qué está pasando?</h2>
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
                </div>
              )}

              {paso === 2 && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h2 className="text-xl font-bold">Agrega una foto</h2>
                    <p className="mt-1 text-sm text-fg-muted">
                      Es opcional, pero ayuda al personal a entender el problema.
                    </p>
                    <div className="mt-4">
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
                    </div>
                  </div>

                  <div className="rounded-xl bg-surface-2 p-5">
                    <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-fg-subtle">
                      Revisa tu reporte
                    </h3>
                    <dl className="mt-4 space-y-4 text-sm">
                      <div>
                        <dt className="text-fg-subtle">Ubicación</dt>
                        <dd className="mt-0.5 font-semibold">{address.trim() || "Punto GPS marcado"}</dd>
                        <dd className="text-fg-muted">{zone}</dd>
                      </div>
                      <div>
                        <dt className="text-fg-subtle">Descripción</dt>
                        <dd className="mt-0.5 whitespace-pre-line leading-relaxed">{description.trim()}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}

              {(errorPaso || formError) && (
                <p role="alert" className="mt-5 rounded-lg bg-bad-soft px-3.5 py-2.5 text-sm font-medium text-bad">
                  {errorPaso ?? formError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-7">
              {paso > 0 ? (
                <Button type="button" variant="ghost" onClick={() => irA(paso - 1)}>
                  <ArrowLeft aria-hidden="true" /> Atrás
                </Button>
              ) : (
                <span />
              )}
              {paso < PASOS.length - 1 ? (
                <Button type="button" size="lg" onClick={avanzar}>
                  Continuar <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Button type="button" size="lg" onClick={() => void enviar()} disabled={sending}>
                  {sending ? "Enviando…" : "Enviar reporte"}
                  {!sending && <Send aria-hidden="true" />}
                </Button>
              )}
            </div>
          </section>
        )}

        {/* Reportes */}
        <section className="mt-12" aria-labelledby="mis-reportes">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 id="mis-reportes" className="text-xl font-bold">
                {propios ? "Mis reportes" : "Reportes recientes de Ate"}
              </h2>
              <p className="mt-0.5 text-sm text-fg-muted">
                {propios
                  ? "Toca uno para ver su seguimiento."
                  : "Revisa si tu problema ya fue reportado."}
              </p>
            </div>
            <Link
              href="/reportes"
              className="shrink-0 rounded text-sm font-semibold text-brand underline-offset-4 hover:underline focus-ring"
            >
              Ver mapa
            </Link>
          </div>
          {lista.length === 0 ? (
            <EmptyState icon={Inbox} title={mode === "cargando" ? "Cargando reportes…" : "Aún no hay reportes"}>
              {mode !== "cargando" && "Tu primer reporte aparecerá aquí."}
            </EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {lista.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/reporte/${r.id}`}
                    className={cn(
                      cardClass,
                      "flex items-center gap-3.5 p-3.5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand focus-ring",
                    )}
                  >
                    <ReportPhoto report={r} className="size-14 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{r.address}</p>
                      <p className="mt-0.5 truncate text-xs text-fg-subtle">
                        {r.code} · {r.category} · {r.timeAgo}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </SiteShell>
  );
}

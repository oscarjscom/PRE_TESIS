"use client";

import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Camera, CheckCircle2, LocateFixed, LogIn, LogOut, MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { ReportPhoto } from "@/components/ReportPhoto";
import { useAuth } from "@/lib/auth";
import { useReports } from "@/lib/reports-store";
import { ATE_ZONES, type AteZone, type ReportStatus } from "@/lib/reports";

const statusStyle: Record<ReportStatus, string> = {
  Recibido: "bg-signal/10 text-signal-strong",
  "En proceso": "bg-steel/10 text-steel",
  Resuelto: "bg-safe/10 text-safe",
  Vencido: "bg-destructive/10 text-destructive",
};

const LOGIN_HREF = "/login?next=/ciudadano";
const SIGNUP_HREF = "/registro?next=/ciudadano";

export function CiudadanoView() {
  const { reports, createReport, mode } = useReports();
  const { session, isVecino, isAdmin, logout } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState<AteZone>("Ate Centro");
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ id: string; code: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const needsAccount = mode === "api" && !isVecino;

  function handlePhoto(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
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
        setFormError(null);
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!description.trim() || sending) return;
    if (!address.trim() && !coords) {
      setFormError("Indica una dirección o comparte tu ubicación GPS dentro de Ate.");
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
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo enviar el reporte. Inténtalo de nuevo.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="relative isolate min-h-screen bg-paper text-ink">
      <Backdrop word="VECINO" accent={0} shapes={6} />
      <AppNav
        label="Vista ciudadano"
        links={[
          { name: "Notificaciones", href: "/notificaciones" },
          { name: "Mi perfil", href: "/perfil" },
          { name: "Mapa público", href: "/reportes" },
        ]}
        actions={[
          ...(session
            ? [{ name: "Salir", icon: LogOut, onClick: logout }]
            : mode === "api"
              ? [{ name: "Ingresar", icon: LogIn, href: LOGIN_HREF }]
              : []),
          { name: "Municipalidad", icon: ArrowRight, href: "/municipalidad" },
        ]}
      />

      <main className="page-content px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <div className="mb-12 flex items-end justify-between gap-6 border-b-2 border-ink pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-strong">(01)</span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">Vista</p>
              <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
                Ciudadano
              </h1>
            </div>
          </div>
          <p className="hidden max-w-[32ch] text-sm text-pretty text-ink/65 md:block">
            Cuéntanos qué ocurre en tu zona de Ate y consulta el estado de tus reportes.
          </p>
        </div>

        <DataNotice />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="relative rounded-lg bg-ink p-5 text-paper shadow-document md:p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/75">
                  Nuevo reporte · Distrito de Ate
                </p>
                <span className="font-mono text-[10px] text-signal-light">~1 min</span>
              </div>

              {needsAccount && (
                <div className="mb-5 rounded-md border border-signal-light/40 bg-signal/10 p-4 text-sm text-paper/85">
                  {isAdmin ? (
                    <p>
                      Estás con una cuenta municipal. Para enviar reportes, ingresa con una cuenta
                      de vecino.
                    </p>
                  ) : (
                    <>
                      <p>Para enviar un reporte necesitas una cuenta de vecino.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild size="sm" className="font-bold">
                          <Link href={LOGIN_HREF}>
                            <LogIn aria-hidden="true" /> Iniciar sesión
                          </Link>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                        >
                          <Link href={SIGNUP_HREF}>Crear cuenta</Link>
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                  <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                    Dirección o referencia
                  </span>
                  <input
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="Av. Independencia 1250"
                    className="w-full bg-transparent text-sm font-bold text-paper outline-none placeholder:text-paper/60"
                  />
                  <span className="mt-1 block font-mono text-[9px] text-paper/70">
                    Usa una dirección de Ate o marca el GPS.
                  </span>
                </label>
                <label className="rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                  <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                    Zona dentro de Ate
                  </span>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value as AteZone)}
                    className="w-full bg-transparent text-sm font-bold text-paper outline-none"
                  >
                    {ATE_ZONES.map((z) => (
                      <option key={z} value={z} className="bg-ink">
                        {z}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mb-5 rounded-md border border-paper/15 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                      01 · Ubicación
                    </p>
                    <p className="mt-1 font-mono text-xs text-paper/80">
                      {coords
                        ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
                        : geoState === "error"
                          ? "No pudimos obtener tu GPS · usa la dirección"
                          : "Sin punto marcado"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={useMyLocation}
                    variant="outline"
                    size="sm"
                    className="border-signal-light bg-transparent font-mono text-[10px] uppercase text-signal-light hover:bg-signal/20 hover:text-signal-light"
                  >
                    <LocateFixed aria-hidden="true" />
                    {geoState === "loading" ? "Ubicando…" : "Usar mi ubicación"}
                  </Button>
                </div>
                {coords && (
                  <div className="relative mt-3 h-28 overflow-hidden rounded-md bg-steel/40">
                    <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-paper)_1px,transparent_1px),linear-gradient(90deg,var(--color-paper)_1px,transparent_1px)] [background-size:24px_24px]" />
                    <MapPin
                      aria-label="Punto marcado"
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-signal drop-shadow-md"
                      size={26}
                    />
                    <span className="absolute bottom-2 left-2 font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                      Punto GPS · confirma que esté dentro de Ate
                    </span>
                  </div>
                )}
              </div>

              <label className="mb-5 block rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                  02 · ¿Qué está pasando?
                </span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  required
                  placeholder="Ej.: La vereda está rota frente al colegio y dificulta el paso."
                  className="w-full resize-none bg-transparent text-sm font-semibold text-paper outline-none placeholder:text-paper/60"
                />
                <span className="mt-1 block font-mono text-[9px] text-paper/75">
                  La sugerencia de categoría y urgencia se basa en el texto; no analiza la foto.
                </span>
              </label>

              <div className="mb-5">
                <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.15em] text-paper/75">
                  03 · Foto del problema
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                  className="hidden"
                />
                {photo ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt="Vista previa de la foto de evidencia que adjuntaste"
                      className="aspect-[16/9] w-full rounded-md object-cover outline-1 -outline-offset-1 outline-paper/10"
                    />
                    <Button
                      type="button"
                      onClick={() => {
                        setPhoto(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      size="icon"
                      variant="ghost"
                      aria-label="Quitar foto"
                      className="absolute right-2 top-2 bg-ink/80 text-paper hover:bg-ink hover:text-paper"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                    <span className="absolute bottom-2 left-2 rounded-sm bg-ink/70 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.15em] text-paper/70">
                      Evidencia adjunta
                    </span>
                  </div>
                ) : (
                  <Button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    variant="ghost"
                    className="flex aspect-[16/9] h-auto w-full flex-col items-center justify-center gap-2 whitespace-normal rounded-md border-2 border-dashed border-paper/25 bg-paper/[0.03] text-paper hover:border-signal hover:bg-paper/5 hover:text-paper"
                  >
                    <Camera aria-hidden="true" className="size-7 text-signal" />
                    <span className="font-display text-2xl text-paper">FOTO</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-paper/75">
                      Toma o sube una imagen del problema
                    </span>
                  </Button>
                )}
                {mode === "api" && (
                  <p className="mt-2 font-mono text-[9px] text-paper/70">
                    La foto se guarda junto con el reporte; todavía no hay un servicio de
                    almacenamiento de imágenes dedicado.
                  </p>
                )}
              </div>

              <Button type="submit" disabled={sending} size="lg" className="h-12 w-full font-bold">
                {sending ? "Preparando tu reporte…" : "Enviar reporte"}
                {!sending && <ArrowRight aria-hidden="true" />}
              </Button>

              {formError && (
                <p
                  role="alert"
                  className="mt-3 rounded-md border border-danger-light/50 bg-destructive/15 px-3 py-2 text-sm text-paper"
                >
                  {formError}
                </p>
              )}

              {sent && !sending && (
                <Button
                  type="button"
                  onClick={() => router.push(`/reporte/${sent.id}`)}
                  variant="outline"
                  className="mt-3 w-full border-paper/25 bg-transparent font-mono text-[10px] uppercase text-paper hover:border-signal hover:bg-transparent hover:text-signal"
                >
                  <CheckCircle2 aria-hidden="true" /> {sent.code} creado · Ver detalle
                </Button>
              )}
            </form>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/65">
                  Expedientes de Ate
                </p>
                <p className="mt-1 text-[11px] text-ink/60">
                  {mode === "api"
                    ? "Reportes registrados en el sistema."
                    : "Registros referenciales; los envíos nuevos se guardan en esta sesión."}
                </p>
              </div>
              <span className="font-mono text-[10px] text-ink/65">{reports.length} reportes</span>
            </div>
            <div className="space-y-3">
              {reports.map((r) => (
                <Link
                  key={r.id}
                  href={`/reporte/${r.id}`}
                  className="flex items-center justify-between gap-3 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <ReportPhoto report={r} className="report-photo--thumb" compact />
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-ink/65">
                        {r.code} · {r.category}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold">{r.address}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink/65">{r.timeAgo}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${statusStyle[r.status]}`}
                  >
                    {r.status}
                  </span>
                </Link>
              ))}
              {reports.length === 0 && (
                <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 py-16 text-center text-ink/65">
                  <Camera aria-hidden="true" size={32} />
                  <p className="mt-3 font-bold text-ink">
                    {mode === "cargando" ? "Cargando reportes…" : "Aún no hay reportes"}
                  </p>
                  {mode !== "cargando" && (
                    <p className="mt-1 text-sm">Tu primer reporte del distrito aparecerá aquí.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

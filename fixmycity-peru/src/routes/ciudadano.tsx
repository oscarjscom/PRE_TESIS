import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Camera, CheckCircle2, LocateFixed, MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { classifyReport } from "@/lib/classify";
import { formatStamp, useReports } from "@/lib/reports-store";
import type { Report, ReportStatus } from "@/lib/reports";
import potholeImg from "@/assets/pothole.jpg";

export const Route = createFileRoute("/ciudadano")({
  head: () => ({
    meta: [
      { title: "Vista Ciudadano — FixMyCity Ate" },
      {
        name: "description",
        content:
          "Reporta baches, basura y alumbrado en Ate, Lima. Adjunta foto, marca tu ubicación y sigue el estado de tu expediente.",
      },
      { property: "og:title", content: "Vista Ciudadano — FixMyCity Ate" },
      {
        property: "og:description",
        content: "Describe el problema, sube la foto, marca el punto y sigue el estado de tu aviso.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CiudadanoPage,
});

const statusStyle: Record<ReportStatus, string> = {
  "Recibido": "bg-signal/10 text-signal",
  "En proceso": "bg-steel/10 text-steel",
  "Resuelto": "bg-safe/10 text-safe",
  "Vencido": "bg-destructive/10 text-destructive",
};

const zones = ["Ate Centro", "Ate Norte", "Ate Sur", "Huaycán", "Santa Clara"];

function CiudadanoPage() {
  const { reports, addReport } = useReports();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState("Ate Centro");
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "error">("idle");
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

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
    setSending(true);
    const result = await classifyReport(description.trim());
    const id = `EXP-${1241 + reports.length}`;
    const stamp = formatStamp(new Date());
    const next: Report = {
      id,
      category: result.categoria,
      address: address.trim() || "Sin dirección indicada",
      zone,
      status: "Recibido",
      timeAgo: "ahora",
      reporter: "Tú",
      date: stamp.split(" · ")[0] ?? stamp,
      description: description.trim(),
      ...(photo ? { photoUrl: photo } : {}),
      ...(coords ? { coords } : {}),
      urgency: result.urgencia,
      priority: result.urgencia,
      reasoning: result.razonamiento,
      criteria: result.criterios,
      aiCategory: result.categoria,
      aiUrgency: result.urgencia,
      history: [{ status: "Recibido", date: stamp }],
    };
    addReport(next);
    setSentId(id);
    setSending(false);
    setDescription("");
    setAddress("");
    setPhoto(null);
    setCoords(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <nav className="flex min-h-16 items-center justify-between gap-3 border-b-2 border-ink px-4 py-3 sm:px-8 md:px-10">
        <Link to="/" className="flex items-center gap-3 focus-ring">
          <span className="grid size-8 place-items-center rounded-full border-2 border-signal font-display text-sm text-signal">
            A
          </span>
          <span className="text-lg font-black tracking-tight">FixMyCity</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50 sm:inline">
            Vista Ciudadano
          </span>
          <Button asChild variant="outline" size="sm">
            <Link to="/reportes">Mapa público</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/municipalidad">Municipalidad <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </nav>

      <main className="px-4 py-10 sm:px-8 md:px-10 md:py-12">
        <div className="mb-12 flex items-end justify-between gap-6 border-b-2 border-ink pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal">(01)</span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/50">Vista</p>
              <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
                Ciudadano
              </h1>
            </div>
          </div>
          <p className="hidden max-w-[32ch] text-sm text-pretty text-ink/60 md:block">
            Cuenta qué pasó: la categoría se asigna sola. Sube tu foto, marca el punto y listo.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="relative rounded-lg bg-ink p-5 text-paper shadow-document md:p-8"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/50">
                  Nueva denuncia · Formulario rápido
                </p>
                <span className="font-mono text-[10px] text-signal">~1 min</span>
              </div>

                <label className="mb-5 block rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/40">
                  ¿Qué está pasando?
                </span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  required
                  placeholder="Ej.: Hay un bache enorme frente al colegio y ya se cayó una moto."
                   className="w-full resize-none bg-transparent text-sm font-semibold text-paper outline-none placeholder:text-paper/40"
                />
                <span className="mt-1 block font-mono text-[9px] text-paper/35">
                  La categoría y la urgencia se clasifican automáticamente.
                </span>
              </label>

              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                  <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/40">
                    Dirección (editable)
                  </span>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Av. Independencia 1250"
                    className="w-full bg-transparent text-sm font-bold text-paper outline-none placeholder:text-paper/30"
                  />
                </label>
                <label className="rounded-md border border-paper/10 bg-paper/5 p-4 focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/20">
                  <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-paper/40">
                    Sector
                  </span>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-paper outline-none"
                  >
                    {zones.map((z) => (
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
                    <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/40">
                      Ubicación exacta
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
                     className="border-signal bg-transparent font-mono text-[10px] uppercase text-signal hover:bg-signal/10 hover:text-signal"
                  >
                     <LocateFixed aria-hidden="true" />
                    {geoState === "loading" ? "Ubicando…" : "Usar mi ubicación"}
                   </Button>
                </div>
                {coords && (
                  <div className="relative mt-3 h-28 overflow-hidden rounded-md bg-steel/40">
                    <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-paper)_1px,transparent_1px),linear-gradient(90deg,var(--color-paper)_1px,transparent_1px)] [background-size:24px_24px]" />
                     <MapPin aria-label="Punto marcado" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-signal drop-shadow-md" size={26} />
                    <span className="absolute bottom-2 left-2 font-mono text-[9px] uppercase tracking-[0.15em] text-paper/60">
                      Punto marcado · Ate, Lima
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-5">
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
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-paper/40">
                      Toma o sube una imagen del problema
                    </span>
                   </Button>
                )}
              </div>

              <Button
                type="submit"
                disabled={sending}
                size="lg"
                className="h-12 w-full font-bold"
              >
                {sending ? "Clasificando tu reporte…" : "Enviar al municipio"}
                {!sending && <ArrowRight aria-hidden="true" />}
              </Button>

              {sentId && !sending && (
                <Button
                  type="button"
                  onClick={() => navigate({ to: "/reporte/$id", params: { id: sentId } })}
                  variant="outline"
                  className="mt-3 w-full border-paper/25 bg-transparent font-mono text-[10px] uppercase text-paper hover:border-signal hover:bg-transparent hover:text-signal"
                >
                  <CheckCircle2 aria-hidden="true" /> {sentId} creado · Ver detalle
                </Button>
              )}
            </form>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
                Mis reportes
              </p>
              <span className="font-mono text-[10px] text-ink/55">{reports.length} reportes</span>
            </div>
            <div className="space-y-3">
              {reports.map((r) => (
                <Link
                  key={r.id}
                  to="/reporte/$id"
                  params={{ id: r.id }}
                  className="flex items-center justify-between gap-3 rounded-md bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={r.photoUrl ?? potholeImg}
                      alt={`Evidencia de ${r.category} en ${r.address}`}
                      loading="lazy"
                      className="size-12 shrink-0 rounded-sm object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-ink/40">
                        {r.id} · {r.category}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold">{r.address}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink/40">{r.timeAgo}</p>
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
                <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 py-16 text-center text-ink/60">
                  <Camera aria-hidden="true" size={32} />
                  <p className="mt-3 font-bold text-ink">Aún no hay reportes</p>
                  <p className="mt-1 text-sm">Tu primer expediente aparecerá aquí.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

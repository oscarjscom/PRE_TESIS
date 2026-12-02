"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, API_URL, ApiError, type ApiReport, type ApiStatusEvent, type NewReportBody } from "./api";
import { useAuth } from "./auth";
import { classifyReport } from "./classify";
import { formatStamp, timeAgo } from "./fechas";
import {
  initialReports,
  isCategory,
  isStatus,
  isUrgency,
  type Avance,
  type Report,
  type ReportCategory,
  type EntidadResponsable,
  type ReportStatus,
  type ReportUrgency,
  type StatusEvent,
} from "./reports";
import { ensureZonesLoaded, zoneIdFor, zoneNameFor } from "./zonas";

export { formatStamp, parseStamp } from "./fechas";

/** De dónde vienen los datos que se muestran. */
export type DataMode = "cargando" | "api" | "demo";

interface CorrectionInput {
  category: ReportCategory;
  urgency: ReportUrgency;
  note?: string;
}

export interface NewReportInput {
  description: string;
  address: string;
  zone: string;
  coords?: { lat: number; lng: number } | null;
  photo?: string | null;
}

interface Store {
  reports: Report[];
  mode: DataMode;
  /** Aviso sobre el origen de los datos (por ejemplo, por qué se usa el modo demostración). */
  notice: string | null;
  refresh: () => Promise<void>;
  createReport: (input: NewReportInput) => Promise<Report>;
  setStatus: (id: string, status: ReportStatus) => Promise<void>;
  addNote: (id: string, note: string) => Promise<void>;
  /** Marca el expediente como visto por el personal. No lanza errores: es un aviso de cortesía. */
  marcarVisto: (id: string) => Promise<void>;
  /** Confirma a qué entidad se deriva el reporte (solo personal), con una nota de coordinación opcional. */
  derivarEntidad: (id: string, entidad: EntidadResponsable, note?: string) => Promise<void>;
  correctClassification: (id: string, input: CorrectionInput) => Promise<void>;
  restoreAiClassification: (id: string) => Promise<void>;
  fetchReport: (id: string) => Promise<Report | null>;
}

const ReportsContext = createContext<Store | null>(null);

const esEntidad = (v: unknown): v is EntidadResponsable => v === "municipalidad" || v === "sedapal" || v === "luz_del_sur";

/** Convierte un reporte de la API al formato que usan las pantallas. */
export function mapApiReport(r: ApiReport): Report {
  const created = new Date(r.created_at);
  const valid = !Number.isNaN(created.getTime());
  const stamp = valid ? formatStamp(created) : "Fecha no registrada";
  const status: ReportStatus = isStatus(r.status) ? r.status : "Recibido";
  const aiCategory = isCategory(r.ai_category) ? r.ai_category : undefined;
  const aiUrgency = isUrgency(r.ai_urgency) ? r.ai_urgency : undefined;
  const urgency = isUrgency(r.current_urgency) ? r.current_urgency : aiUrgency;
  const code = r.folio?.trim() || `EXP-${r.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  const coords =
    typeof r.lat === "number" && typeof r.lng === "number" ? { lat: r.lat, lng: r.lng } : undefined;

  const eventos = [...(r.status_event ?? [])].sort((a, b) => a.date.localeCompare(b.date));

  // El stepper de "Seguimiento" quiere un paso por estado (el primero en que se alcanzó),
  // sin importar cuántas notas de avance se hayan agregado después en ese mismo estado.
  const vistos = new Set<string>();
  const history: StatusEvent[] = [];
  for (const ev of eventos) {
    if (vistos.has(ev.status)) continue;
    vistos.add(ev.status);
    const fecha = new Date(ev.date);
    history.push({
      status: isStatus(ev.status) ? ev.status : status,
      date: Number.isNaN(fecha.getTime()) ? "Fecha no registrada" : formatStamp(fecha),
    });
  }
  if (history.length === 0) history.push({ status: "Recibido", date: stamp });

  // Las notas de avance sí pueden repetirse dentro de un mismo estado: van aparte,
  // de la más reciente a la más antigua.
  const avances: Avance[] = eventos
    .filter((ev): ev is ApiStatusEvent & { note: string } => Boolean(ev.note?.trim()))
    .map((ev) => {
      const fecha = new Date(ev.date);
      return {
        note: ev.note.trim(),
        date: Number.isNaN(fecha.getTime()) ? "Fecha no registrada" : formatStamp(fecha),
        status: isStatus(ev.status) ? ev.status : status,
      };
    })
    .reverse();

  const vistoFecha = r.visto_at ? new Date(r.visto_at) : null;
  const correccionFecha = r.correccion ? new Date(r.correccion.date) : null;

  return {
    id: r.id,
    code,
    category: isCategory(r.category) ? r.category : "Otro",
    address: r.address,
    zone: zoneNameFor(r.zone_id),
    distritoDetectado: r.distrito_detectado ?? undefined,
    verificacionUbicacion: r.verificacion_ubicacion,
    status,
    timeAgo: valid ? timeAgo(created) : "—",
    reporterId: r.reporter_id ?? undefined,
    createdAt: valid ? created.toISOString() : undefined,
    date: valid ? stamp.split(" · ")[0] : undefined,
    priority: urgency,
    urgency,
    description: r.description ?? undefined,
    photoUrl: r.photo_url ?? undefined,
    coords,
    reasoning: r.reasoning ?? undefined,
    criteria: [],
    aiCategory,
    aiUrgency,
    ...(vistoFecha && !Number.isNaN(vistoFecha.getTime()) ? { vistoAt: formatStamp(vistoFecha) } : {}),
    ...(esEntidad(r.entidad_sugerida) ? { entidadSugerida: r.entidad_sugerida } : {}),
    ...(esEntidad(r.entidad_responsable) ? { entidadResponsable: r.entidad_responsable } : {}),
    ...(r.derivado_at && !Number.isNaN(new Date(r.derivado_at).getTime())
      ? { derivadoAt: formatStamp(new Date(r.derivado_at)) }
      : {}),
    ...(r.nota_derivacion?.trim() ? { notaDerivacion: r.nota_derivacion.trim() } : {}),
    ...(r.lugares_cercanos && r.lugares_cercanos.length > 0
      ? {
          lugaresCercanos: r.lugares_cercanos.map((l) => ({
            tipo: l.tipo,
            ...(l.nombre ? { nombre: l.nombre } : {}),
            distanciaM: Math.round(l.distancia_m),
          })),
        }
      : {}),
    ...(r.urgencia_subida ? { urgenciaSubida: true } : {}),
    ...(r.correccion && correccionFecha
      ? {
          correction: {
            by: "Personal municipal",
            date: Number.isNaN(correccionFecha.getTime()) ? "Fecha no registrada" : formatStamp(correccionFecha),
            ...(r.correccion.note?.trim() ? { note: r.correccion.note.trim() } : {}),
          },
        }
      : {}),
    history,
    avances,
    posiblesDuplicados: (r.posibles_duplicados ?? []).map((d) => ({
      id: d.id,
      code: d.folio?.trim() || `EXP-${d.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
      distanciaM: d.distancia_m,
    })),
  };
}

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const [stored, setStored] = useState<Report[]>([]);
  const [mode, setMode] = useState<DataMode>("cargando");
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!API_URL) {
      setStored(initialReports);
      setMode("demo");
      setNotice("Modo demostración: falta configurar la dirección de la API.");
      return;
    }
    try {
      const [, list] = await Promise.all([ensureZonesLoaded(), api.listReports(signal)]);
      setStored(list.map(mapApiReport));
      setMode("api");
      setNotice(null);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStored(initialReports);
      setMode("demo");
      const reason = error instanceof Error ? error.message : "Error desconocido.";
      setNotice(`Sin conexión con la API: se muestran expedientes de demostración. ${reason}`);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  /** Cierra la sesión si la API rechazó el token y vuelve a lanzar el error. */
  const rethrow = useCallback(
    (error: unknown): never => {
      if (error instanceof ApiError && error.status === 401) {
        logout();
        throw new ApiError(401, "Tu sesión venció. Inicia sesión de nuevo.");
      }
      throw error;
    },
    [logout],
  );

  const createReport = useCallback(
    async (input: NewReportInput) => {
      const description = input.description.trim();
      const address = input.address.trim() || "Sin dirección indicada";
      const result = await classifyReport(description);

      if (mode !== "api") {
        const stamp = formatStamp(new Date());
        const code = `EXP-${1241 + stored.length}`;
        const next: Report = {
          id: code,
          code,
          category: result.categoria,
          address,
          zone: input.zone,
          status: "Recibido",
          timeAgo: "ahora",
          reporter: "Tú",
          date: stamp.split(" · ")[0] ?? stamp,
          description,
          ...(input.photo ? { photoUrl: input.photo } : {}),
          ...(input.coords ? { coords: input.coords } : {}),
          urgency: result.urgencia,
          priority: result.urgencia,
          reasoning: result.razonamiento,
          criteria: result.criterios,
          aiCategory: result.categoria,
          aiUrgency: result.urgencia,
          history: [{ status: "Recibido", date: stamp }],
        };
        setStored((rs) => [next, ...rs]);
        return next;
      }

      if (!session) {
        throw new ApiError(401, "Inicia sesión con tu cuenta de vecino para enviar el reporte.");
      }
      if (session.user.role !== "usuario") {
        throw new ApiError(
          403,
          "Las cuentas municipales no pueden crear reportes. Usa una cuenta de vecino.",
        );
      }
      const zoneId = zoneIdFor(input.zone);
      if (!zoneId) {
        throw new ApiError(
          0,
          `Todavía no se pueden registrar reportes en ${input.zone}: falta configurar el identificador de esa zona.`,
        );
      }

      // La sugerencia de categoría y urgencia es provisional hasta que el backend clasifique.
      const body: NewReportBody = {
        category: result.categoria,
        zone_id: zoneId,
        address,
        description,
        ai_category: result.categoria,
        ai_urgency: result.urgencia,
        current_urgency: result.urgencia,
        reasoning: result.razonamiento,
        ...(input.coords ? { lat: input.coords.lat, lng: input.coords.lng } : {}),
        ...(input.photo ? { photo_url: input.photo } : {}),
      };

      try {
        const created = await api.createReport(body, session.token);
        const mapped: Report = { ...mapApiReport(created), criteria: result.criterios };
        setStored((rs) => [mapped, ...rs]);
        return mapped;
      } catch (error) {
        return rethrow(error);
      }
    },
    [mode, session, stored.length, rethrow],
  );

  const setStatus = useCallback(
    async (id: string, status: ReportStatus) => {
      if (mode !== "api") {
        const stamp = formatStamp(new Date());
        setStored((rs) =>
          rs.map((r) =>
            r.id === id ? { ...r, status, history: [...(r.history ?? []), { status, date: stamp }] } : r,
          ),
        );
        return;
      }
      if (!session || session.user.role !== "administrador") {
        throw new ApiError(403, "Solo el personal municipal puede cambiar el estado.");
      }
      try {
        const updated = mapApiReport(await api.changeStatus(id, status, session.token));
        setStored((rs) => rs.map((r) => (r.id === id ? updated : r)));
      } catch (error) {
        rethrow(error);
      }
    },
    [mode, session, rethrow],
  );

  const addNote = useCallback(
    async (id: string, note: string) => {
      const trimmed = note.trim();
      if (!trimmed) throw new ApiError(400, "La nota no puede estar vacía.");

      if (mode !== "api") {
        const stamp = formatStamp(new Date());
        setStored((rs) =>
          rs.map((r) =>
            r.id === id
              ? { ...r, avances: [{ note: trimmed, date: stamp, status: r.status }, ...(r.avances ?? [])] }
              : r,
          ),
        );
        return;
      }
      if (!session || session.user.role !== "administrador") {
        throw new ApiError(403, "Solo el personal municipal puede agregar avances.");
      }
      try {
        const updated = mapApiReport(await api.addReportNote(id, trimmed, session.token));
        setStored((rs) => rs.map((r) => (r.id === id ? updated : r)));
      } catch (error) {
        rethrow(error);
      }
    },
    [mode, session, rethrow],
  );

  const marcarVisto = useCallback(
    async (id: string) => {
      if (mode !== "api" || !session || session.user.role !== "administrador") return;
      try {
        const updated = mapApiReport(await api.markReportSeen(id, session.token));
        setStored((rs) => rs.map((r) => (r.id === id ? { ...r, vistoAt: updated.vistoAt } : r)));
      } catch {
        // Es solo un aviso para el vecino: si falla (sin red, sesión vencida), el panel sigue igual.
      }
    },
    [mode, session],
  );

  const derivarEntidad = useCallback(
    async (id: string, entidad: EntidadResponsable, note?: string) => {
      if (mode !== "api") {
        const stamp = formatStamp(new Date());
        setStored((rs) =>
          rs.map((r) =>
            r.id === id
              ? {
                  ...r,
                  entidadResponsable: entidad,
                  derivadoAt: stamp,
                  ...(note?.trim() ? { notaDerivacion: note.trim() } : {}),
                }
              : r,
          ),
        );
        return;
      }
      if (!session || session.user.role !== "administrador") {
        throw new ApiError(403, "Solo el personal municipal puede derivar un reporte.");
      }
      try {
        const updated = mapApiReport(await api.derivarReporte(id, entidad, note, session.token));
        setStored((rs) => rs.map((r) => (r.id === id ? { ...r, ...updated } : r)));
      } catch (error) {
        rethrow(error);
      }
    },
    [mode, session, rethrow],
  );

  // Fija categoría y urgencia. Con la API conectada se guarda en el servidor (con quién, cuándo
  // y el motivo); en modo demostración solo vive en esta sesión.
  const correctClassification = useCallback(
    async (id: string, { category, urgency, note }: CorrectionInput) => {
      if (mode === "api") {
        if (!session || session.user.role !== "administrador") {
          throw new ApiError(403, "Solo el personal municipal puede corregir la clasificación.");
        }
        try {
          const updated = mapApiReport(
            await api.correctClassification(
              id,
              { category, urgency, ...(note?.trim() ? { note: note.trim() } : {}) },
              session.token,
            ),
          );
          setStored((rs) =>
            rs.map((r) =>
              r.id === id
                ? {
                    ...updated,
                    ...(r.criteria ? { criteria: r.criteria } : {}),
                  }
                : r,
            ),
          );
        } catch (error) {
          rethrow(error);
        }
        return;
      }
      setStored((rs) =>
        rs.map((r) => {
          if (r.id !== id) return r;
          const aiCategory = r.aiCategory ?? r.category;
          const aiUrgency = r.aiUrgency ?? r.urgency ?? "Media";
          const unchanged = category === aiCategory && urgency === aiUrgency;
          return {
            ...r,
            category,
            urgency,
            priority: urgency,
            aiCategory,
            aiUrgency,
            correction: unchanged
              ? undefined
              : {
                  by: "Personal municipal",
                  date: formatStamp(new Date()),
                  ...(note?.trim() ? { note: note.trim() } : {}),
                },
          };
        }),
      );
    },
    [mode, session, rethrow],
  );

  const restoreAiClassification = useCallback(
    async (id: string) => {
      const reporte = stored.find((r) => r.id === id);
      if (!reporte?.aiCategory || !reporte.aiUrgency) return;
      await correctClassification(id, { category: reporte.aiCategory, urgency: reporte.aiUrgency });
    },
    [stored, correctClassification],
  );

  const fetchReport = useCallback(
    async (id: string) => {
      const found = stored.find((r) => r.id === id || r.code === id);
      if (found) return found;
      if (mode !== "api") return null;
      try {
        const report = mapApiReport(await api.getReport(id));
        setStored((rs) => (rs.some((r) => r.id === report.id) ? rs : [...rs, report]));
        return report;
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
          return null;
        }
        throw error;
      }
    },
    [stored, mode],
  );

  const userId = session?.user.id;
  const reports = useMemo(
    () =>
      stored.map((r) =>
        r.reporterId ? { ...r, reporter: r.reporterId === userId ? "Tú" : "Vecino/a" } : r,
      ),
    [stored, userId],
  );

  const value = useMemo<Store>(
    () => ({
      reports,
      mode,
      notice,
      refresh: () => load(),
      createReport,
      setStatus,
      addNote,
      marcarVisto,
      derivarEntidad,
      correctClassification,
      restoreAiClassification,
      fetchReport,
    }),
    [
      reports,
      mode,
      notice,
      load,
      createReport,
      setStatus,
      addNote,
      marcarVisto,
      derivarEntidad,
      correctClassification,
      restoreAiClassification,
      fetchReport,
    ],
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error("useReports debe usarse dentro de ReportsProvider");
  return ctx;
}

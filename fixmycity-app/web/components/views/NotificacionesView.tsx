"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BellOff, CheckCheck, LogIn } from "lucide-react";
import { DataNotice } from "@/components/DataNotice";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, STATUS_TONE, cardClass } from "@/components/ui/kit";
import { useAuth } from "@/lib/auth";
import type { Report, ReportCategory, ReportStatus } from "@/lib/reports";
import { parseStamp, useReports } from "@/lib/reports-store";
import { cn } from "@/lib/utils";

const problemLabel: Record<ReportCategory, string> = {
  Bache: "bache",
  Vereda: "vereda dañada",
  Basura: "acumulación de basura",
  Alumbrado: "alumbrado público",
  Escalón: "escalón en mal estado",
  "Fuga de agua": "fuga de agua",
  Otro: "incidencia",
};

const statusCopy: Record<ReportStatus, { title: string; body: (r: Report) => string }> = {
  Recibido: {
    title: "Reporte recibido",
    body: (r) => `Registramos tu reporte de ${problemLabel[r.category]} en ${r.address}.`,
  },
  "En proceso": {
    title: "Tu reporte está en proceso",
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} ya está siendo atendido.`,
  },
  Resuelto: {
    title: "Reporte resuelto",
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} fue marcado como resuelto.`,
  },
  Vencido: {
    title: "Tiempo de atención superado",
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} superó el plazo de atención y sigue pendiente.`,
  },
};

const dotTone = { brand: "bg-brand", warn: "bg-warn", ok: "bg-ok", bad: "bg-bad", neutral: "bg-fg-subtle" };

interface Notice {
  key: string;
  report: Report;
  status: ReportStatus;
  date: string;
  time: Date | null;
  note?: string | undefined;
}

function groupLabel(time: Date | null, now: Date) {
  if (!time) return "Anteriores";
  const days = Math.floor((now.getTime() - time.getTime()) / 864e5);
  if (time.toDateString() === now.toDateString()) return "Hoy";
  if (days < 7) return "Esta semana";
  return "Anteriores";
}

export function NotificacionesView() {
  const { reports, mode } = useReports();
  const { session, isVecino } = useAuth();
  const [readKeys, setReadKeys] = useState<Set<string>>(new Set());

  const needsLogin = mode === "api" && !isVecino;

  // Con la API conectada, cada vecino ve solo los avisos de sus propios reportes.
  const own = useMemo(
    () =>
      mode === "api"
        ? session
          ? reports.filter((r) => r.reporterId === session.user.id)
          : []
        : reports,
    [mode, session, reports],
  );

  const notices = useMemo<Notice[]>(() => {
    const list = own.flatMap((report) =>
      (report.history ?? []).map((h, i) => ({
        key: `${report.id}-${i}`,
        report,
        status: h.status,
        date: h.date,
        time: parseStamp(h.date),
        note: h.note,
      })),
    );
    return list.sort((a, b) => (b.time?.getTime() ?? 0) - (a.time?.getTime() ?? 0));
  }, [own]);

  // Los tres avisos más recientes se muestran como no leídos.
  const unread = new Set(
    notices
      .slice(0, 3)
      .map((n) => n.key)
      .filter((k) => !readKeys.has(k)),
  );

  const groups = useMemo(() => {
    const now = new Date();
    const map = new Map<string, Notice[]>();
    notices.forEach((n) => {
      const label = groupLabel(n.time, now);
      map.set(label, [...(map.get(label) ?? []), n]);
    });
    return [...map.entries()];
  }, [notices]);

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-2xl animate-rise px-4 py-8 sm:px-6 md:py-10">
        <PageHeader
          title="Notificaciones"
          description="Te avisamos cada vez que uno de tus reportes cambia de estado."
          actions={
            unread.size > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setReadKeys(new Set(notices.map((n) => n.key)))}
              >
                <CheckCheck aria-hidden="true" /> Marcar como leídas
              </Button>
            ) : undefined
          }
        />

        <DataNotice />

        {needsLogin ? (
          <EmptyState icon={LogIn} title="Inicia sesión para ver tus avisos">
            <p>Aquí aparecerán los cambios de estado de tus reportes.</p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/login?next=/notificaciones">Iniciar sesión</Link>
            </Button>
          </EmptyState>
        ) : notices.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title={mode === "cargando" ? "Cargando avisos…" : "Sin notificaciones"}
          >
            {mode !== "cargando" && "Te avisaremos aquí cuando tus reportes cambien de estado."}
          </EmptyState>
        ) : (
          groups.map(([label, items]) => (
            <section key={label} className="mb-8" aria-labelledby={`grupo-${label}`}>
              <h2
                id={`grupo-${label}`}
                className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle"
              >
                {label}
              </h2>
              <ul className="space-y-2.5">
                {items.map((n) => {
                  const copy = statusCopy[n.status];
                  const isUnread = unread.has(n.key);
                  return (
                    <li key={n.key}>
                      <Link
                        href={`/reporte/${n.report.id}`}
                        onClick={() => setReadKeys((s) => new Set(s).add(n.key))}
                        className={cn(
                          cardClass,
                          "flex gap-3.5 p-4 transition-[border-color] duration-200 hover:border-brand focus-ring",
                          isUnread && "bg-brand-soft/40",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-1.5 size-2.5 shrink-0 rounded-full",
                            dotTone[STATUS_TONE[n.status]],
                          )}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-3">
                            <span className="font-semibold">{copy.title}</span>
                            {isUnread && (
                              <span className="shrink-0 rounded-full bg-brand-solid px-2 py-0.5 text-[11px] font-semibold text-white">
                                Nuevo
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-fg-muted">
                            {copy.body(n.report)}
                          </span>
                          {n.note && n.status !== "Vencido" && (
                            <span className="mt-1 block text-sm text-fg-muted">Nota: {n.note}.</span>
                          )}
                          <span className="mt-2 block text-xs text-fg-subtle">
                            {n.report.code} · {n.date}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>
    </SiteShell>
  );
}

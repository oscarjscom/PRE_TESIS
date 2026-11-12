"use client";

import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import Link from "next/link";
import { Backdrop } from "@/components/ui/backdrop";
import { useMemo, useState } from "react";
import { BellOff, CheckCheck, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataNotice } from "@/components/DataNotice";
import { useAuth } from "@/lib/auth";
import { parseStamp, useReports } from "@/lib/reports-store";
import type { Report, ReportCategory, ReportStatus } from "@/lib/reports";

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
    title: "¡Reporte resuelto!",
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} fue marcado como resuelto.`,
  },
  Vencido: {
    title: "Tiempo de atención superado",
    body: (r) =>
      `El reporte de ${problemLabel[r.category]} en ${r.address} superó el plazo de atención y sigue pendiente.`,
  },
};

const accent: Record<ReportStatus, string> = {
  Recibido: "border-l-steel",
  "En proceso": "border-l-warning",
  Resuelto: "border-l-safe",
  Vencido: "border-l-destructive",
};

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
    <div className="relative isolate flex min-h-screen flex-col bg-paper text-ink">
      <Backdrop word="AVISOS" accent={3} shapes={6} />
      <AppNav
        links={[
          { name: "Mis reportes", href: "/ciudadano" },
          { name: "Mi perfil", href: "/perfil" },
        ]}
      />

      <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-8 md:py-12">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-signal-strong">(06)</span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/65">
                Avisos
              </p>
              <h1 className="font-display text-4xl leading-none md:text-5xl">Notificaciones</h1>
            </div>
          </div>
          {unread.size > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setReadKeys(new Set(notices.map((n) => n.key)))}
              className="font-mono text-[10px] uppercase"
            >
              <CheckCheck aria-hidden="true" /> Marcar como leídas
            </Button>
          )}
        </header>

        <DataNotice />

        {needsLogin ? (
          <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 py-16 text-center text-ink/65">
            <LogIn aria-hidden="true" size={32} />
            <p className="mt-3 font-bold text-ink">Inicia sesión para ver tus avisos</p>
            <p className="mt-1 max-w-sm text-sm">
              Te avisamos aquí cuando tus reportes cambien de estado.
            </p>
            <Button asChild size="sm" className="mt-4 font-bold">
              <Link href="/login?next=/notificaciones">Iniciar sesión</Link>
            </Button>
          </div>
        ) : notices.length === 0 ? (
          <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 py-16 text-center text-ink/65">
            <BellOff aria-hidden="true" size={32} />
            <p className="mt-3 font-bold text-ink">
              {mode === "cargando" ? "Cargando avisos…" : "Sin notificaciones"}
            </p>
            {mode !== "cargando" && (
              <p className="mt-1 text-sm">
                Te avisaremos aquí cuando tus reportes cambien de estado.
              </p>
            )}
          </div>
        ) : (
          groups.map(([label, items]) => (
            <section key={label} className="mb-8" aria-labelledby={`grupo-${label}`}>
              <h2
                id={`grupo-${label}`}
                className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/65"
              >
                {label}
              </h2>
              <ul className="space-y-3">
                {items.map((n) => {
                  const copy = statusCopy[n.status];
                  const isUnread = unread.has(n.key);
                  return (
                    <li key={n.key}>
                      <Link
                        href={`/reporte/${n.report.id}`}
                        onClick={() => setReadKeys((s) => new Set(s).add(n.key))}
                        className={`block rounded-md border-l-4 bg-card p-4 shadow-document ring-1 ring-ink/10 transition duration-200 hover:-translate-y-0.5 hover:ring-signal/50 focus-ring ${accent[n.status]}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-bold">{copy.title}</p>
                          {isUnread && (
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-signal">
                              <span className="sr-only">No leída</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-ink/75">{copy.body(n.report)}</p>
                        {n.note && n.status !== "Vencido" && (
                          <p className="mt-1 text-sm text-ink/75">Nota: {n.note}.</p>
                        )}
                        <p className="mt-2 font-mono text-[10px] uppercase text-ink/65">
                          {n.report.code} · {n.date}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>
      <AppFooter />
    </div>
  );
}

"use client";

// Tarjetas de cifras de la bandeja (KPI cards): ícono en un cuadrito, menú "⋮", brillo suave del
// color de cada una, cifra grande que cuenta hacia arriba con su porcentaje del total y, a la
// derecha, los tipos de problema más frecuentes del grupo en círculos superpuestos.
// Al tocar una tarjeta filtra la galería (otro toque quita el filtro).
// Solo cuenta los reportes que ya trae la app: no hay llamadas nuevas al backend.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import {
  AlarmClock,
  CircleCheckBig,
  Download,
  EllipsisVertical,
  Filter,
  Flame,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIAS } from "@/lib/categorias";
import { reportTime } from "@/lib/fechas";
import type { Report, ReportCategory } from "@/lib/reports";
import { cn } from "@/lib/utils";

export type Foco = "abiertos" | "alta" | "resueltos" | "vencidos";

export function cumpleFoco(r: Report, foco: Foco | null): boolean {
  switch (foco) {
    case "abiertos":
      return r.status !== "Resuelto";
    case "alta":
      return r.urgency === "Alta" && r.status !== "Resuelto";
    case "resueltos":
      return r.status === "Resuelto";
    case "vencidos":
      return r.status === "Vencido";
    default:
      return true;
  }
}

const ITEMS: { foco: Foco; etiqueta: string; detalle: string; color: string; icono: LucideIcon }[] = [
  { foco: "abiertos", etiqueta: "Abiertos", detalle: "Por atender o en proceso", color: "#ffc21a", icono: Inbox },
  { foco: "alta", etiqueta: "Urgencia alta", detalle: "Riesgo para los vecinos", color: "#ff6b5b", icono: Flame },
  {
    foco: "resueltos",
    etiqueta: "Resueltos",
    detalle: "Cerrados con solución",
    color: "#4ade80",
    icono: CircleCheckBig,
  },
  { foco: "vencidos", etiqueta: "Vencidos", detalle: "Pasaron su plazo", color: "#ffb020", icono: AlarmClock },
];

const SEMANA = 7 * 864e5;

/** Nombres cortos para la franja del celular. */
const CORTO: Record<Foco, string> = {
  abiertos: "Abiertos",
  alta: "Urgentes",
  resueltos: "Resueltos",
  vencidos: "Vencidos",
};

/** Cuenta desde el valor anterior hasta el nuevo en `ms` milisegundos. */
function useConteo(valor: number, ms = 700) {
  const quieto = useReducedMotion();
  const [mostrado, setMostrado] = useState(quieto ? valor : 0);
  const desde = useRef(0);

  useEffect(() => {
    if (quieto) {
      setMostrado(valor);
      return;
    }
    const inicio = performance.now();
    const origen = desde.current;
    let raf = 0;
    const paso = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / ms);
      const suave = 1 - Math.pow(1 - t, 3);
      const actual = Math.round(origen + (valor - origen) * suave);
      setMostrado(actual);
      desde.current = actual;
      if (t < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor, ms, quieto]);

  return mostrado;
}

/** Descarga la lista como archivo CSV que abre Excel (se arma en el navegador, sin el servidor). */
function descargarLista(lista: Report[], etiqueta: string) {
  const campo = (v: string | undefined) => `"${(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
  const filas = [
    ["Código", "Dirección", "Zona", "Tipo", "Estado", "Urgencia", "Fecha", "Descripción"],
    ...lista.map((r) => [r.code, r.address, r.zone, r.category, r.status, r.urgency, r.date, r.description]),
  ];
  // Punto y coma y marca BOM: así Excel en español separa bien las columnas y respeta las tildes.
  const texto = "\ufeff" + filas.map((f) => f.map(campo).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `fixmycity-${etiqueta.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Los 3 tipos de problema más frecuentes del grupo (para los círculos de la tarjeta). */
function tiposFrecuentes(lista: Report[]) {
  const m = new Map<ReportCategory, number>();
  lista.forEach((r) => m.set(r.category, (m.get(r.category) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Tarjeta({
  foco,
  etiqueta,
  detalle,
  color,
  icono: Icono,
  lista,
  nuevos,
  total,
  orden,
  activo,
  onElegir,
}: {
  foco: Foco;
  etiqueta: string;
  detalle: string;
  color: string;
  icono: LucideIcon;
  lista: Report[];
  nuevos: number;
  total: number;
  orden: number;
  activo: boolean;
  onElegir: (f: Foco | null) => void;
}) {
  const valor = lista.length;
  const mostrado = useConteo(valor);
  const parte = total > 0 ? Math.round((valor / total) * 100) : 0;
  const tipos = tiposFrecuentes(lista);
  const [menu, setMenu] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  // El menú "⋮" se cierra al tocar fuera o con Esc.
  useEffect(() => {
    if (!menu) return;
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setMenu(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [menu]);

  return (
    <div
      ref={caja}
      style={{ "--i": orden, "--c": color } as CSSProperties}
      className={cn(
        "group relative isolate flex min-h-[8rem] flex-col rounded-2xl border p-3.5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 sm:min-h-[9.5rem] sm:p-5",
        activo ? "border-[color:var(--c)]" : "border-white/10 hover:border-white/20",
        menu && "z-30",
      )}
    >
      {/* Fondo con un brillo suave del color de la tarjeta */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 rounded-2xl transition-opacity duration-500",
          activo ? "opacity-100" : "opacity-70 group-hover:opacity-100",
        )}
        style={{
          background: `radial-gradient(120% 90% at 30% -10%, ${color}26, transparent 60%), radial-gradient(80% 70% at 85% 0%, ${color}14, transparent 70%), #1a1917`,
        }}
      />

      {/* Toda la tarjeta filtra la bandeja */}
      <button
        type="button"
        aria-pressed={activo}
        aria-label={`${etiqueta}: ${valor}. ${activo ? "Quitar filtro" : "Filtrar la bandeja"}`}
        onClick={() => onElegir(activo ? null : foco)}
        className="absolute inset-0 rounded-2xl focus-ring"
      />

      <div className="pointer-events-none relative flex items-start justify-between">
        <span
          className="grid size-9 place-items-center rounded-xl border border-white/10 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)] sm:size-10"
          style={{ background: `${color}1a`, color }}
        >
          <Icono aria-hidden="true" className="size-5" />
        </span>
        <button
          type="button"
          onClick={() => setMenu((v) => !v)}
          aria-label={`Opciones de ${etiqueta}`}
          aria-expanded={menu}
          className="pointer-events-auto -mr-1.5 -mt-1 grid size-8 place-items-center rounded-lg text-white/45 transition-colors hover:bg-white/10 hover:text-white focus-ring"
        >
          <EllipsisVertical aria-hidden="true" className="size-4" />
        </button>
        {menu && (
          <div
            role="menu"
            className="pointer-events-auto absolute right-0 top-9 z-20 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#1f1d1a] p-1 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.9)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onElegir(activo ? null : foco);
                setMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07]"
            >
              <Filter aria-hidden="true" className="size-4 text-white/50" />
              {activo ? "Quitar el filtro" : "Ver solo estos"}
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={valor === 0}
              onClick={() => {
                descargarLista(lista, etiqueta);
                setMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/85 hover:bg-white/[0.07] disabled:opacity-40"
            >
              <Download aria-hidden="true" className="size-4 text-white/50" /> Descargar esta lista (Excel)
            </button>
          </div>
        )}
      </div>

      <div className="pointer-events-none relative mt-auto pt-3 sm:pt-5">
        <p className="truncate text-[13px] font-semibold text-white/80 sm:text-[15px]" title={detalle}>
          {etiqueta}
        </p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-[26px] font-extrabold leading-none tabular-nums text-white sm:text-[34px]">
              {mostrado.toLocaleString("es-PE")}
            </span>
            <span className="text-xs font-semibold tabular-nums" style={{ color }}>
              {parte}%
            </span>
            {nuevos > 0 && <span className="hidden text-xs text-white/40 2xl:inline">+{nuevos} esta semana</span>}
          </p>
          {/* Tipos de problema más frecuentes en este grupo */}
          {tipos.length > 0 && (
            <span
              className="hidden shrink-0 items-center sm:flex"
              aria-label={`Más frecuentes: ${tipos
                .slice(0, 3)
                .map(([c]) => c)
                .join(", ")}`}
            >
              {tipos.slice(0, 3).map(([c, n]) => {
                const IconoTipo = CATEGORIAS[c].icon;
                return (
                  <span
                    key={c}
                    title={`${c}: ${n}`}
                    className="-ml-2 grid size-8 place-items-center rounded-full bg-[#f3f1ed] text-[#1c1a17] ring-2 ring-[#1a1917] first:ml-0"
                  >
                    <IconoTipo aria-hidden="true" className="size-3.5" strokeWidth={2.4} />
                  </span>
                );
              })}
              {tipos.length > 3 && (
                <span className="-ml-2 grid size-8 place-items-center rounded-full bg-[#2a2724] text-[11px] font-bold text-white/75 ring-2 ring-[#1a1917]">
                  +{tipos.length - 3}
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function IndicadoresBandeja({
  reports,
  foco,
  onElegir,
}: {
  reports: Report[];
  foco: Foco | null;
  onElegir: (f: Foco | null) => void;
}) {
  const [ahora, setAhora] = useState(0);
  useEffect(() => setAhora(Date.now()), []);
  return (
    <>
      {/* Celular: las 4 cifras en una sola franja (no ocupan la pantalla) */}
      <div
        role="group"
        aria-label="Resumen de expedientes (toca una cifra para filtrar)"
        className="mb-4 grid grid-cols-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1a1917] sm:hidden"
      >
        {ITEMS.map((i) => {
          const n = reports.filter((r) => cumpleFoco(r, i.foco)).length;
          const activo = foco === i.foco;
          return (
            <button
              key={i.foco}
              type="button"
              aria-pressed={activo}
              aria-label={`${i.etiqueta}: ${n}. ${activo ? "Quitar filtro" : "Filtrar la bandeja"}`}
              onClick={() => onElegir(activo ? null : i.foco)}
              className={cn(
                "relative flex flex-col items-center gap-0.5 border-r border-white/[0.07] px-1 py-3 last:border-r-0 focus-ring",
                activo && "bg-white/[0.06]",
              )}
            >
              <span
                className="font-display text-[22px] font-extrabold leading-none tabular-nums"
                style={{ color: i.color }}
              >
                {n.toLocaleString("es-PE")}
              </span>
              <span className="text-[10.5px] font-semibold leading-tight text-white/55">{CORTO[i.foco]}</span>
              {activo && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-0.5 rounded-full"
                  style={{ background: i.color }}
                />
              )}
            </button>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="Resumen de expedientes (toca una tarjeta para filtrar)"
        className="muni-escalon mb-5 hidden gap-3 sm:grid sm:grid-cols-2 xl:grid-cols-4"
      >
        {ITEMS.map((i, n) => {
          const lista = reports.filter((r) => cumpleFoco(r, i.foco));
          const nuevos = ahora ? lista.filter((r) => ahora - reportTime(r) < SEMANA).length : 0;
          return (
            <Tarjeta
              key={i.foco}
              {...i}
              lista={lista}
              nuevos={i.foco === "resueltos" ? 0 : nuevos}
              total={reports.length}
              orden={n}
              activo={foco === i.foco}
              onElegir={onElegir}
            />
          );
        })}
      </div>
    </>
  );
}

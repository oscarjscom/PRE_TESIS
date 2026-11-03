const MONTHS = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SET", "OCT", "NOV", "DIC"];

const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha con el formato de los expedientes: "10 SET 2026 · 09:12". */
export function formatStamp(d: Date) {
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function parseStamp(stamp?: string): Date | null {
  if (!stamp) return null;
  const m = stamp.match(/(\d{2}) (\w{3}) (\d{4})(?:\s*·\s*(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const [, day, mon, year, h, min] = m;
  const monthIndex = MONTHS.indexOf(mon ?? "");
  if (monthIndex < 0) return null;
  return new Date(Number(year), monthIndex, Number(day), Number(h ?? 0), Number(min ?? 0));
}

/** Momento de creación de un reporte en milisegundos (0 si no se conoce). */
export function reportTime(report: { createdAt?: string; history?: { date: string }[] }) {
  if (report.createdAt) {
    const time = Date.parse(report.createdAt);
    if (!Number.isNaN(time)) return time;
  }
  return parseStamp(report.history?.[0]?.date)?.getTime() ?? 0;
}

/** Texto relativo como "hoy, 08:15", "ayer" o "hace 5 días". */
export function timeAgo(d: Date, now = new Date()) {
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(d)) / 864e5);
  if (days <= 0) return `hoy, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

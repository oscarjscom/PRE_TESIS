import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  initialReports,
  type Report,
  type ReportCategory,
  type ReportStatus,
  type ReportUrgency,
} from "./reports";

interface CorrectionInput {
  category: ReportCategory;
  urgency: ReportUrgency;
  note?: string;
}

interface Store {
  reports: Report[];
  addReport: (r: Report) => void;
  setStatus: (id: string, status: ReportStatus) => void;
  correctClassification: (id: string, input: CorrectionInput) => void;
  restoreAiClassification: (id: string) => void;
}

const ReportsContext = createContext<Store | null>(null);

export function formatStamp(d: Date) {
  const months = [
    "ENE",
    "FEB",
    "MAR",
    "ABR",
    "MAY",
    "JUN",
    "JUL",
    "AGO",
    "SET",
    "OCT",
    "NOV",
    "DIC",
  ];
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const STAMP_MONTHS = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SET",
  "OCT",
  "NOV",
  "DIC",
];

export function parseStamp(stamp?: string): Date | null {
  if (!stamp) return null;
  const m = stamp.match(/(\d{2}) (\w{3}) (\d{4})(?:\s*·\s*(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const [, day, mon, year, h, min] = m;
  const monthIndex = STAMP_MONTHS.indexOf(mon ?? "");
  if (monthIndex < 0) return null;
  return new Date(Number(year), monthIndex, Number(day), Number(h ?? 0), Number(min ?? 0));
}

export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<Report[]>(initialReports);

  const value = useMemo<Store>(
    () => ({
      reports,
      addReport: (r) => setReports((rs) => [r, ...rs]),
      setStatus: (id, status) =>
        setReports((rs) =>
          rs.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status,
                  history: [...(r.history ?? []), { status, date: formatStamp(new Date()) }],
                }
              : r,
          ),
        ),
      correctClassification: (id, { category, urgency, note }) =>
        setReports((rs) =>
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
        ),
      restoreAiClassification: (id) =>
        setReports((rs) =>
          rs.map((r) =>
            r.id === id && r.aiCategory && r.aiUrgency
              ? {
                  ...r,
                  category: r.aiCategory,
                  urgency: r.aiUrgency,
                  priority: r.aiUrgency,
                  correction: undefined,
                }
              : r,
          ),
        ),
    }),
    [reports],
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error("useReports debe usarse dentro de ReportsProvider");
  return ctx;
}

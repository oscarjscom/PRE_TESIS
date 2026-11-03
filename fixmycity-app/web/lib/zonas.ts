// La API exige el zone_id (uuid de la tabla "zone") al crear un reporte y todavía no
// tiene una ruta para listar zonas. Mientras tanto, los ids se configuran en
// NEXT_PUBLIC_ZONAS con el formato {"Ate Centro":"uuid", ...}.

function readZoneIds(): Record<string, string> {
  const raw = process.env.NEXT_PUBLIC_ZONAS;
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const entries = Object.entries(parsed as Record<string, unknown>)
      .filter(([, value]) => typeof value === "string" && value.trim() !== "")
      .map(([name, value]) => [name, (value as string).trim()] as const);
    return Object.fromEntries(entries);
  } catch {
    console.warn("NEXT_PUBLIC_ZONAS no tiene un JSON válido; no se pueden enviar reportes.");
    return {};
  }
}

const ZONE_IDS = readZoneIds();

export function zoneIdFor(zoneName: string): string | undefined {
  return ZONE_IDS[zoneName];
}

export function zoneNameFor(zoneId: string | null | undefined): string {
  if (!zoneId) return "Ate";
  return Object.entries(ZONE_IDS).find(([, id]) => id === zoneId)?.[0] ?? "Ate";
}

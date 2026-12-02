import { env } from "../config/env.js";
import { ReportModel } from "../models/report.model.js";
import { SettingsService } from "./settings.service.js";

// Marca como "Vencido" los reportes que superaron el plazo de su categoría (Settings → deadlines,
// en días, por ejemplo Bache: 15). Es la "alerta de vencido" del proyecto: no promete velocidad,
// da transparencia sobre la demora (los reportes de infraestructura no tienen plazo legal).
//
// - No hay un proceso programado (la API corre en Vercel, sin servidor): se revisa al leer los
//   reportes, como mucho una vez por minuto por instancia, y nunca hace fallar la lectura.
// - Solo pasan a Vencido los reportes en "Recibido" o "En proceso", y UNA sola vez por reporte: si el
//   personal lo vuelve a poner en proceso, no se marca otra vez (si no, nunca podrían reabrirlo).
// - Deja un status_event con la nota "Plazo de atención superado", así el vecino lo ve en su
//   seguimiento y en Notificaciones.
const INTERVALO_MS = 60 * 1000;
const DIA_MS = 24 * 60 * 60 * 1000;
export const NOTA_VENCIDO = "Plazo de atención superado";

let ultimaRevision = 0;
let revisando = null;

/** Calcula y marca los vencidos. Devuelve cuántos reportes pasó a "Vencido". */
export async function marcarVencidos(ahora = Date.now()) {
  const { deadlines } = await SettingsService.get();
  const plazos = Object.entries(deadlines ?? {}).filter(([, dias]) => Number.isInteger(dias) && dias > 0);
  if (plazos.length === 0) return 0;

  const plazoMinimo = Math.min(...plazos.map(([, dias]) => dias));
  const candidatos = await ReportModel.findParaVencer(new Date(ahora - plazoMinimo * DIA_MS).toISOString());

  const diasPorCategoria = new Map(plazos);
  const vencidos = candidatos.filter((r) => {
    const dias = diasPorCategoria.get(r.category);
    return dias !== undefined && new Date(r.created_at).getTime() < ahora - dias * DIA_MS;
  });
  if (vencidos.length === 0) return 0;

  const yaMarcados = new Set(await ReportModel.idsConEventoVencido(vencidos.map((r) => r.id)));
  const ids = vencidos.map((r) => r.id).filter((id) => !yaMarcados.has(id));
  if (ids.length === 0) return 0;

  return ReportModel.marcarVencidos(ids, NOTA_VENCIDO);
}

/**
 * Se llama antes de leer reportes. Con límite de una vez por minuto, y los errores se tragan:
 * una falla aquí nunca debe impedir que el vecino vea sus reportes.
 */
export async function revisarVencidos() {
  if (!env.isTest) {
    const ahora = Date.now();
    if (revisando) return revisando;
    if (ahora - ultimaRevision < INTERVALO_MS) return 0;
    ultimaRevision = ahora;
  }
  const tarea = marcarVencidos().catch((error) => {
    console.warn(`No se pudo revisar los reportes vencidos: ${error.message}`);
    return 0;
  });
  if (!env.isTest) {
    revisando = tarea.finally(() => {
      revisando = null;
    });
    return revisando;
  }
  return tarea;
}

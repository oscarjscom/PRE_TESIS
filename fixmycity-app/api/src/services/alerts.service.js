import { env } from "../config/env.js";
import { ReportModel } from "../models/report.model.js";
import { SettingsModel } from "../models/settings.model.js";
import { UserModel } from "../models/user.model.js";
import { sendEmail } from "./email.service.js";
import { SettingsService } from "./settings.service.js";

// Avisos por correo al personal municipal, según los interruptores de Configuración:
// - alert_urgent: aviso inmediato cuando llega un reporte con urgencia alta.
// - alert_overdue: resumen diario de los reportes que superaron su plazo (Vencido).
// - alert_weekly: resumen semanal (recibidos, resueltos y pendientes).
//
// La API corre en Vercel, sin tareas programadas, así que los resúmenes se revisan al leer los reportes
// (como mucho una vez por minuto por instancia, igual que los vencidos). Para no enviar un resumen dos veces
// aunque lleguen varias peticiones a la vez, cada resumen se "reclama" con un UPDATE condicional sobre
// settings (ultimo_aviso_vencidos_at / ultimo_resumen_semanal_at): solo gana una petición. Si el envío falla,
// el reclamo se devuelve para reintentar en la siguiente revisión. Un fallo aquí nunca rompe la lectura ni la
// creación de un reporte: solo queda un aviso en el log.
const DIA_MS = 24 * 60 * 60 * 1000;
const SEMANA_MS = 7 * DIA_MS;
const INTERVALO_REVISION_MS = 60 * 1000;
const ESPERA_ENVIO_MS = 4000;
const MAX_EN_LISTA = 10;

// Cuentas de prueba y dominios reservados: mandarles correo solo genera rebotes y daña la reputación del remitente.
const DOMINIOS_RESERVADOS = /@(example\.(com|org|net)|[^@]*\.(invalid|localhost|local))$/i;

export function esCorreoReal(correo) {
  return typeof correo === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) && !DOMINIOS_RESERVADOS.test(correo);
}

/** A quién se avisa: ALERTAS_DESTINATARIOS si está definido; si no, las cuentas de administrador. */
export async function destinatariosDelPersonal() {
  const lista = env.alertasDestinatarios.length > 0 ? env.alertasDestinatarios : await UserModel.findCorreosDelPersonal();
  return [...new Set(lista.map((c) => String(c).trim().toLowerCase()).filter(esCorreoReal))];
}

const escapar = (texto) =>
  String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const codigo = (r) => r.folio?.trim() || `EXP-${String(r.id).replace(/-/g, "").slice(0, 6).toUpperCase()}`;
const enlacePanel = (id) => `${env.frontendUrl}/municipalidad${id ? `?id=${id}` : ""}`;

function conLimite(promesa, ms = ESPERA_ENVIO_MS) {
  let temporizador;
  const espera = new Promise((resolver) => {
    temporizador = setTimeout(() => resolver(0), ms);
  });
  return Promise.race([promesa, espera]).finally(() => clearTimeout(temporizador));
}

/** Manda el mismo correo a todo el personal. Devuelve a cuántos se envió. */
async function enviarAlPersonal({ asunto, texto, html }) {
  const destinatarios = await destinatariosDelPersonal();
  if (destinatarios.length === 0) return 0;
  const resultados = await Promise.allSettled(
    destinatarios.map((to) => sendEmail({ to, subject: asunto, text: texto, html })),
  );
  for (const r of resultados) {
    if (r.status === "rejected") console.warn(`No se pudo enviar el aviso por correo: ${r.reason?.message}`);
  }
  return resultados.filter((r) => r.status === "fulfilled").length;
}

// ---------------------------------------------------------------------------------------------------
// Aviso inmediato: reporte de urgencia alta

export function correoReporteUrgente(r) {
  const lugares = (r.lugares_cercanos ?? []).map((l) => `${l.tipo}${l.nombre ? ` ${l.nombre}` : ""} a ${l.distancia_m} m`);
  const lineas = [
    `Llegó un reporte de urgencia alta en FixMyCity Ate.`,
    ``,
    `Código: ${codigo(r)}`,
    `Tipo: ${r.category}`,
    `Dirección: ${r.address}`,
    ...(r.description ? [`Descripción: ${r.description.slice(0, 300)}`] : []),
    ...(r.reasoning ? [r.reasoning] : []),
    ...(lugares.length > 0 ? [`Cerca de: ${lugares.join(", ")}`] : []),
    ...(r.urgencia_subida ? [`La urgencia subió un nivel por la cercanía de esos lugares.`] : []),
    ``,
    `Ábrelo en el panel: ${enlacePanel(r.id)}`,
  ];
  const html =
    `<p><b>Llegó un reporte de urgencia alta</b> en FixMyCity Ate.</p>` +
    `<ul><li><b>Código:</b> ${escapar(codigo(r))}</li><li><b>Tipo:</b> ${escapar(r.category)}</li>` +
    `<li><b>Dirección:</b> ${escapar(r.address)}</li>` +
    (r.description ? `<li><b>Descripción:</b> ${escapar(r.description.slice(0, 300))}</li>` : "") +
    (lugares.length > 0 ? `<li><b>Cerca de:</b> ${escapar(lugares.join(", "))}</li>` : "") +
    `</ul>` +
    (r.reasoning ? `<p>${escapar(r.reasoning)}</p>` : "") +
    `<p><a href="${escapar(enlacePanel(r.id))}">Abrir en el panel municipal</a></p>`;
  return { asunto: `Urgencia alta: ${r.category} en ${r.address}`.slice(0, 150), texto: lineas.join("\n"), html };
}

/** Se llama al crear un reporte. No lanza errores y no espera más de unos segundos. */
export async function avisarReporteUrgente(reporte, settings) {
  if (!settings?.alert_urgent) return 0;
  if (reporte.current_urgency !== "Alta" || reporte.verificacion_ubicacion === "fuera_jurisdiccion") return 0;
  try {
    return await conLimite(enviarAlPersonal(correoReporteUrgente(reporte)));
  } catch (error) {
    console.warn(`No se pudo avisar del reporte urgente: ${error.message}`);
    return 0;
  }
}

// ---------------------------------------------------------------------------------------------------
// Resumen diario de vencidos y resumen semanal

const diasDeEspera = (r, ahora) => Math.max(0, Math.floor((ahora - new Date(r.created_at).getTime()) / DIA_MS));

export function correoVencidos(vencidos, ahora = Date.now()) {
  const mostrados = vencidos.slice(0, MAX_EN_LISTA);
  const resto = vencidos.length - mostrados.length;
  const lineas = mostrados.map((r) => `- ${codigo(r)} · ${r.category} · ${r.address} · ${diasDeEspera(r, ahora)} días`);
  const cuantos = vencidos.length === 1 ? "1 reporte superó" : `${vencidos.length} reportes superaron`;
  return {
    asunto: `${vencidos.length} reporte${vencidos.length === 1 ? "" : "s"} vencido${vencidos.length === 1 ? "" : "s"} — FixMyCity Ate`,
    texto: [
      `Hoy ${cuantos} el plazo de atención de su categoría:`,
      ``,
      ...lineas,
      ...(resto > 0 ? [`... y ${resto} más.`] : []),
      ``,
      `Revísalos en el panel: ${enlacePanel()}`,
    ].join("\n"),
    html:
      `<p>Hoy <b>${escapar(cuantos)}</b> el plazo de atención de su categoría:</p><ul>` +
      mostrados
        .map((r) => `<li>${escapar(codigo(r))} · ${escapar(r.category)} · ${escapar(r.address)} · ${diasDeEspera(r, ahora)} días</li>`)
        .join("") +
      `</ul>${resto > 0 ? `<p>... y ${resto} más.</p>` : ""}<p><a href="${escapar(enlacePanel())}">Abrir el panel municipal</a></p>`,
  };
}

export function correoSemanal(e) {
  const filas = [
    ["Reportes recibidos esta semana", e.recibidos],
    ["Resueltos esta semana", e.resueltos],
    ["Pendientes en total", e.pendientes],
    ["De ellos, vencidos", e.vencidos],
    ["De ellos, de urgencia alta", e.urgentes],
  ];
  return {
    asunto: `Resumen semanal — FixMyCity Ate`,
    texto: [`Resumen de los últimos 7 días en FixMyCity Ate:`, ``, ...filas.map(([n, v]) => `- ${n}: ${v}`), ``, `Panel: ${enlacePanel()}`].join("\n"),
    html:
      `<p>Resumen de los últimos 7 días en FixMyCity Ate:</p><ul>` +
      filas.map(([n, v]) => `<li>${escapar(n)}: <b>${v}</b></li>`).join("") +
      `</ul><p><a href="${escapar(enlacePanel())}">Abrir el panel municipal</a></p>`,
  };
}

/** Reclama el resumen (solo una petición gana); si no hay nada que mandar o falla el envío, devuelve el reclamo. */
async function enviarResumen(campo, cadaMs, armar) {
  const reclamo = await SettingsModel.reclamar(campo, cadaMs);
  if (!reclamo.ok) return 0;
  let enviados = 0;
  try {
    const correo = await armar();
    enviados = correo ? await conLimite(enviarAlPersonal(correo)) : 0;
  } catch (error) {
    console.warn(`No se pudo preparar el resumen (${campo}): ${error.message}`);
  }
  if (enviados === 0) await SettingsModel.devolverReclamo(campo, reclamo.previo);
  return enviados;
}

export async function resumenDeVencidos(ahora = Date.now()) {
  return enviarResumen("ultimo_aviso_vencidos_at", DIA_MS, async () => {
    const vencidos = await ReportModel.findVencidos();
    return vencidos.length > 0 ? correoVencidos(vencidos, ahora) : null;
  });
}

export async function resumenSemanal(ahora = Date.now()) {
  return enviarResumen("ultimo_resumen_semanal_at", SEMANA_MS, async () =>
    correoSemanal(await ReportModel.estadisticasDesde(new Date(ahora - SEMANA_MS).toISOString())),
  );
}

let ultimaRevision = 0;

/** Revisa si toca mandar el resumen diario o el semanal. Nunca lanza errores. */
export async function revisarAlertasProgramadas(ahora = Date.now()) {
  if (!env.isTest) {
    if (ahora - ultimaRevision < INTERVALO_REVISION_MS) return;
    ultimaRevision = ahora;
  }
  try {
    const settings = await SettingsService.get();
    if (settings.alert_overdue) await resumenDeVencidos(ahora);
    if (settings.alert_weekly) await resumenSemanal(ahora);
  } catch (error) {
    console.warn(`No se pudieron revisar los avisos por correo: ${error.message}`);
  }
}

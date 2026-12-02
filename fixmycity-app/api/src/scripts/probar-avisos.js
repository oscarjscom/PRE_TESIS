// Prueba que los avisos por correo del personal realmente LLEGAN, sin crear reportes ni tocar la base de datos.
// Manda a UNA dirección los tres correos (urgencia alta, vencidos y resumen semanal) con datos de ejemplo y el
// prefijo "[PRUEBA]" en el asunto, usando el mismo envío (Brevo o SMTP) y el mismo remitente que la API real.
//
// Uso, dentro de api/ y con api/.env configurado (BREVO_API_KEY y EMAIL_FROM, o SMTP_*):
//   npm run probar:avisos -- --revisar              solo revisa la configuración, no envía nada
//   npm run probar:avisos -- tu@correo.com --dry    muestra los tres correos en pantalla, no envía nada
//   npm run probar:avisos -- tu@correo.com          envía los tres correos de prueba a tu@correo.com
//
// Si el correo no llega, el error trae la causa más común (remitente sin verificar en Brevo, clave sin permiso de
// "Emails transaccionales" o IP no autorizada). Revisa también la carpeta de spam.
import { fileURLToPath } from "node:url";
import { env } from "../config/env.js";
import { sendEmail } from "../services/email.service.js";
import { correoReporteUrgente, correoSemanal, correoVencidos, esCorreoReal } from "../services/alerts.service.js";

const DIA_MS = 24 * 60 * 60 * 1000;

/** Los tres correos con datos de ejemplo (ningún dato real de la base). */
export function armarCorreosDePrueba(ahora = Date.now()) {
  const urgente = correoReporteUrgente({
    id: "00000000-0000-0000-0000-00000000ab12",
    folio: "EXP-PRUEBA1",
    category: "Bache",
    address: "Av. Central 1200, Vitarte (ejemplo)",
    description: "Bache profundo frente al colegio, los carros se desvían. (Datos de ejemplo)",
    reasoning: "Sugerencia orientativa: urgencia alta porque la descripción indica cerca de un lugar sensible, magnitud del daño.",
    lugares_cercanos: [{ tipo: "colegio", nombre: "I.E. de ejemplo", distancia_m: 40 }],
    urgencia_subida: true,
  });
  const vencidos = correoVencidos(
    [
      { id: "00000000-0000-0000-0000-00000000cd01", folio: "EXP-PRUEBA2", category: "Basura", address: "Jr. Los Pinos 210 (ejemplo)", created_at: new Date(ahora - 9 * DIA_MS).toISOString() },
      { id: "00000000-0000-0000-0000-00000000cd02", folio: "EXP-PRUEBA3", category: "Alumbrado", address: "Av. Nicolás Ayllón 4520 (ejemplo)", created_at: new Date(ahora - 12 * DIA_MS).toISOString() },
    ],
    ahora,
  );
  const semanal = correoSemanal({ recibidos: 14, resueltos: 6, pendientes: 22, vencidos: 2, urgentes: 3 });
  return [urgente, vencidos, semanal].map((c) => ({ ...c, asunto: `[PRUEBA] ${c.asunto}` }));
}

/** Qué falta para poder enviar correo (lista vacía = todo listo). */
export function problemasDeConfiguracion() {
  const problemas = [];
  const hayBrevo = Boolean(env.brevoApiKey);
  const haySmtp = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
  if (!hayBrevo && !haySmtp) problemas.push("Falta BREVO_API_KEY (o SMTP_HOST, SMTP_USER y SMTP_PASS) en api/.env.");
  if (!env.emailFrom || /fixmycity\.local/.test(env.emailFrom)) {
    problemas.push("EMAIL_FROM no está configurado: usa un remitente verificado en Brevo, por ejemplo \"FixMyCity Ate <tu-correo@dominio.com>\".");
  }
  return problemas;
}

async function main() {
  const args = process.argv.slice(2);
  const soloRevisar = args.includes("--revisar");
  const dry = args.includes("--dry");
  const destino = args.find((a) => !a.startsWith("--"));

  const problemas = problemasDeConfiguracion();
  console.log(`Proveedor: ${env.brevoApiKey ? "Brevo (API)" : env.smtpHost ? `SMTP (${env.smtpHost})` : "sin configurar"}`);
  console.log(`Remitente: ${env.emailFrom}`);
  console.log(
    `Destinatarios reales de los avisos: ${env.alertasDestinatarios.length > 0 ? env.alertasDestinatarios.join(", ") : "las cuentas de administrador (ALERTAS_DESTINATARIOS está vacío)"}`,
  );
  if (problemas.length > 0) {
    console.log("\nProblemas de configuración:");
    for (const p of problemas) console.log(`  - ${p}`);
  }
  if (soloRevisar) return process.exit(problemas.length > 0 ? 1 : 0);

  if (!destino) {
    console.error("\nIndica a qué correo mandar la prueba: npm run probar:avisos -- tu@correo.com");
    return process.exit(1);
  }
  if (!esCorreoReal(destino)) {
    console.error(`\n"${destino}" no parece un correo real (los dominios de prueba como example.com se omiten).`);
    return process.exit(1);
  }

  const correos = armarCorreosDePrueba();
  if (dry) {
    for (const c of correos) console.log(`\n--- ${c.asunto}\n${c.texto}`);
    console.log("\n(--dry: no se envió nada)");
    return;
  }
  if (problemas.length > 0) return process.exit(1);

  console.log(`\nEnviando ${correos.length} correos de prueba a ${destino}...`);
  let fallos = 0;
  for (const c of correos) {
    try {
      await sendEmail({ to: destino, subject: c.asunto, text: c.texto, html: c.html });
      console.log(`  enviado: ${c.asunto}`);
    } catch (error) {
      fallos++;
      console.error(`  FALLÓ: ${c.asunto}\n    ${error.message}`);
    }
  }
  console.log(
    fallos === 0
      ? "\nListo. Revisa la bandeja (y spam) de " + destino + ". Si llegaron los tres, los avisos reales también llegarán."
      : `\n${fallos} correo(s) no se enviaron. Causas habituales: remitente sin verificar en Brevo, clave sin permiso de "Emails transaccionales", o la IP no autorizada (Security > Authorized IPs debe estar desactivado).`,
  );
  process.exit(fallos === 0 ? 0 : 1);
}

// Solo corre al ejecutar el archivo (no cuando las pruebas importan sus funciones).
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

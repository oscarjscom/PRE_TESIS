import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

let transporter = null;

// Un solo transporte SMTP para todo el proceso. Se crea recién al primer
// envío, no al importar el módulo, para que los tests puedan mockear este
// archivo sin necesitar SMTP_*.
function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    const err = new Error("Falta configurar BREVO_API_KEY (o SMTP_HOST/SMTP_USER/SMTP_PASS)");
    err.status = 503;
    throw err;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    });
  }
  return transporter;
}

// "FixMyCity Ate <correo@dominio.com>" -> { name, email }
function parseFrom(from) {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(from);
  return match ? { name: match[1] || undefined, email: match[2] } : { email: from.trim() };
}

// Brevo se usa por HTTPS (puerto 443): los hostings suelen bloquear la salida
// SMTP (587/465) pero casi nunca el 443. El remitente tiene que estar
// verificado en el panel de Brevo (Senders & IP).
async function sendWithBrevo(message) {
  let response;
  try {
    response = await fetch(BREVO_URL, {
      method: "POST",
      headers: { "api-key": env.brevoApiKey, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: parseFrom(env.emailFrom),
        to: [{ email: message.to }],
        subject: message.subject,
        textContent: message.text,
        htmlContent: message.html,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    const err = new Error("No se pudo contactar a Brevo");
    err.status = 503;
    throw err;
  }
  if (!response.ok) {
    const detalle = await response.text().catch(() => "");
    const err = new Error(`Brevo respondió ${response.status}: ${detalle.slice(0, 200)}`);
    err.status = 503;
    throw err;
  }
}

async function send(message) {
  if (env.brevoApiKey) return sendWithBrevo(message);
  await getTransporter().sendMail({ from: env.emailFrom, ...message });
}

/** Envío genérico { to, subject, text, html }. Lo usan los avisos al personal (alerts.service.js). */
export async function sendEmail(message) {
  await send(message);
}

export async function sendPasswordResetEmail(to, resetUrl) {
  await send({
    to,
    subject: "Restablece tu contraseña — FixMyCity Ate",
    text:
      `Pediste restablecer tu contraseña en FixMyCity Ate.\n\n` +
      `Entra a este enlace (vence en ${env.resetTokenExpiresInMinutes} minutos):\n${resetUrl}\n\n` +
      `Si no fuiste tú, ignora este correo: tu contraseña sigue siendo la misma.`,
    html:
      `<p>Pediste restablecer tu contraseña en FixMyCity Ate.</p>` +
      `<p><a href="${resetUrl}">Restablecer contraseña</a> (vence en ${env.resetTokenExpiresInMinutes} minutos)</p>` +
      `<p>Si no fuiste tú, ignora este correo: tu contraseña sigue siendo la misma.</p>`,
  });
}

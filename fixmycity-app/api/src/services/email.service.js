import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

// Un solo transporte SMTP para todo el proceso (nodemailer ya hace pooling de
// conexiones por dentro). Se crea recién al primer envío, no al importar el
// módulo, para que los tests puedan mockear este archivo sin necesitar SMTP_*.
function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    const err = new Error("Falta configurar SMTP_HOST/SMTP_USER/SMTP_PASS");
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

export async function sendPasswordResetEmail(to, resetUrl) {
  await getTransporter().sendMail({
    from: env.emailFrom,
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

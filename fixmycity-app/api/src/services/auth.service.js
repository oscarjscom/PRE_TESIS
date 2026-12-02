import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.model.js";
import { RefreshTokenModel } from "../models/refresh-token.model.js";
import { PasswordResetTokenModel } from "../models/password-reset-token.model.js";
import { env } from "../config/env.js";
import { consultarDni, nombreCoincide } from "./reniec.service.js";
import { sendPasswordResetEmail } from "./email.service.js";
import { hashDni } from "../utils/hash.util.js";
import { generateToken, hashToken } from "../utils/token.util.js";

function toPublicUser(user) {
  const { password_hash, dni_hash, ...publicUser } = user;
  return publicUser;
}

function cuentaDesactivada() {
  const err = new Error("Esta cuenta está desactivada. Comunícate con la municipalidad.");
  err.status = 403;
  return err;
}

function diasDesdeAhora(dias) {
  return new Date(Date.now() + dias * 24 * 60 * 60 * 1000).toISOString();
}

// El access token (corto, 7 días) nunca se guarda en la base: se valida solo
// con la firma, como hasta ahora. El refresh token (largo, 30 días) sí vive
// en "refresh_token" como hash, para poder revocarlo (logout, cambio de clave).
async function issueTokens(user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
  const refreshToken = generateToken();
  await RefreshTokenModel.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: diasDesdeAhora(env.refreshTokenExpiresInDays),
  });
  return { token, refreshToken };
}

// Verifica un DNI contra RENIEC y devuelve los campos de verificación a guardar
// en el usuario. Nunca lanza por una caída del servicio externo: en ese caso
// deja la cuenta en "pendiente" para que se pueda reintentar luego (modo degradado).
async function verificarDni(dni, nombreDeclarado, excludeUserId = null) {
  const dniHash = hashDni(dni);
  const yaRegistrado = await UserModel.findByDniHash(dniHash);
  if (yaRegistrado && yaRegistrado.id !== excludeUserId) {
    const err = new Error("Ya existe una cuenta verificada con este DNI");
    err.status = 409;
    throw err;
  }

  try {
    const persona = await consultarDni(dni);
    const coincide = nombreCoincide(nombreDeclarado, persona.fullName);
    return {
      dniHash,
      identidadVerificada: coincide ? "verificada" : "no_coincide",
      nombreReniec: persona.fullName,
      verificadoAt: new Date().toISOString(),
    };
  } catch (err) {
    if (err.status === 503) {
      // Servicio de RENIEC caído/sin cuota: no bloqueamos el registro.
      return { dniHash, identidadVerificada: "pendiente", nombreReniec: null, verificadoAt: null };
    }
    // 404: el DNI no existe en RENIEC. Tampoco bloqueamos, pero queda marcado
    // para que la municipalidad lo vea y el usuario pueda corregir el número.
    return { dniHash, identidadVerificada: "no_coincide", nombreReniec: null, verificadoAt: null };
  }
}

export const AuthService = {
  async register({ name, phone, email, password, dni }) {
    if (!password || password.length < 8) {
      throw new Error("La contraseña debe tener al menos 8 caracteres");
    }
    const existing = await UserModel.findByEmail(email);
    if (existing) throw new Error("El correo ya está registrado");

    const verificacion = dni
      ? await verificarDni(dni, name)
      : { dniHash: null, identidadVerificada: "pendiente", nombreReniec: null, verificadoAt: null };

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      phone,
      email,
      passwordHash,
      // El registro público siempre crea cuentas de vecino. El rol "administrador"
      // nunca se acepta desde el body: se asigna aparte (a mano en Supabase).
      role: "usuario",
      ...verificacion,
    });
    return toPublicUser(user);
  },

  async login({ email, password }) {
    const user = await UserModel.findByEmail(email);
    if (!user) throw new Error("Credenciales inválidas");
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new Error("Credenciales inválidas");
    // Se avisa solo después de comprobar la contraseña, para no revelar a un desconocido qué cuentas existen o están desactivadas.
    if (user.activo === false) throw cuentaDesactivada();
    const { token, refreshToken } = await issueTokens(user);
    return { token, refreshToken, user: toPublicUser(user) };
  },

  // Rotación: el refresh token usado se revoca y se entrega uno nuevo, así que
  // un refresh token robado y reutilizado deja de servir en cuanto el legítimo
  // lo usa una vez más (y viceversa, lo que delata el robo).
  async refresh(refreshToken) {
    const stored = await RefreshTokenModel.findValidByHash(hashToken(refreshToken));
    if (!stored) throw new Error("Sesión vencida: inicia sesión de nuevo");
    const user = await UserModel.findById(stored.user_id);
    if (!user) throw new Error("Sesión vencida: inicia sesión de nuevo");
    if (user.activo === false) throw cuentaDesactivada();
    await RefreshTokenModel.revokeByHash(hashToken(refreshToken));
    const tokens = await issueTokens(user);
    return { ...tokens, user: toPublicUser(user) };
  },

  async logout(refreshToken) {
    if (refreshToken) await RefreshTokenModel.revokeByHash(hashToken(refreshToken));
  },

  // Siempre resuelve igual, exista o no ese correo: si no, no hace nada por
  // dentro. Así la respuesta no deja adivinar qué correos están registrados.
  async forgotPassword(email) {
    const user = await UserModel.findByEmail(email);
    if (!user || user.activo === false) return;

    const rawToken = generateToken();
    await PasswordResetTokenModel.create({
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + env.resetTokenExpiresInMinutes * 60 * 1000).toISOString(),
    });
    const resetUrl = `${env.frontendUrl}/restablecer-contrasena?token=${rawToken}`;
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (err) {
      // No se le puede decir al usuario "el correo no llegó" sin delatar que
      // sí existe esa cuenta: se registra en el log del servidor y listo.
      console.error("No se pudo enviar el correo de recuperación:", err.message);
    }
  },

  async resetPassword(rawToken, newPassword) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error("La contraseña debe tener al menos 8 caracteres");
    }
    const stored = await PasswordResetTokenModel.findValidByHash(hashToken(rawToken));
    if (!stored) throw new Error("El enlace no es válido o ya venció");

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(stored.user_id, passwordHash);
    await PasswordResetTokenModel.markUsed(stored.id);
    // Si alguien restablece la clave es, muchas veces, porque sospecha que la
    // cuenta estaba comprometida: se cierran todas las sesiones existentes.
    await RefreshTokenModel.revokeAllForUser(stored.user_id);
  },

  /**
   * Cambia la contraseña de quien tiene la sesión abierta (pide la actual). Cierra todas las demás sesiones y
   * entrega un par de tokens nuevo para que esta siga abierta.
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await UserModel.findById(userId);
    if (!user) throw Object.assign(new Error("Usuario no encontrado"), { status: 404 });
    const actualCorrecta =
      typeof currentPassword === "string" && currentPassword !== "" && (await bcrypt.compare(currentPassword, user.password_hash));
    if (!actualCorrecta) throw new Error("La contraseña actual no es correcta");
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      throw new Error("La contraseña nueva debe tener al menos 8 caracteres");
    }
    // bcrypt solo lee los primeros 72 bytes: una clave más larga daría una falsa sensación de seguridad.
    if (Buffer.byteLength(newPassword) > 72) throw new Error("La contraseña nueva no puede superar los 72 caracteres");
    if (newPassword === currentPassword) throw new Error("La contraseña nueva debe ser distinta de la actual");

    await UserModel.updatePassword(userId, await bcrypt.hash(newPassword, 10));
    await RefreshTokenModel.revokeAllForUser(userId);
    return issueTokens(user);
  },

  async updateCargo(userId, cargo) {
    const updated = await UserModel.updateCargo(userId, cargo);
    return toPublicUser(updated);
  },

  // Permite reintentar la verificación de identidad desde el perfil cuando el
  // registro quedó en modo degradado (servicio de RENIEC caído en su momento)
  // o cuando el usuario corrige un DNI mal escrito.
  async verificarIdentidad(userId, dni) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("Usuario no encontrado");
    if (user.identidad_verificada === "verificada") {
      throw new Error("Esta cuenta ya tiene la identidad verificada");
    }
    const verificacion = await verificarDni(dni, user.name, userId);
    const updated = await UserModel.updateVerification(userId, verificacion);
    return toPublicUser(updated);
  },
};

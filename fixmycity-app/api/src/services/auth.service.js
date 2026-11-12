import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.model.js";
import { env } from "../config/env.js";
import { consultarDni, nombreCoincide } from "./reniec.service.js";
import { hashDni } from "../utils/hash.util.js";

function toPublicUser(user) {
  const { password_hash, dni_hash, ...publicUser } = user;
  return publicUser;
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
    const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });
    return { token, user: toPublicUser(user) };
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

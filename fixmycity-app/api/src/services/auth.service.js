import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.model.js";
import { env } from "../config/env.js";

function toPublicUser(user) {
  const { password_hash, ...publicUser } = user;
  return publicUser;
}

export const AuthService = {
  async register({ name, phone, email, password }) {
    if (!password || password.length < 8) {
      throw new Error("La contraseña debe tener al menos 8 caracteres");
    }
    const existing = await UserModel.findByEmail(email);
    if (existing) throw new Error("El correo ya está registrado");
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      phone,
      email,
      passwordHash,
      // El registro público siempre crea cuentas de vecino. El rol "administrador"
      // nunca se acepta desde el body: se asigna aparte (a mano en Supabase).
      role: "usuario",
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
};

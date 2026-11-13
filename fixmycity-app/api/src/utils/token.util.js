import { createHash, randomBytes } from "node:crypto";

// Los tokens de refresh y de recuperación de contraseña viajan al cliente
// (URL del correo, body del refresh) pero en la base solo se guarda su hash
// sha256 — igual que el DNI (ver hash.util.js): si alguien lee la tabla no
// puede usar esas filas para autenticarse.
export function generateToken() {
  return randomBytes(32).toString("hex");
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

import { createHash } from "node:crypto";
import { env } from "../config/env.js";

// El DNI nunca se guarda: solo su hash, para poder detectar cuentas duplicadas
// sin conservar el número real (minimización de datos, Ley 29733).
export function hashDni(dni) {
  return createHash("sha256").update(`${env.dniHashSalt}:${dni}`).digest("hex");
}

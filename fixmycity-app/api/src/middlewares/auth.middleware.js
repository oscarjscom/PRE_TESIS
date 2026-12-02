import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { UserModel } from "../models/user.model.js";

// Una cuenta desactivada deja de servir de inmediato aunque su token (de hasta 7 días) siga vigente.
// Para no consultar la base en cada petición, se recuerda si la cuenta está activa durante 30 segundos por
// instancia; al desactivar o reactivar una cuenta se olvida esa respuesta (olvidarCuenta).
const MEMORIA_MS = 30 * 1000;
const cuentas = new Map();

export function olvidarCuenta(id) {
  cuentas.delete(id);
}

async function cuentaActiva(id) {
  const guardada = cuentas.get(id);
  if (guardada && Date.now() - guardada.cuando < MEMORIA_MS) return guardada.activa;
  const activa = await UserModel.isActivo(id);
  cuentas.set(id, { activa, cuando: Date.now() });
  return activa;
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token no proporcionado" });
  }
  const token = header.replace("Bearer ", "");
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
  try {
    if (!(await cuentaActiva(payload.sub))) {
      return res.status(401).json({ message: "Esta cuenta está desactivada" });
    }
  } catch (err) {
    return next(err);
  }
  req.user = payload;
  next();
}

// Para rutas públicas que muestran más al personal: si la llamada trae un token válido de una cuenta activa, deja
// el usuario en req.user; si no trae token, es inválido o la cuenta está desactivada, sigue como anónima (nunca da 401).
export async function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      const payload = jwt.verify(header.replace("Bearer ", ""), env.jwtSecret);
      if (await cuentaActiva(payload.sub)) req.user = payload;
    } catch {
      // token inválido o vencido, o no se pudo comprobar la cuenta: se trata como anónima
    }
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "No tienes permiso para esta acción" });
    }
    next();
  };
}

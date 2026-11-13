import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

// En las pruebas automatizadas muchas peticiones legítimas salen de la misma
// "IP" en segundos: el límite no tiene nada que medir ahí, así que se desactiva.
const skipEnPruebas = () => env.isTest;

// Limita intentos de login/registro por IP para dificultar fuerza bruta de contraseñas.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipEnPruebas,
  message: { message: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." },
});

// Limita la creación de reportes por IP para que una cuenta no inunde el panel
// municipal de reportes falsos.
export const createReportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipEnPruebas,
  message: {
    message: "Alcanzaste el límite de reportes por hora. Inténtalo de nuevo más tarde.",
  },
});

// /auth/consultar-dni es, en los hechos, un oráculo público "dame el nombre de
// este DNI" (no pide contraseña). Va más estricto que authLimiter para que no
// sirva para cosechar nombres en masa probando DNIs al voleo.
export const dniLookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipEnPruebas,
  message: {
    message: "Demasiadas consultas de DNI. Espera unos minutos e inténtalo de nuevo.",
  },
});

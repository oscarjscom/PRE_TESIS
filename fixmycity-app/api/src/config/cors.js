import { env } from "./env.js";

export const corsOptions = {
  origin: env.corsOrigin,
  credentials: true,
  // Encabezados de la lista paginada (GET /api/reports?limite=...): sin esto el navegador no deja leerlos.
  exposedHeaders: ["X-Total-Count", "X-Page", "X-Per-Page", "X-Total-Pages"],
};

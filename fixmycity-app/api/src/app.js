import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors.js";
import { env } from "./config/env.js";
import { authLimiter } from "./middlewares/rate-limit.middleware.js";
import { authRouter } from "./routes/auth.routes.js";
import { reportsRouter } from "./routes/reports.routes.js";
import { zonesRouter } from "./routes/zones.routes.js";
import { settingsRouter } from "./routes/settings.routes.js";
import { avisosRouter } from "./routes/avisos.routes.js";
import { usersRouter } from "./routes/users.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

export const app = express();

// La API corre detrás del proxy de Vercel. Sin esto, express ve la IP del proxy como la de TODOS los clientes y los
// límites de uso (login, registro, reportes por hora, consultas de DNI...) se compartirían entre todos los usuarios:
// 20 intentos de login en total cada 15 minutos para el sistema entero. Con 1 salto de confianza, cada cliente cuenta aparte.
app.set("trust proxy", env.trustProxy);

app.use(cors(corsOptions));
// 10mb: las fotos de los reportes viajan como string base64 en el body.
app.use(express.json({ limit: "10mb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authLimiter, authRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/zones", zonesRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/avisos", avisosRouter);
app.use("/api/users", usersRouter);

app.use(errorHandler);

import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors.js";
import { authLimiter } from "./middlewares/rate-limit.middleware.js";
import { authRouter } from "./routes/auth.routes.js";
import { reportsRouter } from "./routes/reports.routes.js";
import { zonesRouter } from "./routes/zones.routes.js";
import { settingsRouter } from "./routes/settings.routes.js";
import { avisosRouter } from "./routes/avisos.routes.js";
import { usersRouter } from "./routes/users.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

export const app = express();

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

import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors.js";
import { authRouter } from "./routes/auth.routes.js";
import { reportsRouter } from "./routes/reports.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

export const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/reports", reportsRouter);

app.use(errorHandler);

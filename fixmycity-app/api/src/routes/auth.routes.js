import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { dniLookupLimiter } from "../middlewares/rate-limit.middleware.js";

export const authRouter = Router();

authRouter.get("/consultar-dni", dniLookupLimiter, AuthController.consultarDni);
authRouter.post("/register", AuthController.register);
authRouter.post("/login", AuthController.login);
authRouter.post("/verificar-identidad", requireAuth, AuthController.verificarIdentidad);

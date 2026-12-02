import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { dniLookupLimiter, forgotPasswordLimiter } from "../middlewares/rate-limit.middleware.js";

export const authRouter = Router();

authRouter.get("/consultar-dni", dniLookupLimiter, AuthController.consultarDni);
authRouter.post("/register", AuthController.register);
authRouter.post("/login", AuthController.login);
authRouter.post("/refresh", AuthController.refresh);
authRouter.post("/logout", AuthController.logout);
authRouter.post("/forgot-password", forgotPasswordLimiter, AuthController.forgotPassword);
authRouter.post("/reset-password", AuthController.resetPassword);
authRouter.post("/verificar-identidad", requireAuth, AuthController.verificarIdentidad);
authRouter.patch("/cargo", requireAuth, AuthController.updateCargo);
authRouter.patch("/password", requireAuth, AuthController.changePassword);

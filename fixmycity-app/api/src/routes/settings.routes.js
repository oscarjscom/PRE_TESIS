import { Router } from "express";
import { SettingsController } from "../controllers/settings.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

export const settingsRouter = Router();

settingsRouter.get("/", requireAuth, requireRole("administrador"), SettingsController.get);
settingsRouter.patch("/", requireAuth, requireRole("administrador"), SettingsController.update);

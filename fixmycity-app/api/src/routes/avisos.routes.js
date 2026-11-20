import { Router } from "express";
import { AvisosController } from "../controllers/avisos.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

export const avisosRouter = Router();

avisosRouter.get("/", AvisosController.list);
avisosRouter.post("/", requireAuth, requireRole("administrador"), AvisosController.create);

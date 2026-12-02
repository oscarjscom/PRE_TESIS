import { Router } from "express";
import { ReportsController } from "../controllers/reports.controller.js";
import { optionalAuth, requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { analyzePhotoLimiter, createReportLimiter } from "../middlewares/rate-limit.middleware.js";

export const reportsRouter = Router();

reportsRouter.get("/", optionalAuth, ReportsController.list);
reportsRouter.post(
  "/analizar-foto",
  requireAuth,
  requireRole("usuario"),
  analyzePhotoLimiter,
  ReportsController.analizarFoto,
);
reportsRouter.get("/:id", optionalAuth, ReportsController.getById);
reportsRouter.post(
  "/",
  requireAuth,
  requireRole("usuario"),
  createReportLimiter,
  ReportsController.create,
);
reportsRouter.patch(
  "/:id/status",
  requireAuth,
  requireRole("administrador"),
  ReportsController.changeStatus,
);
reportsRouter.patch(
  "/:id/classification",
  requireAuth,
  requireRole("administrador"),
  ReportsController.changeClassification,
);
reportsRouter.patch(
  "/:id/entidad",
  requireAuth,
  requireRole("administrador"),
  ReportsController.derivar,
);
reportsRouter.post(
  "/:id/notes",
  requireAuth,
  requireRole("administrador"),
  ReportsController.addNote,
);
reportsRouter.patch(
  "/:id/visto",
  requireAuth,
  requireRole("administrador"),
  ReportsController.marcarVisto,
);

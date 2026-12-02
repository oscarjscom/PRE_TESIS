import { Router } from "express";
import { ReportsController } from "../controllers/reports.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { createReportLimiter } from "../middlewares/rate-limit.middleware.js";

export const reportsRouter = Router();

reportsRouter.get("/", ReportsController.list);
reportsRouter.get("/:id", ReportsController.getById);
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

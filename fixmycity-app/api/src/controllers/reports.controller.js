import { ReportsService } from "../services/reports.service.js";

export const ReportsController = {
  async list(req, res, next) {
    try {
      res.json(await ReportsService.list());
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const report = await ReportsService.getById(req.params.id);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const report = await ReportsService.create({ ...req.body, reporter_id: req.user.sub });
      res.status(201).json(report);
    } catch (err) {
      next(err);
    }
  },

  async changeStatus(req, res, next) {
    try {
      const report = await ReportsService.changeStatus(req.params.id, req.body.status);
      res.json(report);
    } catch (err) {
      next(err);
    }
  },
};

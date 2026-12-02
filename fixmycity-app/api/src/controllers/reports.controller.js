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
      const report = await ReportsService.changeStatus(req.params.id, req.body.status, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async marcarVisto(req, res, next) {
    try {
      const report = await ReportsService.marcarVisto(req.params.id, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async changeClassification(req, res, next) {
    try {
      const report = await ReportsService.changeClassification(req.params.id, req.body ?? {}, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.json(report);
    } catch (err) {
      next(err);
    }
  },

  async addNote(req, res, next) {
    try {
      const note = String(req.body.note ?? "").trim();
      if (!note) return res.status(400).json({ message: "La nota no puede estar vacía" });
      if (note.length > 500) {
        return res.status(400).json({ message: "La nota no puede superar los 500 caracteres" });
      }
      const report = await ReportsService.addNote(req.params.id, note, req.user.sub);
      if (!report) return res.status(404).json({ message: "Reporte no encontrado" });
      res.status(201).json(report);
    } catch (err) {
      next(err);
    }
  },
};

import { AvisoService } from "../services/aviso.service.js";

export const AvisosController = {
  async list(req, res, next) {
    try {
      res.json(await AvisoService.list());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const aviso = await AvisoService.create(req.body);
      res.status(201).json(aviso);
    } catch (err) {
      next(err);
    }
  },
};

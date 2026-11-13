import { ZonesService } from "../services/zones.service.js";

export const ZonesController = {
  async list(req, res, next) {
    try {
      res.json(await ZonesService.list());
    } catch (err) {
      next(err);
    }
  },
};

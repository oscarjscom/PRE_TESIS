import { SettingsService } from "../services/settings.service.js";

export const SettingsController = {
  async get(req, res, next) {
    try {
      res.json(await SettingsService.get());
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      res.json(await SettingsService.update(req.body));
    } catch (err) {
      next(err);
    }
  },
};

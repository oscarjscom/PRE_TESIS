import { ZoneModel } from "../models/zone.model.js";

export const ZonesService = {
  list: () => ZoneModel.findAll(),
};

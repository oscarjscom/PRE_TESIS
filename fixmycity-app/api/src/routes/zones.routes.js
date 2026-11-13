import { Router } from "express";
import { ZonesController } from "../controllers/zones.controller.js";

export const zonesRouter = Router();

zonesRouter.get("/", ZonesController.list);

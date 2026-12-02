import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";
import { UsersService } from "../services/users.service.js";

export const usersRouter = Router();

// Todo lo de esta ruta es solo para administradores.
usersRouter.use(requireAuth, requireRole("administrador"));

// GET /api/users?q=texto&rol=usuario|administrador&activo=true|false
usersRouter.get("/", async (req, res, next) => {
  try {
    const { q, rol, activo } = req.query;
    res.json(
      await UsersService.list({
        q: typeof q === "string" ? q.slice(0, 100) : undefined,
        rol: ["usuario", "administrador"].includes(rol) ? rol : undefined,
        activo: activo === "true" ? true : activo === "false" ? false : undefined,
      }),
    );
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id/estado   { "activo": false }
usersRouter.patch("/:id/estado", async (req, res, next) => {
  try {
    res.json(await UsersService.cambiarEstado(req.params.id, req.body?.activo, req.user.sub));
  } catch (err) {
    next(err);
  }
});

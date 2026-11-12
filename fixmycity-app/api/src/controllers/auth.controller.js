import { AuthService } from "../services/auth.service.js";
import { consultarDni } from "../services/reniec.service.js";

export const AuthController = {
  async register(req, res, next) {
    try {
      const user = await AuthService.register(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const result = await AuthService.login(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async verificarIdentidad(req, res, next) {
    try {
      const user = await AuthService.verificarIdentidad(req.user.sub, req.body.dni);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },

  // Autocompletar el nombre en el formulario de registro a partir del DNI,
  // antes de crear la cuenta. No guarda nada: es solo una consulta.
  async consultarDni(req, res, next) {
    try {
      const dni = String(req.query.numero ?? "").trim();
      if (!/^\d{8}$/.test(dni)) {
        return res.status(400).json({ message: "El DNI debe tener 8 dígitos" });
      }
      const persona = await consultarDni(dni);
      res.json({ fullName: persona.fullName });
    } catch (err) {
      next(err);
    }
  },
};

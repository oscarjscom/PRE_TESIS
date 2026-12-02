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

  async refresh(req, res, next) {
    try {
      const refreshToken = String(req.body.refreshToken ?? "").trim();
      if (!refreshToken) return res.status(400).json({ message: "Falta refreshToken" });
      const result = await AuthService.refresh(refreshToken);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req, res, next) {
    try {
      const tokens = await AuthService.changePassword(req.user.sub, req.body?.currentPassword, req.body?.newPassword);
      res.json(tokens);
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      await AuthService.logout(String(req.body.refreshToken ?? "").trim());
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      await AuthService.forgotPassword(String(req.body.email ?? "").trim());
      res.json({ message: "Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña." });
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      await AuthService.resetPassword(String(req.body.token ?? "").trim(), req.body.password);
      res.json({ message: "Tu contraseña se actualizó. Ya puedes iniciar sesión." });
    } catch (err) {
      next(err);
    }
  },

  async updateCargo(req, res, next) {
    try {
      const cargo = String(req.body.cargo ?? "").trim();
      if (cargo.length > 100) {
        return res.status(400).json({ message: "El cargo no puede superar los 100 caracteres" });
      }
      const user = await AuthService.updateCargo(req.user.sub, cargo || null);
      res.json(user);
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

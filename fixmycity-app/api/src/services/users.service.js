import { RefreshTokenModel } from "../models/refresh-token.model.js";
import { UserModel } from "../models/user.model.js";
import { olvidarCuenta } from "../middlewares/auth.middleware.js";

// Administración de cuentas (solo personal): ver quién tiene cuenta y desactivarla o reactivarla.
// Desactivar NO borra nada: la cuenta y sus reportes siguen ahí; solo deja de poder entrar.

function error(status, mensaje) {
  const err = new Error(mensaje);
  err.status = status;
  return err;
}

export const UsersService = {
  /** Lista de cuentas sin datos sensibles. `q` filtra por nombre o correo; `rol` y `activo` también filtran. */
  async list({ q, rol, activo } = {}) {
    let usuarios = await UserModel.findTodosPublicos();
    const texto = q?.trim().toLowerCase();
    if (texto) usuarios = usuarios.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(texto));
    if (rol) usuarios = usuarios.filter((u) => u.role === rol);
    if (activo !== undefined) usuarios = usuarios.filter((u) => u.activo === activo);
    return usuarios;
  },

  /** Desactiva o reactiva una cuenta. Al desactivar también se cierran todas sus sesiones. */
  async cambiarEstado(id, activo, porId) {
    if (typeof activo !== "boolean") throw error(400, "activo debe ser true o false");
    if (id === porId && activo === false) throw error(400, "No puedes desactivar tu propia cuenta");

    const usuario = await UserModel.findById(id);
    if (!usuario) throw error(404, "Usuario no encontrado");

    await UserModel.setActivo(id, activo, porId);
    if (!activo) await RefreshTokenModel.revokeAllForUser(id);
    olvidarCuenta(id);
    return (await UserModel.findTodosPublicos()).find((u) => u.id === id);
  },
};

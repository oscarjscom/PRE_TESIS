import { SettingsModel } from "../models/settings.model.js";

const CAMPOS_BOOLEANOS = [
  "ai_classify",
  "ai_priority",
  "ai_entity",
  "ai_duplicates",
  "alert_urgent",
  "alert_overdue",
  "alert_weekly",
];

function errorDeValidacion(mensaje) {
  const err = new Error(mensaje);
  err.status = 400;
  return err;
}

export const SettingsService = {
  get: () => SettingsModel.get(),

  async update(body) {
    const cambios = {};

    for (const campo of CAMPOS_BOOLEANOS) {
      if (campo in body) cambios[campo] = Boolean(body[campo]);
    }

    if ("ai_threshold" in body) {
      const valor = Number(body.ai_threshold);
      if (!Number.isInteger(valor) || valor < 50 || valor > 95) {
        throw errorDeValidacion("ai_threshold debe ser un entero entre 50 y 95");
      }
      cambios.ai_threshold = valor;
    }

    if ("duplicate_radius_m" in body) {
      const valor = Number(body.duplicate_radius_m);
      if (!Number.isInteger(valor) || valor < 10 || valor > 500) {
        throw errorDeValidacion("duplicate_radius_m debe ser un entero entre 10 y 500");
      }
      cambios.duplicate_radius_m = valor;
    }

    if ("deadlines" in body) {
      const { deadlines } = body;
      if (typeof deadlines !== "object" || deadlines === null || Array.isArray(deadlines)) {
        throw errorDeValidacion("deadlines debe ser un objeto {categoria: dias}");
      }
      for (const dias of Object.values(deadlines)) {
        if (!Number.isInteger(dias) || dias < 1 || dias > 90) {
          throw errorDeValidacion("Cada plazo de deadlines debe ser un entero entre 1 y 90 días");
        }
      }
      cambios.deadlines = deadlines;
    }

    if (Object.keys(cambios).length === 0) {
      throw errorDeValidacion("No se envió ningún campo válido para actualizar");
    }

    return SettingsModel.update(cambios);
  },
};

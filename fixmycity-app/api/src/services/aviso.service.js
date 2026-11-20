import { AvisoModel } from "../models/aviso.model.js";

const TIPOS_VALIDOS = ["mantenimiento", "novedad", "importante"];

function errorDeValidacion(mensaje) {
  const err = new Error(mensaje);
  err.status = 400;
  return err;
}

export const AvisoService = {
  list: () => AvisoModel.findAll(),

  create({ tipo, titulo, mensaje }) {
    if (!TIPOS_VALIDOS.includes(tipo)) {
      throw errorDeValidacion(`tipo debe ser uno de: ${TIPOS_VALIDOS.join(", ")}`);
    }
    const tituloLimpio = String(titulo ?? "").trim();
    const mensajeLimpio = String(mensaje ?? "").trim();
    if (!tituloLimpio) throw errorDeValidacion("El título no puede estar vacío");
    if (tituloLimpio.length > 150) throw errorDeValidacion("El título no puede superar los 150 caracteres");
    if (!mensajeLimpio) throw errorDeValidacion("El mensaje no puede estar vacío");
    if (mensajeLimpio.length > 1000) throw errorDeValidacion("El mensaje no puede superar los 1000 caracteres");

    return AvisoModel.create({ tipo, titulo: tituloLimpio, mensaje: mensajeLimpio });
  },
};

// Los errores de Postgres/Supabase traen `code`, `details` o `hint`: su mensaje habla de
// tablas y columnas internas, así que nunca se le devuelve tal cual al usuario.
// 22xxx (dato mal formado, ej. un uuid inválido) y 23xxx (restricción, ej. zona inexistente)
// son culpa de lo que mandó el cliente: 400. Cualquier otro es un fallo nuestro: 500.
function esErrorDeBaseDeDatos(err) {
  return typeof err?.code === "string" && (err.details !== undefined || err.hint !== undefined);
}

export function errorHandler(err, req, res, next) {
  console.error(err);

  if (esErrorDeBaseDeDatos(err)) {
    if (/^(22|23)/.test(err.code)) {
      return res.status(400).json({ message: "Datos inválidos o incompletos" });
    }
    return res.status(500).json({ message: "Error interno del servidor" });
  }

  // Cuerpo JSON mal formado o demasiado grande (lo lanza express.json): ya trae su status.
  const status = err.status || err.statusCode || 400;
  res.status(status).json({ message: err.message || "Error inesperado" });
}

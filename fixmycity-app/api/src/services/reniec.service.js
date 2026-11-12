import { env } from "../config/env.js";

const DECOLECTA_URL = "https://api.decolecta.com/v1/reniec/dni";

// Decolecta es un proveedor intermediario con convenio para consultar RENIEC
// (la API oficial de RENIEC no es de acceso público). Solo devuelve nombres,
// nunca domicilio: por eso el distrito del reporte se calcula aparte, a partir
// del GPS, no del domicilio de quien lo envía (ver geocoding.service.js).
//
// Lanza un error cuyo `.status` distingue:
//   404 -> el DNI no existe en RENIEC (dato del usuario, no falla del servicio)
//   503 -> el servicio no respondió (caída, timeout, cuota agotada): quien llama
//          debe tratarlo como "no se pudo verificar ahora" y no bloquear al usuario.
export async function consultarDni(dni) {
  if (!env.decolectaApiKey) {
    const err = new Error("Falta configurar DECOLECTA_API_KEY");
    err.status = 503;
    throw err;
  }

  let response;
  try {
    response = await fetch(`${DECOLECTA_URL}?numero=${encodeURIComponent(dni)}`, {
      headers: {
        Authorization: `Bearer ${env.decolectaApiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    const err = new Error("No se pudo contactar al servicio de verificación de DNI");
    err.status = 503;
    throw err;
  }

  if (response.status === 404) {
    const err = new Error("El DNI no se encontró en RENIEC");
    err.status = 404;
    throw err;
  }
  if (!response.ok) {
    const err = new Error("El servicio de verificación de DNI no respondió correctamente");
    err.status = 503;
    throw err;
  }

  const data = await response.json();
  return {
    fullName: data.full_name,
    firstName: data.first_name,
    firstLastName: data.first_last_name,
    secondLastName: data.second_last_name,
  };
}

// Compara el nombre ingresado por el usuario contra el de RENIEC de forma
// tolerante (mayúsculas, tildes, orden nombre/apellido no siempre coincide).
export function nombreCoincide(nombreIngresado, nombreReniec) {
  const normalizar = (s) =>
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toUpperCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .sort();

  const a = normalizar(nombreIngresado);
  const b = normalizar(nombreReniec);
  if (a.length === 0 || b.length === 0) return false;
  const bSet = new Set(b);
  const coincidencias = a.filter((palabra) => bSet.has(palabra)).length;
  return coincidencias >= Math.min(2, a.length);
}

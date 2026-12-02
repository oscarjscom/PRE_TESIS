import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { vi } from "vitest";
import { DNI_NO_ENCONTRADO, DNI_RENIEC_CAIDO, NOMBRE_RENIEC_MOCK } from "./fixtures/constants.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../.env.test") });

// Las pruebas son de integración contra la base de datos real (el proyecto
// Supabase de pruebas), pero NUNCA llaman a RENIEC ni a Nominatim de verdad:
// son servicios de terceros, lentos y fuera de nuestro control. Se simulan
// aquí para que las pruebas sean rápidas y deterministas.
vi.mock("../../src/services/reniec.service.js", () => ({
  consultarDni: vi.fn(async (dni) => {
    if (dni === DNI_NO_ENCONTRADO) {
      const err = new Error("DNI no encontrado en RENIEC");
      err.status = 404;
      throw err;
    }
    if (dni === DNI_RENIEC_CAIDO) {
      const err = new Error("Servicio de RENIEC no disponible");
      err.status = 503;
      throw err;
    }
    return { fullName: NOMBRE_RENIEC_MOCK, documentNumber: dni };
  }),
  nombreCoincide: vi.fn((declarado, reniec) => {
    const normalizar = (s) =>
      String(s ?? "")
        .trim()
        .toUpperCase();
    return normalizar(declarado) === normalizar(reniec);
  }),
}));

// lat < -12.05 simula un punto fuera de Ate (ej. San Isidro); lng === 123.456
// simula que el servicio de geocodificación falló (sin verificar). Antes se usaba
// lat === -99, pero la API ya rechaza latitudes fuera de -90..90.
vi.mock("../../src/services/geocoding.service.js", () => ({
  distritoDesdeCoordenadas: vi.fn(async (lat, lng) => {
    if (lng === 123.456) return null;
    if (lat < -12.05) return { distrito: "San Isidro", provincia: "Lima", departamento: "Lima" };
    return { distrito: "Ate", provincia: "Lima", departamento: "Lima" };
  }),
  esDistritoObjetivo: vi.fn((distrito) => distrito === "Ate"),
}));

// Lugares cercanos (OpenStreetMap / Overpass): tampoco se llama de verdad. Un punto con
// lat === LAT_CERCA_DE_COLEGIO simula un colegio a 40 m; cualquier otro punto, ningún lugar.
// El código real de conversión se prueba aparte en nearby-places.test.js (vi.importActual).
export const LAT_CERCA_DE_COLEGIO = -12.0011;
vi.mock("../../src/services/nearby-places.service.js", async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    lugaresCercanos: vi.fn(async (lat) =>
      lat === -12.0011 ? [{ tipo: "colegio", nombre: "I.E. de prueba", distancia_m: 40 }] : [],
    ),
  };
});

// El envío de correo (recuperación de contraseña) tampoco se prueba contra un
// SMTP real: se simula para poder leer a qué correo y con qué enlace se habría
// mandado (ver tests/integration/helpers.js -> ultimoCorreoEnviado()).
// `vi.mock` se "hoistea" sobre todo el archivo, así que el array que llena no
// puede ser un `const` normal: tiene que salir de `vi.hoisted`.
const hoisted = vi.hoisted(() => ({ correosEnviados: [], avisos: [], fallarAvisos: { activo: false } }));
export const correosEnviados = hoisted.correosEnviados;
// Avisos al personal (alerts.service.js): cada uno es { to, subject, text, html }. `fallarAvisos.activo = true`
// hace que el envío falle, para comprobar que un error de correo nunca rompe un reporte.
export const avisosEnviados = hoisted.avisos;
export const fallarAvisos = hoisted.fallarAvisos;
vi.mock("../../src/services/email.service.js", () => ({
  sendPasswordResetEmail: vi.fn(async (to, resetUrl) => {
    hoisted.correosEnviados.push({ to, resetUrl });
  }),
  sendEmail: vi.fn(async (message) => {
    if (hoisted.fallarAvisos.activo) throw new Error("Brevo simulado caído");
    hoisted.avisos.push(message);
  }),
}));

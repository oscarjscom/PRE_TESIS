import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  DISTRITO_PRUEBA_ID,
  ZONA_PRUEBA_ID,
} from "./fixtures/constants.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../../.env.test") });

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Falta ${name} en api/.env.test. Copia api/.env.test.example a api/.env.test ` +
        "y completa los datos de un proyecto Supabase APARTE, solo para pruebas " +
        "(con db/schema.sql ya pegado en su SQL Editor). Nunca el proyecto real.",
    );
  }
  return value;
}

// Corre UNA vez antes de toda la corrida: deja el proyecto de pruebas limpio
// y con lo mínimo para que las pruebas puedan crear reportes y loguearse
// como administrador. Es seguro porque este proyecto es solo para pruebas.
export default async function globalSetup() {
  const supabase = createClient(required("SUPABASE_URL"), required("SUPABASE_SERVICE_ROLE_KEY"));

  const sinFiltro = "00000000-0000-0000-0000-000000000000";
  // Orden por las foreign keys: primero lo que depende de otras tablas.
  for (const tabla of [
    "status_event",
    "report_criterion",
    "classification_correction",
    "report",
    "refresh_token",
    "password_reset_token",
    "user",
    "zone",
    "district",
  ]) {
    // report_criterion no tiene columna id (su clave es report_id + criterion_key).
    const columna = tabla === "report_criterion" ? "report_id" : "id";
    const { error } = await supabase.from(tabla).delete().neq(columna, sinFiltro);
    if (error) throw new Error(`No se pudo limpiar "${tabla}" en el proyecto de pruebas: ${error.message}`);
  }

  const { error: districtError } = await supabase
    .from("district")
    .insert({ id: DISTRITO_PRUEBA_ID, name: "Ate" });
  if (districtError) throw districtError;

  const { error: zoneError } = await supabase
    .from("zone")
    .insert({ id: ZONA_PRUEBA_ID, district_id: DISTRITO_PRUEBA_ID, name: "Ate Centro" });
  if (zoneError) throw zoneError;

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const { error: adminError } = await supabase.from("user").insert({
    name: "Admin de pruebas",
    email: ADMIN_EMAIL,
    password_hash: passwordHash,
    role: "administrador",
  });
  if (adminError) throw adminError;
}

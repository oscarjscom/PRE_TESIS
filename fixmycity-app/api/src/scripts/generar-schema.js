// Regenera fixmycity-app/db/schema.sql juntando, en orden, todas las migraciones de api/supabase/migrations.
//
// La fuente de verdad del esquema son las MIGRACIONES (es lo que aplica `supabase start` en las pruebas y lo
// que se pega, archivo por archivo, en el SQL Editor de Supabase). db/schema.sql es solo una vista completa
// para leer el esquema entero en un solo archivo: nunca se edita a mano. Hay una prueba que falla si quedó
// desactualizado (tests/integration/schema.test.js).
//
//   npm run schema:generar              reescribe db/schema.sql
//   npm run schema:generar -- --comprobar   no escribe; sale con error si db/schema.sql no coincide
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
export const CARPETA_MIGRACIONES = resolve(AQUI, "../../supabase/migrations");
export const ARCHIVO_SCHEMA = resolve(AQUI, "../../../db/schema.sql");

const normalizar = (texto) => texto.replace(/\r\n/g, "\n");

export function armarSchema() {
  const archivos = readdirSync(CARPETA_MIGRACIONES)
    .filter((nombre) => nombre.endsWith(".sql"))
    .sort();
  const cabecera = [
    "-- FixMyCity — esquema completo de la base de datos (PostgreSQL / Supabase).",
    "--",
    "-- ARCHIVO GENERADO: es la suma, en orden, de api/supabase/migrations/*.sql. No se edita a mano:",
    "-- para cambiar el esquema se agrega una migración nueva y se corre `npm run schema:generar` dentro de api/.",
    "-- Para una base nueva basta pegar este archivo entero en el SQL Editor de Supabase. Para una base que ya",
    "-- existe, pega solo las migraciones que le falten (todas las recientes son idempotentes).",
    "--",
    `-- Migraciones incluidas (${archivos.length}): ${archivos.join(", ")}`,
    "",
  ].join("\n");

  const cuerpo = archivos
    .map((nombre) => {
      const sql = normalizar(readFileSync(join(CARPETA_MIGRACIONES, nombre), "utf8")).trimEnd();
      return `-- =====================================================================================\n-- ${nombre}\n-- =====================================================================================\n\n${sql}\n`;
    })
    .join("\n");

  return `${cabecera}\n${cuerpo}`;
}

export function schemaActual() {
  return normalizar(readFileSync(ARCHIVO_SCHEMA, "utf8"));
}

function main() {
  const esperado = armarSchema();
  if (process.argv.includes("--comprobar")) {
    if (schemaActual() !== esperado) {
      console.error("db/schema.sql está desactualizado: corre `npm run schema:generar` dentro de api/.");
      process.exit(1);
    }
    console.log("db/schema.sql está al día.");
    return;
  }
  writeFileSync(ARCHIVO_SCHEMA, esperado, "utf8");
  console.log(`db/schema.sql regenerado con ${esperado.split("\n").length} líneas.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();

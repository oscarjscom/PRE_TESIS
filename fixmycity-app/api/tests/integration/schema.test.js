import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { armarSchema, CARPETA_MIGRACIONES, schemaActual } from "../../src/scripts/generar-schema.js";

// db/schema.sql es la vista completa del esquema y se GENERA desde las migraciones. Si alguien agrega una migración
// y no regenera el archivo, esta prueba falla y dice cómo arreglarlo.
describe("db/schema.sql", () => {
  it("está al día con las migraciones (si falla: npm run schema:generar dentro de api/)", () => {
    expect(schemaActual()).toBe(armarSchema());
  });

  it("incluye todas las migraciones, en orden", () => {
    const migraciones = readdirSync(CARPETA_MIGRACIONES).filter((n) => n.endsWith(".sql")).sort();
    const schema = schemaActual();
    let desde = 0;
    for (const nombre of migraciones) {
      const posicion = schema.indexOf(`-- ${nombre}\n`, desde);
      expect(posicion, nombre).toBeGreaterThanOrEqual(0);
      desde = posicion;
    }
  });

  it("las migraciones recientes son idempotentes (se pueden volver a pegar sin error)", () => {
    const schema = schemaActual();
    const desdeDerivacion = schema.slice(schema.indexOf("-- 20261201000000_derivacion_y_lugares.sql\n"));
    expect(desdeDerivacion).toMatch(/add column if not exists/);
    expect(desdeDerivacion).not.toMatch(/add column (?!if not exists)/);
  });
});

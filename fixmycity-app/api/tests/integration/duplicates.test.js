import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

// Categoría propia (no "Bache", que usa reports.test.js) para que estos
// reportes nunca se mezclen con los de otro archivo de pruebas.
const CATEGORIA = "Vereda";

let vecinoToken;
let adminToken;

beforeAll(async () => {
  const vecino = await crearVecino();
  vecinoToken = vecino.token;
  adminToken = await loginAdmin();

  // Deja un radio y un switch conocidos: no depender de lo que haya dejado
  // otro archivo de pruebas en la fila única de settings.
  await request(app)
    .patch("/api/settings")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ ai_duplicates: true, duplicate_radius_m: 80 });
});

async function crearReporte({ category = CATEGORIA, lat, lng, ...overrides } = {}) {
  return request(app)
    .post("/api/reports")
    .set("Authorization", `Bearer ${vecinoToken}`)
    .send({
      category,
      zone_id: ZONA_PRUEBA_ID,
      address: "Av. de prueba 123",
      lat,
      lng,
      ...overrides,
    });
}

async function obtenerReporte(id) {
  const res = await request(app).get(`/api/reports/${id}`);
  return res.body;
}

describe("Posibles duplicados (informativo, no bloquea ni fusiona nada)", () => {
  it("marca como posible duplicado otro reporte de la misma categoría a ~30m", async () => {
    const a = await crearReporte({ lat: -12.03, lng: -76.95 });
    const b = await crearReporte({ lat: -12.0303, lng: -76.95 }); // ~33m de distancia

    expect(a.status).toBe(201);
    expect(b.status).toBe(201);

    const aLuego = await obtenerReporte(a.body.id);
    expect(aLuego.posibles_duplicados.map((d) => d.id)).toContain(b.body.id);

    // También aparece ya en la respuesta de creación de b (no solo en el GET).
    expect(b.body.posibles_duplicados.map((d) => d.id)).toContain(a.body.id);
  });

  it("no marca reportes de otra categoría aunque estén en el mismo punto", async () => {
    const a = await crearReporte({ lat: -12.031, lng: -76.951 });
    const otraCategoria = await crearReporte({ category: "Basura", lat: -12.031, lng: -76.951 });

    const aLuego = await obtenerReporte(a.body.id);
    expect(aLuego.posibles_duplicados.map((d) => d.id)).not.toContain(otraCategoria.body.id);
  });

  it("no marca reportes lejanos aunque sean la misma categoría", async () => {
    const a = await crearReporte({ lat: -12.032, lng: -76.952 });
    const lejano = await crearReporte({ lat: -12.08, lng: -77.0 });

    const aLuego = await obtenerReporte(a.body.id);
    expect(aLuego.posibles_duplicados.map((d) => d.id)).not.toContain(lejano.body.id);
  });

  it("deja de sugerir un reporte cercano una vez que queda Resuelto", async () => {
    const a = await crearReporte({ lat: -12.033, lng: -76.953 });
    const cerca = await crearReporte({ lat: -12.0333, lng: -76.953 });

    const antes = await obtenerReporte(a.body.id);
    expect(antes.posibles_duplicados.map((d) => d.id)).toContain(cerca.body.id);

    await request(app)
      .patch(`/api/reports/${cerca.body.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Resuelto" });

    const despues = await obtenerReporte(a.body.id);
    expect(despues.posibles_duplicados.map((d) => d.id)).not.toContain(cerca.body.id);
  });

  it("si ai_duplicates está apagado, no sugiere nada", async () => {
    const a = await crearReporte({ lat: -12.034, lng: -76.954 });
    await crearReporte({ lat: -12.0343, lng: -76.954 });

    await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ai_duplicates: false });

    const aLuego = await obtenerReporte(a.body.id);
    expect(aLuego.posibles_duplicados).toEqual([]);

    // Deja el switch como lo esperan las demás pruebas de este archivo.
    await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ai_duplicates: true });
  });
});

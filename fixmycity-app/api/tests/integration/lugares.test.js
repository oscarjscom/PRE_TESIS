import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";
import { LAT_CERCA_DE_COLEGIO } from "./setup.js";

let vecinoToken;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });

async function crearReporte(overrides = {}) {
  return request(app)
    .post("/api/reports")
    .set(conToken(vecinoToken))
    .send({
      category: "Bache",
      zone_id: ZONA_PRUEBA_ID,
      address: "Av. de prueba 123",
      lat: LAT_CERCA_DE_COLEGIO,
      lng: -76.9,
      ...overrides,
    });
}

const priorizar = (valor) =>
  request(app).patch("/api/settings").set(conToken(adminToken)).send({ ai_priority: valor });

beforeAll(async () => {
  vecinoToken = (await crearVecino()).token;
  adminToken = await loginAdmin();
  await priorizar(true);
});

afterAll(async () => {
  await priorizar(true);
});

describe("urgencia según los lugares cercanos", () => {
  it("sube Media a Alta si hay un colegio cerca y guarda los lugares", async () => {
    const res = await crearReporte({ ai_urgency: "Media", current_urgency: "Media" });

    expect(res.status).toBe(201);
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.ai_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(true);
    expect(res.body.lugares_cercanos).toEqual([
      { tipo: "colegio", nombre: "I.E. de prueba", distancia_m: 40 },
    ]);
  });

  it("sube Baja a Media (un solo nivel)", async () => {
    const res = await crearReporte({ ai_urgency: "Baja", current_urgency: "Baja" });
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(true);
  });

  it("si ya es Alta, la deja y solo lista los lugares", async () => {
    const res = await crearReporte({ ai_urgency: "Alta", current_urgency: "Alta" });
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toHaveLength(1);
  });

  it("sin lugares cerca no cambia la urgencia", async () => {
    const res = await crearReporte({ lat: -12.02, ai_urgency: "Media", current_urgency: "Media" });
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toEqual([]);
  });

  it("sin coordenadas no consulta lugares y el reporte se crea igual", async () => {
    const res = await crearReporte({ lat: undefined, lng: undefined, ai_urgency: "Media", current_urgency: "Media" });
    expect(res.status).toBe(201);
    expect(res.body.lugares_cercanos).toEqual([]);
    expect(res.body.urgencia_subida).toBe(false);
  });

  it("si 'Priorizar automáticamente' está apagado, no sube la urgencia", async () => {
    await priorizar(false);
    const res = await crearReporte({ ai_urgency: "Media", current_urgency: "Media" });
    await priorizar(true);
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toHaveLength(1);
  });

  it("si el clasificador no mandó urgencia, no inventa una", async () => {
    const res = await crearReporte();
    expect(res.status).toBe(201);
    expect(res.body.urgencia_subida).toBe(false);
  });

  it("GET /api/reports devuelve los lugares y la urgencia subida de cada reporte", async () => {
    const creado = await crearReporte({ ai_urgency: "Media", current_urgency: "Media" });
    const lista = await request(app).get("/api/reports");
    const mismo = lista.body.find((r) => r.id === creado.body.id);
    expect(mismo.urgencia_subida).toBe(true);
    expect(mismo.lugares_cercanos[0].tipo).toBe("colegio");
  });
});

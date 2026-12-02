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

// La urgencia sale de la descripción (classifier.service.js): "colegio" es un criterio (Media),
// "profundo" + "colegio" son dos (Alta) y sin criterios es Baja.
const MEDIA = "Bache cerca del colegio";
const ALTA = "Bache profundo cerca del colegio";
const BAJA = "Bache de prueba";

describe("urgencia según los lugares cercanos", () => {
  it("sube Media a Alta si hay un colegio cerca y guarda los lugares", async () => {
    const res = await crearReporte({ description: MEDIA });

    expect(res.status).toBe(201);
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.ai_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(true);
    expect(res.body.lugares_cercanos).toEqual([
      { tipo: "colegio", nombre: "I.E. de prueba", distancia_m: 40 },
    ]);
  });

  it("sube Baja a Media (un solo nivel)", async () => {
    const res = await crearReporte({ description: BAJA });
    expect(res.body.ai_urgency).toBe("Baja");
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(true);
  });

  it("si ya es Alta, la deja y solo lista los lugares", async () => {
    const res = await crearReporte({ description: ALTA });
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toHaveLength(1);
  });

  it("sin lugares cerca no cambia la urgencia", async () => {
    const res = await crearReporte({ lat: -12.02, description: MEDIA });
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toEqual([]);
  });

  it("sin coordenadas no consulta lugares y el reporte se crea igual", async () => {
    const res = await crearReporte({ lat: undefined, lng: undefined, description: MEDIA });
    expect(res.status).toBe(201);
    expect(res.body.lugares_cercanos).toEqual([]);
    expect(res.body.urgencia_subida).toBe(false);
  });

  it("si 'Priorizar automáticamente' está apagado, no sube la urgencia", async () => {
    await priorizar(false);
    const res = await crearReporte({ description: MEDIA });
    await priorizar(true);
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.urgencia_subida).toBe(false);
    expect(res.body.lugares_cercanos).toHaveLength(1);
  });

  it("lo que mande el cliente como urgencia no cuenta: la decide el servidor", async () => {
    const res = await crearReporte({ description: MEDIA, ai_urgency: "Baja", current_urgency: "Baja" });
    expect(res.body.ai_urgency).toBe("Media");
    expect(res.body.current_urgency).toBe("Alta");
  });

  it("GET /api/reports devuelve los lugares y la urgencia subida de cada reporte", async () => {
    const creado = await crearReporte({ description: MEDIA });
    const lista = await request(app).get("/api/reports");
    const mismo = lista.body.find((r) => r.id === creado.body.id);
    expect(mismo.urgencia_subida).toBe(true);
    expect(mismo.lugares_cercanos[0].tipo).toBe("colegio");
  });
});

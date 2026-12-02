import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { supabase } from "../../src/config/supabase.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let vecinoToken;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const DIA_MS = 24 * 60 * 60 * 1000;
const DEADLINES_POR_DEFECTO = { Bache: 15, Vereda: 12, Escalón: 10, Alumbrado: 7, Basura: 3, "Fuga de agua": 2, Otro: 10 };

async function crearReporte(category = "Bache") {
  const res = await request(app)
    .post("/api/reports")
    .set(conToken(vecinoToken))
    .send({ category, zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Prueba" });
  expect(res.status).toBe(201);
  return res.body;
}

/** Hace que el reporte parezca creado hace `dias` días. */
async function envejecer(id, dias) {
  const { error } = await supabase
    .from("report")
    .update({ created_at: new Date(Date.now() - dias * DIA_MS).toISOString() })
    .eq("id", id);
  expect(error).toBeNull();
}

const obtener = async (id) => (await request(app).get(`/api/reports/${id}`)).body;

const fijarPlazos = (deadlines) =>
  request(app).patch("/api/settings").set(conToken(adminToken)).send({ deadlines });

beforeAll(async () => {
  vecinoToken = (await crearVecino()).token;
  adminToken = await loginAdmin();
  await fijarPlazos({ ...DEADLINES_POR_DEFECTO, Bache: 5, Basura: 1 });
});

afterAll(async () => {
  await fijarPlazos(DEADLINES_POR_DEFECTO);
});

describe("reportes vencidos según el plazo de su categoría", () => {
  it("pasa a Vencido un reporte abierto que superó el plazo y deja la nota en el seguimiento", async () => {
    const r = await crearReporte("Bache");
    await envejecer(r.id, 6);

    const lista = await request(app).get("/api/reports");
    const mismo = lista.body.find((x) => x.id === r.id);
    expect(mismo.status).toBe("Vencido");
    const evento = mismo.status_event.find((e) => e.status === "Vencido");
    expect(evento.note).toBe("Plazo de atención superado");
    expect(evento.performed_by_id).toBeNull();
  });

  it("no toca un reporte que todavía está dentro del plazo", async () => {
    const r = await crearReporte("Bache");
    await envejecer(r.id, 4);
    expect((await obtener(r.id)).status).toBe("Recibido");
  });

  it("usa el plazo de cada categoría", async () => {
    const basura = await crearReporte("Basura");
    const bache = await crearReporte("Bache");
    await envejecer(basura.id, 2); // plazo de Basura: 1 día
    await envejecer(bache.id, 2); // plazo de Bache: 5 días

    expect((await obtener(basura.id)).status).toBe("Vencido");
    expect((await obtener(bache.id)).status).toBe("Recibido");
  });

  it("también revisa a un reporte En proceso y lo detecta con GET por id", async () => {
    const r = await crearReporte("Bache");
    await request(app).patch(`/api/reports/${r.id}/status`).set(conToken(adminToken)).send({ status: "En proceso" });
    await envejecer(r.id, 10);
    expect((await obtener(r.id)).status).toBe("Vencido");
  });

  it("no cambia un reporte Resuelto aunque sea antiguo", async () => {
    const r = await crearReporte("Bache");
    await request(app).patch(`/api/reports/${r.id}/status`).set(conToken(adminToken)).send({ status: "Resuelto" });
    await envejecer(r.id, 30);
    expect((await obtener(r.id)).status).toBe("Resuelto");
  });

  it("solo lo marca una vez: si el personal lo reabre, no vuelve a Vencido", async () => {
    const r = await crearReporte("Bache");
    await envejecer(r.id, 6);
    expect((await obtener(r.id)).status).toBe("Vencido");

    await request(app).patch(`/api/reports/${r.id}/status`).set(conToken(adminToken)).send({ status: "En proceso" });
    const despues = await obtener(r.id);
    expect(despues.status).toBe("En proceso");
    expect(despues.status_event.filter((e) => e.status === "Vencido")).toHaveLength(1);
  });

  it("una categoría sin plazo en Configuración no vence nunca", async () => {
    await fijarPlazos({ Basura: 1 });
    const r = await crearReporte("Bache");
    await envejecer(r.id, 60);
    expect((await obtener(r.id)).status).toBe("Recibido");
    await fijarPlazos({ ...DEADLINES_POR_DEFECTO, Bache: 5, Basura: 1 });
  });
});

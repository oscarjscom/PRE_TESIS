import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { supabase } from "../../src/config/supabase.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let duenio; // quien reporta
let otroVecino;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const DIA_MS = 24 * 60 * 60 * 1000;

// Cada prueba usa su propio punto para que los posibles duplicados de otros archivos no se mezclen.
async function crearReporte(overrides = {}) {
  const res = await request(app)
    .post("/api/reports")
    .set(conToken(duenio.token))
    .send({ category: "Vereda", zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Prueba", ...overrides });
  expect(res.status).toBe(201);
  return res.body;
}

const descartar = (id, body = { motivo: "invalido" }, token = adminToken) =>
  request(app).patch(`/api/reports/${id}/descartar`).set(conToken(token)).send(body);
const restaurar = (id, body = {}, token = adminToken) =>
  request(app).patch(`/api/reports/${id}/restaurar`).set(conToken(token)).send(body);
const eliminar = (id, token = adminToken) => request(app).delete(`/api/reports/${id}`).set(conToken(token));

const ids = (lista) => lista.map((r) => r.id);
const listaPublica = async () => (await request(app).get("/api/reports")).body;
const listaDe = async (token, query = "") => (await request(app).get(`/api/reports${query}`).set(conToken(token))).body;

beforeAll(async () => {
  duenio = await crearVecino();
  otroVecino = await crearVecino();
  adminToken = await loginAdmin();
});

describe("PATCH /api/reports/:id/descartar", () => {
  it("solo lo hace el personal", async () => {
    const r = await crearReporte();
    const sinToken = await request(app).patch(`/api/reports/${r.id}/descartar`).send({ motivo: "invalido" });
    expect(sinToken.status).toBe(401);
    expect((await descartar(r.id, { motivo: "invalido" }, duenio.token)).status).toBe(403);
  });

  it("valida el motivo y la nota, y responde 404 si no existe", async () => {
    const r = await crearReporte();
    expect((await descartar(r.id, {})).status).toBe(400);
    expect((await descartar(r.id, { motivo: "porque si" })).status).toBe(400);
    expect((await descartar(r.id, { motivo: "otro", note: "a".repeat(301) })).status).toBe(400);
    expect((await descartar("00000000-0000-0000-0000-000000000000", { motivo: "otro" })).status).toBe(404);
  });

  it("separa el reporte: desaparece de lo público pero el dueño y el personal lo siguen viendo", async () => {
    const r = await crearReporte();
    const res = await descartar(r.id, { motivo: "fuera_de_distrito", note: "Es de San Juan de Lurigancho" });

    expect(res.status).toBe(200);
    expect(res.body.descartado).toMatchObject({ motivo: "fuera_de_distrito" });
    expect(res.body.descartado.fecha).toBeTruthy();
    expect(res.body.nota_descarte).toBe("Es de San Juan de Lurigancho");

    // público y otros vecinos: ni en la lista ni por id
    expect(ids(await listaPublica())).not.toContain(r.id);
    expect(ids(await listaDe(otroVecino.token))).not.toContain(r.id);
    expect((await request(app).get(`/api/reports/${r.id}`)).status).toBe(404);
    expect((await request(app).get(`/api/reports/${r.id}`).set(conToken(otroVecino.token))).status).toBe(404);

    // el dueño lo ve con el motivo, pero sin la nota interna ni quién lo descartó
    const propio = (await listaDe(duenio.token)).find((x) => x.id === r.id);
    expect(propio.descartado.motivo).toBe("fuera_de_distrito");
    expect(propio).not.toHaveProperty("nota_descarte");
    expect(propio).not.toHaveProperty("descartado_by_id");
    const porId = await request(app).get(`/api/reports/${r.id}`).set(conToken(duenio.token));
    expect(porId.status).toBe(200);
    expect(JSON.stringify(porId.body)).not.toContain("San Juan de Lurigancho");
  });

  it("el personal no lo ve en su lista normal, pero sí con ?descartados=solo o incluir", async () => {
    const r = await crearReporte();
    const normal = await crearReporte();
    await descartar(r.id, { motivo: "prueba", note: "Reporte de prueba" });

    const lista = await listaDe(adminToken);
    expect(ids(lista)).not.toContain(r.id);
    expect(ids(lista)).toContain(normal.id);

    const soloDescartados = await listaDe(adminToken, "?descartados=solo");
    expect(ids(soloDescartados)).toContain(r.id);
    expect(ids(soloDescartados)).not.toContain(normal.id);
    expect(soloDescartados.find((x) => x.id === r.id)).toMatchObject({ nota_descarte: "Reporte de prueba" });

    const todos = await listaDe(adminToken, "?descartados=incluir");
    expect(ids(todos)).toEqual(expect.arrayContaining([r.id, normal.id]));

    // un vecino no puede pedir los descartados de otros
    const intento = await listaDe(otroVecino.token, "?descartados=solo");
    expect(ids(intento)).not.toContain(r.id);
  });

  it("un descartado no cuenta como posible duplicado de otros reportes", async () => {
    const a = await crearReporte({ lat: -12.041, lng: -76.961 });
    const b = await crearReporte({ lat: -12.0411, lng: -76.961 });
    const antes = (await request(app).get(`/api/reports/${a.id}`)).body;
    expect(antes.posibles_duplicados.map((d) => d.id)).toContain(b.id);

    await descartar(b.id, { motivo: "duplicado" });
    const despues = (await request(app).get(`/api/reports/${a.id}`)).body;
    expect(despues.posibles_duplicados.map((d) => d.id)).not.toContain(b.id);
  });

  it("un descartado no pasa a Vencido aunque supere el plazo", async () => {
    const r = await crearReporte();
    await descartar(r.id, { motivo: "invalido" });
    await supabase
      .from("report")
      .update({ created_at: new Date(Date.now() - 400 * DIA_MS).toISOString() })
      .eq("id", r.id);
    await request(app).get("/api/reports");
    const { data } = await supabase.from("report").select("status").eq("id", r.id).single();
    expect(data.status).toBe("Recibido");
  });
});

describe("PATCH /api/reports/:id/restaurar", () => {
  it("vuelve a mostrar el reporte y borra el motivo", async () => {
    const r = await crearReporte();
    await descartar(r.id, { motivo: "invalido", note: "foto de otra cosa" });
    const res = await restaurar(r.id);

    expect(res.status).toBe(200);
    expect(res.body.descartado).toBeNull();
    expect(res.body.nota_descarte).toBeNull();
    expect(ids(await listaPublica())).toContain(r.id);
  });

  it("solo el personal puede, y responde 404 si no existe", async () => {
    const r = await crearReporte();
    expect((await restaurar(r.id, {}, duenio.token)).status).toBe(403);
    expect((await restaurar("00000000-0000-0000-0000-000000000000")).status).toBe(404);
  });
});

describe("reportes de fuera del distrito", () => {
  // lat < -12.05 simula San Isidro (ver tests/integration/setup.js).
  const fuera = { lat: -12.1, lng: -77.03 };

  it("no se muestran al público ni a otros vecinos, pero sí al dueño y al personal", async () => {
    const r = await crearReporte(fuera);
    expect(r.verificacion_ubicacion).toBe("fuera_jurisdiccion");

    expect(ids(await listaPublica())).not.toContain(r.id);
    expect(ids(await listaDe(otroVecino.token))).not.toContain(r.id);
    expect(ids(await listaDe(duenio.token))).toContain(r.id);
    expect(ids(await listaDe(adminToken))).toContain(r.id);
    expect((await request(app).get(`/api/reports/${r.id}`)).status).toBe(404);
  });

  it("el personal puede confirmar la ubicación y entonces vuelve a mostrarse", async () => {
    const r = await crearReporte(fuera);
    const res = await restaurar(r.id, { confirmar_ubicacion: true });
    expect(res.body.verificacion_ubicacion).toBe("dentro_jurisdiccion");
    expect(ids(await listaPublica())).toContain(r.id);
  });

  it("o descartarlo con el motivo 'fuera de distrito'", async () => {
    const r = await crearReporte(fuera);
    const res = await descartar(r.id, { motivo: "fuera_de_distrito" });
    expect(res.body.descartado.motivo).toBe("fuera_de_distrito");
    expect(ids(await listaDe(adminToken))).not.toContain(r.id);
  });
});

describe("DELETE /api/reports/:id", () => {
  it("no elimina un reporte que no fue descartado antes", async () => {
    const r = await crearReporte();
    const res = await eliminar(r.id);
    expect(res.status).toBe(409);
    expect(ids(await listaPublica())).toContain(r.id);
  });

  it("elimina un reporte descartado con su historial, correcciones y criterios", async () => {
    const r = await crearReporte({ description: "Bache profundo cerca del colegio" });
    await request(app)
      .patch(`/api/reports/${r.id}/classification`)
      .set(conToken(adminToken))
      .send({ category: "Vereda", urgency: "Alta", note: "prueba" });
    await descartar(r.id, { motivo: "prueba" });

    const res = await eliminar(r.id);
    expect(res.status).toBe(204);

    expect((await request(app).get(`/api/reports/${r.id}`).set(conToken(adminToken))).status).toBe(404);
    for (const tabla of ["report", "status_event", "classification_correction", "report_criterion"]) {
      const columna = tabla === "report" ? "id" : "report_id";
      const { data } = await supabase.from(tabla).select("*").eq(columna, r.id);
      expect(data, tabla).toEqual([]);
    }
  });

  it("no falla si la foto no es de nuestro almacenamiento", async () => {
    const r = await crearReporte({ photo_url: "https://ejemplo.com/foto-externa.jpg" });
    await descartar(r.id, { motivo: "invalido" });
    expect((await eliminar(r.id)).status).toBe(204);
  });

  it("solo el personal puede y responde 404 si no existe", async () => {
    const r = await crearReporte();
    await descartar(r.id, { motivo: "invalido" });
    const sinToken = await request(app).delete(`/api/reports/${r.id}`);
    expect(sinToken.status).toBe(401);
    expect((await eliminar(r.id, duenio.token)).status).toBe(403);
    expect((await eliminar("00000000-0000-0000-0000-000000000000")).status).toBe(404);
  });
});

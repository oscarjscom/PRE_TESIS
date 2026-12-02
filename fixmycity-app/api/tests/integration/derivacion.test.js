import { beforeAll, afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let vecinoToken;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });

async function crearReporte(category = "Bache") {
  const res = await request(app)
    .post("/api/reports")
    .set(conToken(vecinoToken))
    .send({ category, zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Prueba" });
  expect(res.status).toBe(201);
  return res.body;
}

const derivar = (id, body, token = adminToken) =>
  request(app).patch(`/api/reports/${id}/entidad`).set(conToken(token)).send(body);

beforeAll(async () => {
  vecinoToken = (await crearVecino()).token;
  adminToken = await loginAdmin();
  await request(app).patch("/api/settings").set(conToken(adminToken)).send({ ai_entity: true });
});

afterAll(async () => {
  await request(app).patch("/api/settings").set(conToken(adminToken)).send({ ai_entity: true });
});

describe("entidad sugerida según el tipo de problema", () => {
  it("sugiere Sedapal, Luz del Sur o la municipalidad y todavía no hay derivación", async () => {
    const fuga = await crearReporte("Fuga de agua");
    const luz = await crearReporte("Alumbrado");
    const bache = await crearReporte("Bache");

    expect(fuga.entidad_sugerida).toBe("sedapal");
    expect(luz.entidad_sugerida).toBe("luz_del_sur");
    expect(bache.entidad_sugerida).toBe("municipalidad");
    for (const r of [fuga, luz, bache]) {
      expect(r.entidad_responsable).toBeNull();
      expect(r.derivado_at).toBeNull();
    }
  });

  it("si 'Sugerir la entidad responsable' está apagado, no sugiere nada", async () => {
    const fuga = await crearReporte("Fuga de agua");
    await request(app).patch("/api/settings").set(conToken(adminToken)).send({ ai_entity: false });
    const res = await request(app).get(`/api/reports/${fuga.id}`);
    expect(res.body.entidad_sugerida).toBeNull();
    await request(app).patch("/api/settings").set(conToken(adminToken)).send({ ai_entity: true });
  });
});

describe("PATCH /api/reports/:id/entidad", () => {
  it("rechaza sin token y a un vecino", async () => {
    const r = await crearReporte("Fuga de agua");
    const sinToken = await request(app).patch(`/api/reports/${r.id}/entidad`).send({ entidad: "sedapal" });
    expect(sinToken.status).toBe(401);
    expect((await derivar(r.id, { entidad: "sedapal" }, vecinoToken)).status).toBe(403);
  });

  it("rechaza una entidad que no existe y una nota demasiado larga", async () => {
    const r = await crearReporte();
    expect((await derivar(r.id, { entidad: "otra" })).status).toBe(400);
    expect((await derivar(r.id, {})).status).toBe(400);
    expect((await derivar(r.id, { entidad: "sedapal", note: "a".repeat(301) })).status).toBe(400);
  });

  it("responde 404 si el reporte no existe", async () => {
    const res = await derivar("00000000-0000-0000-0000-000000000000", { entidad: "sedapal" });
    expect(res.status).toBe(404);
  });

  it("deriva el reporte, guarda la fecha y la nota de coordinación", async () => {
    const r = await crearReporte("Fuga de agua");
    const res = await derivar(r.id, { entidad: "sedapal", note: "  Se llamó a Sedapal el 20/11  " });

    expect(res.status).toBe(200);
    expect(res.body.entidad_responsable).toBe("sedapal");
    expect(res.body.derivado_at).toBeTruthy();
    expect(res.body.nota_derivacion).toBe("Se llamó a Sedapal el 20/11");
  });

  it("la nota de coordinación y quién derivó solo las ve el personal", async () => {
    const r = await crearReporte("Alumbrado");
    await derivar(r.id, { entidad: "luz_del_sur", note: "Ticket 4411" });

    const publico = await request(app).get(`/api/reports/${r.id}`);
    expect(publico.body.entidad_responsable).toBe("luz_del_sur");
    expect(publico.body.derivado_at).toBeTruthy();
    expect(publico.body).not.toHaveProperty("nota_derivacion");
    expect(publico.body).not.toHaveProperty("derivado_by_id");

    const comoVecino = await request(app).get(`/api/reports/${r.id}`).set(conToken(vecinoToken));
    expect(comoVecino.body).not.toHaveProperty("nota_derivacion");

    const comoPersonal = await request(app).get(`/api/reports/${r.id}`).set(conToken(adminToken));
    expect(comoPersonal.body.nota_derivacion).toBe("Ticket 4411");

    const listaPublica = await request(app).get("/api/reports");
    expect(JSON.stringify(listaPublica.body)).not.toContain("Ticket 4411");
    const listaPersonal = await request(app).get("/api/reports").set(conToken(adminToken));
    expect(listaPersonal.body.find((x) => x.id === r.id).nota_derivacion).toBe("Ticket 4411");
  });

  it("un token inválido en una ruta pública no da error: se trata como anónimo", async () => {
    const res = await request(app).get("/api/reports").set({ Authorization: "Bearer token-falso" });
    expect(res.status).toBe(200);
  });

  it("el personal puede volver a derivarlo a la municipalidad", async () => {
    const r = await crearReporte("Fuga de agua");
    await derivar(r.id, { entidad: "sedapal" });
    const res = await derivar(r.id, { entidad: "municipalidad" });
    expect(res.body.entidad_responsable).toBe("municipalidad");
    expect(res.body.nota_derivacion).toBeNull();
  });
});

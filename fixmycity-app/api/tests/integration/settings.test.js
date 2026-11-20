import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let vecinoToken;
let adminToken;

beforeAll(async () => {
  const vecino = await crearVecino();
  vecinoToken = vecino.token;
  adminToken = await loginAdmin();
});

describe("GET /api/settings", () => {
  it("rechaza la petición sin token", async () => {
    const res = await request(app).get("/api/settings");
    expect(res.status).toBe(401);
  });

  it("rechaza a un vecino: solo administradores ven la configuración", async () => {
    const res = await request(app).get("/api/settings").set("Authorization", `Bearer ${vecinoToken}`);
    expect(res.status).toBe(403);
  });

  it("un administrador obtiene la fila única de ajustes", async () => {
    const res = await request(app).get("/api/settings").set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.ai_threshold).toBe("number");
    expect(typeof res.body.deadlines).toBe("object");
  });
});

describe("PATCH /api/settings", () => {
  it("rechaza a un vecino", async () => {
    const res = await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${vecinoToken}`)
      .send({ ai_threshold: 60 });
    expect(res.status).toBe(403);
  });

  it("rechaza un ai_threshold fuera de rango", async () => {
    const res = await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ai_threshold: 10 });
    expect(res.status).toBe(400);
  });

  it("rechaza un deadlines con un plazo inválido", async () => {
    const res = await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ deadlines: { Bache: 0 } });
    expect(res.status).toBe(400);
  });

  it("actualiza y persiste los cambios", async () => {
    const patch = await request(app)
      .patch("/api/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ai_threshold: 60, alert_weekly: true, duplicate_radius_m: 100 });
    expect(patch.status).toBe(200);
    expect(patch.body.ai_threshold).toBe(60);
    expect(patch.body.alert_weekly).toBe(true);
    expect(patch.body.duplicate_radius_m).toBe(100);

    const get = await request(app).get("/api/settings").set("Authorization", `Bearer ${adminToken}`);
    expect(get.body.ai_threshold).toBe(60);
    expect(get.body.alert_weekly).toBe(true);
  });
});

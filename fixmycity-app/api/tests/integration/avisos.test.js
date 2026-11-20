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

describe("GET /api/avisos", () => {
  it("es pública, no necesita token", async () => {
    const res = await request(app).get("/api/avisos");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe("POST /api/avisos", () => {
  it("rechaza la petición sin token", async () => {
    const res = await request(app)
      .post("/api/avisos")
      .send({ tipo: "novedad", titulo: "Hola", mensaje: "Mensaje de prueba" });
    expect(res.status).toBe(401);
  });

  it("rechaza a un vecino: solo administradores publican avisos", async () => {
    const res = await request(app)
      .post("/api/avisos")
      .set("Authorization", `Bearer ${vecinoToken}`)
      .send({ tipo: "novedad", titulo: "Hola", mensaje: "Mensaje de prueba" });
    expect(res.status).toBe(403);
  });

  it("rechaza un tipo inválido", async () => {
    const res = await request(app)
      .post("/api/avisos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ tipo: "otro", titulo: "Hola", mensaje: "Mensaje de prueba" });
    expect(res.status).toBe(400);
  });

  it("rechaza un título vacío", async () => {
    const res = await request(app)
      .post("/api/avisos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ tipo: "novedad", titulo: "   ", mensaje: "Mensaje de prueba" });
    expect(res.status).toBe(400);
  });

  it("crea el aviso y luego aparece en el GET", async () => {
    const crear = await request(app)
      .post("/api/avisos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        tipo: "mantenimiento",
        titulo: "Mantenimiento programado",
        mensaje: "La app no estará disponible el sábado de 2am a 4am.",
      });
    expect(crear.status).toBe(201);
    expect(crear.body.tipo).toBe("mantenimiento");

    const lista = await request(app).get("/api/avisos");
    expect(lista.body.some((a) => a.id === crear.body.id)).toBe(true);
  });
});

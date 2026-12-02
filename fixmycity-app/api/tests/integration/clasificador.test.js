import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import {
  clasificar,
  clasificarParaReporte,
  inferirCategoria,
  inferirCriterios,
  razonamiento,
  urgenciaPorCriterios,
} from "../../src/services/classifier.service.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

const conToken = (token) => ({ Authorization: `Bearer ${token}` });

describe("classifier.service (reglas de texto)", () => {
  it("reconoce la categoría por palabras clave y, si hay varias, gana la primera de la lista", () => {
    expect(inferirCategoria("Hay un bache enorme en la pista")).toBe("Bache");
    expect(inferirCategoria("La vereda está rota")).toBe("Vereda");
    expect(inferirCategoria("Se acumula la basura y el desmonte")).toBe("Basura");
    expect(inferirCategoria("El poste está apagado")).toBe("Alumbrado");
    expect(inferirCategoria("El escalón está roto")).toBe("Escalón");
    expect(inferirCategoria("Hay una fuga de agua en la tubería")).toBe("Fuga de agua");
    expect(inferirCategoria("bache en la vereda")).toBe("Bache");
    expect(inferirCategoria("algo raro en la calle")).toBe("Otro");
    expect(inferirCategoria(undefined)).toBe("Otro");
  });

  it("detecta los cuatro criterios de urgencia", () => {
    expect(inferirCriterios("Av. Central, hueco profundo frente al colegio, es un peligro")).toEqual([
      "riesgo",
      "sensible",
      "via",
      "magnitud",
    ]);
    expect(inferirCriterios("un bache chico")).toEqual([]);
    expect(inferirCriterios("cerca del mercado")).toEqual(["sensible"]);
    expect(inferirCriterios(null)).toEqual([]);
  });

  it("la urgencia depende de cuántos criterios se cumplen", () => {
    expect(urgenciaPorCriterios([])).toBe("Baja");
    expect(urgenciaPorCriterios(["riesgo"])).toBe("Media");
    expect(urgenciaPorCriterios(["riesgo", "via"])).toBe("Alta");
    expect(urgenciaPorCriterios(["riesgo", "via", "sensible", "magnitud"])).toBe("Alta");
  });

  it("explica la urgencia con los criterios que encontró", () => {
    expect(razonamiento("Baja", [])).toContain("no menciona riesgos");
    expect(razonamiento("Alta", ["riesgo", "via"])).toBe(
      "Sugerencia orientativa: urgencia alta porque la descripción indica riesgo para las personas, tipo de vía.",
    );
    const todo = clasificar("Bache profundo en la avenida");
    expect(todo).toMatchObject({ categoria: "Bache", urgencia: "Alta", criterios: ["via", "magnitud"] });
  });

  it("clasificarParaReporte aplica los interruptores de Configuración", () => {
    const encendido = { ai_classify: true, ai_priority: true };
    expect(clasificarParaReporte("Bache profundo", "Basura", encendido)).toMatchObject({
      category: "Bache",
      ai_category: "Bache",
      ai_urgency: "Media",
      current_urgency: "Media",
      criterios: ["magnitud"],
    });
    // sin pistas en el texto, vale la categoría que indicó el vecino (si es válida)
    expect(clasificarParaReporte("algo raro", "Vereda", encendido).category).toBe("Vereda");
    expect(clasificarParaReporte("algo raro", "Inventada", encendido).category).toBe("Otro");

    const sinClasificar = clasificarParaReporte("Hay un bache", "Basura", { ai_classify: false, ai_priority: true });
    expect(sinClasificar).toMatchObject({ category: "Basura", ai_category: null });

    const sinPriorizar = clasificarParaReporte("Bache profundo", undefined, { ai_classify: true, ai_priority: false });
    expect(sinPriorizar).toMatchObject({
      category: "Bache",
      ai_urgency: null,
      current_urgency: "Media",
      reasoning: null,
      criterios: [],
    });
  });
});

describe("el servidor clasifica al crear el reporte", () => {
  let vecinoToken;
  let adminToken;

  const ajustes = (cambios) =>
    request(app).patch("/api/settings").set(conToken(adminToken)).send(cambios);

  const crear = (body) =>
    request(app)
      .post("/api/reports")
      .set(conToken(vecinoToken))
      .send({ zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", ...body });

  beforeAll(async () => {
    vecinoToken = (await crearVecino()).token;
    adminToken = await loginAdmin();
    await ajustes({ ai_classify: true, ai_priority: true });
  });

  afterAll(async () => {
    await ajustes({ ai_classify: true, ai_priority: true });
  });

  it("la categoría sale del texto aunque el cliente mande otra", async () => {
    const res = await crear({ category: "Basura", description: "Hay un bache enorme en la pista" });
    expect(res.status).toBe(201);
    expect(res.body.category).toBe("Bache");
    expect(res.body.ai_category).toBe("Bache");
  });

  it("sin pistas en el texto usa la categoría indicada; si no es válida o falta, queda en Otro", async () => {
    expect((await crear({ category: "Vereda", description: "algo raro" })).body.category).toBe("Vereda");
    expect((await crear({ category: "Inventada", description: "algo raro" })).body.category).toBe("Otro");
    const sinCategoria = await crear({ description: "algo raro" });
    expect(sinCategoria.status).toBe(201);
    expect(sinCategoria.body.category).toBe("Otro");
  });

  it("la urgencia, la sugerencia y el razonamiento los decide el servidor", async () => {
    const res = await crear({
      description: "Bache profundo cerca del colegio",
      ai_category: "Basura",
      ai_urgency: "Baja",
      current_urgency: "Baja",
      reasoning: "mentira",
    });
    expect(res.body.ai_category).toBe("Bache");
    expect(res.body.ai_urgency).toBe("Alta");
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.reasoning).toContain("urgencia alta");
    expect(res.body.reasoning).not.toContain("mentira");
  });

  it("guarda los criterios de urgencia y los devuelve en la lista", async () => {
    const res = await crear({ description: "Bache profundo cerca del colegio" });
    expect(res.body.criterios).toEqual(["sensible", "magnitud"]);

    const lista = await request(app).get("/api/reports");
    expect(lista.body.find((r) => r.id === res.body.id).criterios).toEqual(["sensible", "magnitud"]);

    const sinCriterios = await crear({ description: "Bache de prueba" });
    expect(sinCriterios.body.criterios).toEqual([]);
  });

  it("con 'Clasificar automáticamente' apagado, vale la categoría del vecino y no hay sugerencia", async () => {
    await ajustes({ ai_classify: false });
    const res = await crear({ category: "Basura", description: "Hay un bache enorme" });
    await ajustes({ ai_classify: true });
    expect(res.body.category).toBe("Basura");
    expect(res.body.ai_category).toBeNull();
  });

  it("con 'Priorizar automáticamente' apagado, la urgencia es Media y no hay sugerencia", async () => {
    await ajustes({ ai_priority: false });
    const res = await crear({ description: "Bache profundo cerca del colegio" });
    await ajustes({ ai_priority: true });
    expect(res.body.current_urgency).toBe("Media");
    expect(res.body.ai_urgency).toBeNull();
    expect(res.body.reasoning).toBeNull();
    expect(res.body.criterios).toEqual([]);
  });
});

describe("POST /api/reports/clasificar (vista previa)", () => {
  let vecinoToken;
  let adminToken;

  beforeAll(async () => {
    vecinoToken = (await crearVecino()).token;
    adminToken = await loginAdmin();
  });

  const clasificarTexto = (body, token = vecinoToken) =>
    request(app).post("/api/reports/clasificar").set(token ? conToken(token) : {}).send(body);

  it("devuelve la misma clasificación que se aplicaría al crear el reporte", async () => {
    const res = await clasificarTexto({ description: "Fuga de agua frente al colegio" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      categoria: "Fuga de agua",
      sugerida: "Fuga de agua",
      urgencia: "Media",
      criterios: ["sensible"],
      entidad_sugerida: "sedapal",
    });
    expect(res.body.razonamiento).toContain("urgencia media");
  });

  it("pide sesión de vecino y valida el texto", async () => {
    expect((await clasificarTexto({ description: "bache" }, null)).status).toBe(401);
    expect((await clasificarTexto({ description: "bache" }, adminToken)).status).toBe(403);
    expect((await clasificarTexto({ description: 123 })).status).toBe(400);
    expect((await clasificarTexto({ description: "a".repeat(2001) })).status).toBe(400);
  });
});

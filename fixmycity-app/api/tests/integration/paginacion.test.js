import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let duenio;
let otroVecino;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const ids = (lista) => lista.map((r) => r.id);

async function crearReporte(overrides = {}) {
  const res = await request(app)
    .post("/api/reports")
    .set(conToken(duenio.token))
    .send({ category: "Vereda", zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Prueba", ...overrides });
  expect(res.status).toBe(201);
  return res.body;
}

const lista = (query = "", token) =>
  request(app).get(`/api/reports${query}`).set(token ? conToken(token) : {});

/** Recorre todas las páginas y junta los ids. */
async function todasLasPaginas(extra = "", token, limite = 7) {
  const primera = await lista(`?limite=${limite}&pagina=1${extra}`, token);
  const paginas = Number(primera.headers["x-total-pages"]);
  let todos = ids(primera.body);
  for (let p = 2; p <= paginas; p++) {
    todos = todos.concat(ids((await lista(`?limite=${limite}&pagina=${p}${extra}`, token)).body));
  }
  return { ids: todos, total: Number(primera.headers["x-total-count"]), paginas };
}

beforeAll(async () => {
  duenio = await crearVecino();
  otroVecino = await crearVecino();
  adminToken = await loginAdmin();
  // Unos cuantos reportes para que haya varias páginas.
  for (let i = 0; i < 5; i++) await crearReporte({ address: `Calle Paginada ${i}` });
});

describe("GET /api/reports sin paginar", () => {
  it("sigue devolviendo todos, como antes, sin encabezados de paginación", async () => {
    const res = await lista();
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(5);
    expect(res.headers["x-total-count"]).toBeUndefined();
  });
});

describe("GET /api/reports?limite=&pagina=", () => {
  it("devuelve una página y deja el total en los encabezados", async () => {
    const todos = (await lista()).body;
    const res = await lista("?limite=3&pagina=1");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.headers["x-total-count"]).toBe(String(todos.length));
    expect(res.headers["x-page"]).toBe("1");
    expect(res.headers["x-per-page"]).toBe("3");
    expect(res.headers["x-total-pages"]).toBe(String(Math.ceil(todos.length / 3)));
    // el más reciente primero, igual que la lista completa
    expect(ids(res.body)).toEqual(ids(todos).slice(0, 3));
  });

  it("las páginas no se repiten y juntas son exactamente la lista completa", async () => {
    const todos = (await lista()).body;
    const juntas = await todasLasPaginas();
    expect(juntas.total).toBe(todos.length);
    expect(new Set(juntas.ids).size).toBe(juntas.ids.length);
    expect(juntas.ids).toEqual(ids(todos));
  });

  it("una página más allá del final viene vacía pero con el total", async () => {
    const res = await lista("?limite=5&pagina=9999");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
    expect(Number(res.headers["x-total-count"])).toBeGreaterThan(0);
  });

  it("filtra por estado, categoría y texto", async () => {
    const r = await crearReporte({ category: "Basura", address: "Pasaje Unico Zzyx 77", description: "Basura acumulada" });
    await request(app).patch(`/api/reports/${r.id}/status`).set(conToken(adminToken)).send({ status: "En proceso" });

    const porEstado = await lista("?limite=200&estado=En proceso");
    expect(porEstado.body.length).toBeGreaterThan(0);
    expect(porEstado.body.every((x) => x.status === "En proceso")).toBe(true);

    const porCategoria = await lista("?limite=200&categoria=Basura");
    expect(porCategoria.body.every((x) => x.category === "Basura")).toBe(true);
    expect(ids(porCategoria.body)).toContain(r.id);

    const porTexto = await lista("?limite=10&q=zzyx");
    expect(ids(porTexto.body)).toEqual([r.id]);
    expect(porTexto.headers["x-total-count"]).toBe("1");

    const combinado = await lista("?limite=10&estado=En proceso&categoria=Basura&q=Pasaje Unico");
    expect(ids(combinado.body)).toEqual([r.id]);
  });

  it("un texto con caracteres raros no rompe la búsqueda", async () => {
    for (const q of ["a,b", "(x)", "50%", "a*b", "\\", "'; drop table report; --"]) {
      const res = await lista(`?limite=5&q=${encodeURIComponent(q)}`);
      expect(res.status, q).toBe(200);
    }
  });

  it("valida los parámetros", async () => {
    for (const query of [
      "?limite=0",
      "?limite=201",
      "?limite=abc",
      "?limite=2.5",
      "?limite=5&pagina=0",
      "?limite=5&pagina=x",
      "?limite=5&estado=Inventado",
      "?limite=5&categoria=Inventada",
      `?limite=5&q=${"a".repeat(101)}`,
    ]) {
      expect((await lista(query)).status, query).toBe(400);
    }
  });

  it("el navegador puede leer los encabezados de paginación (CORS)", async () => {
    const res = await request(app).get("/api/reports?limite=2").set("Origin", "http://localhost:3000");
    expect(res.headers["access-control-expose-headers"]).toContain("X-Total-Count");
  });
});

describe("la paginación respeta quién puede ver cada reporte", () => {
  it("un descartado y uno fuera del distrito no salen en lo público, pero sí para el dueño y el personal", async () => {
    const descartado = await crearReporte({ address: "Calle Descartada Paginada" });
    const fuera = await crearReporte({ address: "Calle Fuera Paginada", lat: -12.1, lng: -77.03 });
    await request(app)
      .patch(`/api/reports/${descartado.id}/descartar`)
      .set(conToken(adminToken))
      .send({ motivo: "invalido" });

    const publico = await todasLasPaginas();
    expect(publico.ids).not.toContain(descartado.id);
    expect(publico.ids).not.toContain(fuera.id);
    expect((await todasLasPaginas("", otroVecino.token)).ids).not.toContain(descartado.id);

    const delDuenio = await todasLasPaginas("", duenio.token);
    expect(delDuenio.ids).toEqual(expect.arrayContaining([descartado.id, fuera.id]));

    const personal = await todasLasPaginas("", adminToken);
    expect(personal.ids).toContain(fuera.id);
    expect(personal.ids).not.toContain(descartado.id);

    const soloDescartados = await todasLasPaginas("&descartados=solo", adminToken);
    expect(soloDescartados.ids).toContain(descartado.id);
    expect(soloDescartados.ids).not.toContain(fuera.id);

    const todos = await todasLasPaginas("&descartados=incluir", adminToken);
    expect(todos.ids).toEqual(expect.arrayContaining([descartado.id, fuera.id]));
  });

  it("las páginas coinciden con la lista completa para cada tipo de lector", async () => {
    for (const token of [undefined, duenio.token, adminToken]) {
      const completa = (await lista("", token)).body;
      const paginada = await todasLasPaginas("", token);
      expect(paginada.ids, token ? "con token" : "público").toEqual(ids(completa));
    }
  });
});

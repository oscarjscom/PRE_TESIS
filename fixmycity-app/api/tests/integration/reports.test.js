import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";

let vecinoToken;
let adminToken;
let adminId;

function idDelToken(token) {
  return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).sub;
}

beforeAll(async () => {
  const vecino = await crearVecino();
  vecinoToken = vecino.token;
  adminToken = await loginAdmin();
  adminId = idDelToken(adminToken);
});

async function crearReporte(overrides = {}) {
  return request(app)
    .post("/api/reports")
    .set("Authorization", `Bearer ${vecinoToken}`)
    .send({
      category: "Bache",
      zone_id: ZONA_PRUEBA_ID,
      address: "Av. de prueba 123",
      description: "Bache de prueba",
      ...overrides,
    });
}

describe("GET /api/reports", () => {
  it("es pública, no necesita token", async () => {
    const res = await request(app).get("/api/reports");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("GET /api/reports/:id devuelve 404 para un id inexistente", async () => {
    const res = await request(app).get("/api/reports/00000000-0000-0000-0000-000000000000");
    expect(res.status).toBe(404);
  });
});

describe("POST /api/reports", () => {
  it("rechaza la petición sin token", async () => {
    const res = await request(app).post("/api/reports").send({ category: "Bache" });
    expect(res.status).toBe(401);
  });

  it("rechaza a una cuenta administradora: solo vecinos crean reportes", async () => {
    const res = await request(app)
      .post("/api/reports")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ category: "Bache", zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123" });
    expect(res.status).toBe(403);
  });

  it("crea el reporte sin coordenadas: queda sin_gps", async () => {
    const res = await crearReporte();
    expect(res.status).toBe(201);
    expect(res.body.verificacion_ubicacion).toBe("sin_gps");
    expect(res.body.distrito_detectado).toBeNull();
  });

  it("dentro de Ate: queda dentro_jurisdiccion", async () => {
    const res = await crearReporte({ lat: -12.02, lng: -76.91 });
    expect(res.status).toBe(201);
    expect(res.body.verificacion_ubicacion).toBe("dentro_jurisdiccion");
    expect(res.body.distrito_detectado).toBe("Ate");
  });

  it("fuera de Ate: queda fuera_jurisdiccion, sin bloquear la creación", async () => {
    const res = await crearReporte({ lat: -12.1, lng: -77.03 });
    expect(res.status).toBe(201);
    expect(res.body.verificacion_ubicacion).toBe("fuera_jurisdiccion");
    expect(res.body.distrito_detectado).toBe("San Isidro");
  });

  it("si la geocodificación falla: queda sin_verificar", async () => {
    const res = await crearReporte({ lat: -12.02, lng: 123.456 });
    expect(res.status).toBe(201);
    expect(res.body.verificacion_ubicacion).toBe("sin_verificar");
  });
});

describe("POST /api/reports: validación y campos permitidos", () => {
  it("ignora status, folio y visto_at que mande el vecino", async () => {
    const res = await crearReporte({
      status: "Resuelto",
      folio: "EXP-FALSO",
      visto_at: "2020-01-01T00:00:00Z",
      created_at: "2020-01-01T00:00:00Z",
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("Recibido");
    expect(res.body.folio).not.toBe("EXP-FALSO");
    expect(res.body.visto_at).toBeNull();
    expect(res.body.created_at).not.toMatch(/^2020/);
  });

  it("rechaza coordenadas fuera de rango", async () => {
    const res = await crearReporte({ lat: 200, lng: -76.9 });
    expect(res.status).toBe(400);
  });

  it("rechaza una descripción de más de 2000 caracteres", async () => {
    const res = await crearReporte({ description: "a".repeat(2001) });
    expect(res.status).toBe(400);
  });

  it("rechaza una zona que no existe sin filtrar mensajes internos de la base", async () => {
    const res = await crearReporte({ zone_id: "00000000-0000-0000-0000-000000000000" });
    expect(res.status).toBe(400);
    expect(res.body.message).not.toMatch(/violates|foreign key|constraint/i);
  });
});

describe("Fotos (Supabase Storage)", () => {
  // PNG transparente de 1x1, el fixture clásico para pruebas de imágenes.
  const FOTO_CHICA =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

  it("sube la foto a Storage y guarda la URL pública, no el base64", async () => {
    const res = await crearReporte({ photo_url: FOTO_CHICA });
    expect(res.status).toBe(201);
    expect(res.body.photo_url).toMatch(/^http/);
    expect(res.body.photo_url).not.toMatch(/^data:/);
  });

  it("rechaza una foto que decodificada pesa más de 6MB", async () => {
    const base64Enorme = "A".repeat(9 * 1024 * 1024); // decodifica a más de 6MB
    const res = await crearReporte({ photo_url: `data:image/jpeg;base64,${base64Enorme}` });
    expect(res.status).toBe(413);
  });
});

describe("PATCH /api/reports/:id/status", () => {
  it("rechaza a un vecino: solo administradores cambian el estado", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .patch(`/api/reports/${creado.body.id}/status`)
      .set("Authorization", `Bearer ${vecinoToken}`)
      .send({ status: "En proceso" });
    expect(res.status).toBe(403);
  });

  it("un administrador cambia el estado y queda un status_event real", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .patch(`/api/reports/${creado.body.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "En proceso" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("En proceso");
    const eventos = res.body.status_event ?? [];
    expect(eventos.some((e) => e.status === "En proceso" && e.note === null)).toBe(true);
  });
});

describe("PATCH /api/reports/:id/status: validación", () => {
  it("rechaza un estado que no existe", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .patch(`/api/reports/${creado.body.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Inventado" });
    expect(res.status).toBe(400);
  });

  it("responde 404 si el reporte no existe", async () => {
    const res = await request(app)
      .patch("/api/reports/00000000-0000-0000-0000-000000000000/status")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "En proceso" });
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/reports/:id/visto", () => {
  it("rechaza a un vecino: solo administradores marcan como visto", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .patch(`/api/reports/${creado.body.id}/visto`)
      .set("Authorization", `Bearer ${vecinoToken}`);
    expect(res.status).toBe(403);
  });

  it("responde 404 si el reporte no existe", async () => {
    const res = await request(app)
      .patch("/api/reports/00000000-0000-0000-0000-000000000000/visto")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });

  it("marca visto_at y visto_by_id la primera vez, y no los cambia en una segunda llamada", async () => {
    const creado = await crearReporte();
    expect(creado.body.visto_at).toBeNull();
    expect(creado.body.visto_by_id).toBeNull();

    const primera = await request(app)
      .patch(`/api/reports/${creado.body.id}/visto`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(primera.status).toBe(200);
    expect(primera.body.visto_at).not.toBeNull();
    expect(primera.body.visto_by_id).toBe(adminId);

    const segunda = await request(app)
      .patch(`/api/reports/${creado.body.id}/visto`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(segunda.status).toBe(200);
    expect(segunda.body.visto_at).toBe(primera.body.visto_at);
    expect(segunda.body.visto_by_id).toBe(adminId);
  });
});

describe("PATCH /api/reports/:id/classification", () => {
  const corregir = (id, body, token = adminToken) =>
    request(app).patch(`/api/reports/${id}/classification`).set("Authorization", `Bearer ${token}`).send(body);

  it("rechaza a un vecino: solo administradores corrigen la clasificación", async () => {
    const creado = await crearReporte();
    const res = await corregir(creado.body.id, { category: "Vereda", urgency: "Alta" }, vecinoToken);
    expect(res.status).toBe(403);
  });

  it("rechaza sin token", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .patch(`/api/reports/${creado.body.id}/classification`)
      .send({ category: "Vereda", urgency: "Alta" });
    expect(res.status).toBe(401);
  });

  it("rechaza una categoría o urgencia que no existe", async () => {
    const creado = await crearReporte();
    expect((await corregir(creado.body.id, { category: "Inventada", urgency: "Alta" })).status).toBe(400);
    expect((await corregir(creado.body.id, { category: "Bache", urgency: "Extrema" })).status).toBe(400);
    expect((await corregir(creado.body.id, {})).status).toBe(400);
  });

  it("rechaza un motivo de más de 200 caracteres", async () => {
    const creado = await crearReporte();
    const res = await corregir(creado.body.id, { category: "Bache", urgency: "Alta", note: "a".repeat(201) });
    expect(res.status).toBe(400);
  });

  it("responde 404 si el reporte no existe", async () => {
    const res = await corregir("00000000-0000-0000-0000-000000000000", { category: "Bache", urgency: "Alta" });
    expect(res.status).toBe(404);
  });

  it("guarda la corrección, la devuelve en GET y no revela quién la hizo", async () => {
    const creado = await crearReporte({ ai_category: "Bache", ai_urgency: "Media", current_urgency: "Media" });
    expect(creado.body.correccion).toBeNull();

    const res = await corregir(creado.body.id, { category: "Vereda", urgency: "Alta", note: "Frente a un colegio" });
    expect(res.status).toBe(200);
    expect(res.body.category).toBe("Vereda");
    expect(res.body.current_urgency).toBe("Alta");
    expect(res.body.ai_category).toBe("Bache");
    expect(res.body.ai_urgency).toBe("Media");
    expect(res.body.correccion.note).toBe("Frente a un colegio");
    expect(res.body.correccion.date).toBeTruthy();
    expect(res.body).not.toHaveProperty("classification_correction");
    expect(JSON.stringify(res.body)).not.toContain(adminId);

    const lista = await request(app).get("/api/reports");
    const mismo = lista.body.find((r) => r.id === creado.body.id);
    expect(mismo.category).toBe("Vereda");
    expect(mismo.correccion.note).toBe("Frente a un colegio");
  });

  it("al volver a la sugerencia original, la corrección deja de verse", async () => {
    const creado = await crearReporte({ ai_category: "Bache", ai_urgency: "Media", current_urgency: "Media" });
    await corregir(creado.body.id, { category: "Vereda", urgency: "Alta" });
    const res = await corregir(creado.body.id, { category: "Bache", urgency: "Media" });
    expect(res.status).toBe(200);
    expect(res.body.category).toBe("Bache");
    expect(res.body.correccion).toBeNull();
  });
});

describe("POST /api/reports/:id/notes (avances)", () => {
  it("rechaza una nota vacía", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .post(`/api/reports/${creado.body.id}/notes`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ note: "   " });
    expect(res.status).toBe(400);
  });

  it("rechaza una nota de más de 500 caracteres", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .post(`/api/reports/${creado.body.id}/notes`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ note: "a".repeat(501) });
    expect(res.status).toBe(400);
  });

  it("rechaza a un vecino: solo administradores agregan avances", async () => {
    const creado = await crearReporte();
    const res = await request(app)
      .post(`/api/reports/${creado.body.id}/notes`)
      .set("Authorization", `Bearer ${vecinoToken}`)
      .send({ note: "Intento colado" });
    expect(res.status).toBe(403);
  });

  it("responde 404 si el reporte no existe", async () => {
    const res = await request(app)
      .post("/api/reports/00000000-0000-0000-0000-000000000000/notes")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ note: "Un avance" });
    expect(res.status).toBe(404);
  });

  it("agrega varios avances sin cambiar el estado del reporte", async () => {
    const creado = await crearReporte();

    const primero = await request(app)
      .post(`/api/reports/${creado.body.id}/notes`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ note: "Ya mandamos personal." });
    expect(primero.status).toBe(201);
    expect(primero.body.status).toBe(creado.body.status);

    const segundo = await request(app)
      .post(`/api/reports/${creado.body.id}/notes`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ note: "Falta un día para el repuesto." });
    expect(segundo.status).toBe(201);
    expect(segundo.body.status).toBe(creado.body.status);

    const notas = (segundo.body.status_event ?? []).filter((e) => e.note);
    expect(notas).toHaveLength(2);
    expect(notas.map((n) => n.note)).toEqual(
      expect.arrayContaining(["Ya mandamos personal.", "Falta un día para el repuesto."]),
    );
  });
});

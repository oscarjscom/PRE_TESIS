import { beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";

// El modelo real (CLIP, ~100 MB) nunca se carga en las pruebas: analizarFoto se simula aquí.
// interpretar() y el comportamiento "apagado" se prueban con el código real (vi.importActual).
vi.mock("../../src/services/vision.service.js", async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    analizarFoto: vi.fn(async () => ({
      disponible: true,
      modelo: "simulado",
      categoria: "Bache",
      confianza: 0.9,
      parece_problema: true,
      confiable: true,
      alternativas: [{ categoria: "Bache", confianza: 0.9 }],
    })),
  };
});

const { app } = await import("../../src/app.js");
const { crearVecino, loginAdmin } = await import("./helpers.js");
const real = await vi.importActual("../../src/services/vision.service.js");

// Los primeros bytes de un JPEG real; alcanza para pasar la comprobación de formato.
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32, 1)]).toString("base64");

let vecinoToken;
let adminToken;

beforeAll(async () => {
  vecinoToken = (await crearVecino()).token;
  adminToken = await loginAdmin();
});

const analizar = (body, token = vecinoToken) =>
  request(app)
    .post("/api/reports/analizar-foto")
    .set(token ? { Authorization: `Bearer ${token}` } : {})
    .send(body);

describe("POST /api/reports/analizar-foto", () => {
  it("rechaza sin token y a una cuenta municipal", async () => {
    expect((await analizar({ photo: JPEG }, null)).status).toBe(401);
    expect((await analizar({ photo: JPEG }, adminToken)).status).toBe(403);
  });

  it("devuelve la sugerencia cuando la foto es válida (con o sin prefijo data:)", async () => {
    const sinPrefijo = await analizar({ photo: JPEG });
    expect(sinPrefijo.status).toBe(200);
    expect(sinPrefijo.body).toMatchObject({ disponible: true, categoria: "Bache", confiable: true });

    const conPrefijo = await analizar({ photo: `data:image/jpeg;base64,${JPEG}` });
    expect(conPrefijo.status).toBe(200);
    expect(conPrefijo.body.categoria).toBe("Bache");
  });

  it("rechaza lo que no es una foto JPEG, PNG o WebP", async () => {
    expect((await analizar({})).status).toBe(400);
    expect((await analizar({ photo: "" })).status).toBe(400);
    expect((await analizar({ photo: 123 })).status).toBe(400);
    const texto = Buffer.from("esto no es una imagen, es solo texto").toString("base64");
    expect((await analizar({ photo: texto })).status).toBe(400);
  });
});

describe("interpretar (salida del modelo a sugerencia)", () => {
  const etiqueta = (grupo, i = 0) => real.GRUPOS[grupo][i];
  const resultado = (pares) => Object.entries(pares).map(([grupo, score]) => ({ label: etiqueta(grupo), score }));

  it("suma las descripciones de cada grupo y elige la categoría más probable", () => {
    const r = real.interpretar(
      [
        { label: etiqueta("Bache", 0), score: 0.4 },
        { label: etiqueta("Bache", 1), score: 0.3 },
        { label: etiqueta("Vereda", 0), score: 0.15 },
        { label: etiqueta("_calle", 0), score: 0.1 },
        { label: etiqueta("Basura", 0), score: 0.05 },
      ],
      0.6,
    );
    expect(r.categoria).toBe("Bache");
    expect(r.confianza).toBe(0.7);
    expect(r.parece_problema).toBe(true);
    expect(r.confiable).toBe(true);
    expect(r.alternativas.map((a) => a.categoria)).toEqual(["Bache", "Vereda", "Basura"]);
  });

  it("si la confianza no llega al umbral, no es confiable y pide revisión humana", () => {
    const r = real.interpretar(resultado({ Bache: 0.4, Vereda: 0.25, _calle: 0.2, Basura: 0.15 }), 0.75);
    expect(r.categoria).toBe("Bache");
    expect(r.parece_problema).toBe(true);
    expect(r.confiable).toBe(false);
  });

  it("una foto que se parece más a una persona o a una calle sin problemas no parece un problema", () => {
    const persona = real.interpretar(resultado({ _persona: 0.6, Bache: 0.2, Vereda: 0.1, _calle: 0.1 }), 0.5);
    expect(persona.parece_problema).toBe(false);
    expect(persona.confiable).toBe(false);

    const plaza = real.interpretar(resultado({ _calle: 0.77, Bache: 0.08, Basura: 0.05, Alumbrado: 0.1 }), 0.5);
    expect(plaza.parece_problema).toBe(false);
  });

  it("ignora etiquetas que no conoce y no falla con una lista vacía", () => {
    const r = real.interpretar([{ label: "algo raro", score: 1 }], 0.5);
    expect(r.confianza).toBe(0);
    expect(r.parece_problema).toBe(false);
    expect(real.interpretar([], 0.5).confiable).toBe(false);
  });
});

describe("analizarFoto con el servicio real", () => {
  it("si VISION_HABILITADA no está activo, responde que no está disponible sin cargar nada", async () => {
    const r = await real.analizarFoto(Buffer.from(JPEG, "base64"));
    expect(r.disponible).toBe(false);
    expect(r.motivo).toMatch(/no está activado/);
  });
});

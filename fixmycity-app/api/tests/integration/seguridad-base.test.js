import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { app } from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { errorHandler } from "../../src/middlewares/error.middleware.js";

// Una mini API con las rutas justas para probar el manejo de errores tal como lo usa la API real.
function apiDePrueba() {
  const mini = express();
  mini.use(express.json({ limit: "1kb" }));
  mini.get("/bug", () => {
    const algo = undefined;
    return algo.propiedad; // TypeError: error de programación
  });
  mini.get("/referencia", () => noExiste); // eslint-disable-line no-undef
  mini.get("/validacion", () => {
    throw new Error("La contraseña debe tener al menos 8 caracteres");
  });
  mini.get("/estado", () => {
    throw Object.assign(new Error("No tienes permiso"), { status: 403 });
  });
  mini.get("/bd-invalida", () => {
    throw Object.assign(new Error("invalid input syntax for type uuid"), { code: "22P02", details: "x", hint: "" });
  });
  mini.get("/bd-caida", () => {
    throw Object.assign(new Error('relation "report" does not exist'), { code: "42P01", details: "x", hint: "" });
  });
  mini.post("/cuerpo", (req, res) => res.json(req.body));
  mini.use((err, req, res, next) => errorHandler(err, req, res, next));
  return mini;
}

describe("manejo de errores", () => {
  const silencio = () => {};
  const conLogSilenciado = async (fn) => {
    const original = console.error;
    console.error = silencio;
    try {
      return await fn();
    } finally {
      console.error = original;
    }
  };

  it("un error de programación (TypeError, ReferenceError) da 500 sin filtrar su mensaje", async () => {
    const mini = apiDePrueba();
    for (const ruta of ["/bug", "/referencia"]) {
      const res = await conLogSilenciado(() => request(mini).get(ruta));
      expect(res.status, ruta).toBe(500);
      expect(res.body).toEqual({ message: "Error interno del servidor" });
    }
  });

  it("una validación intencional (Error con mensaje) sigue dando 400 con su mensaje", async () => {
    const res = await conLogSilenciado(() => request(apiDePrueba()).get("/validacion"));
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("La contraseña debe tener al menos 8 caracteres");
  });

  it("un error con status conserva su status", async () => {
    const res = await conLogSilenciado(() => request(apiDePrueba()).get("/estado"));
    expect(res.status).toBe(403);
  });

  it("los errores de la base de datos no muestran tablas ni columnas", async () => {
    const mini = apiDePrueba();
    const invalida = await conLogSilenciado(() => request(mini).get("/bd-invalida"));
    expect(invalida.status).toBe(400);
    expect(invalida.body.message).toBe("Datos inválidos o incompletos");
    const caida = await conLogSilenciado(() => request(mini).get("/bd-caida"));
    expect(caida.status).toBe(500);
    expect(JSON.stringify(caida.body)).not.toMatch(/relation|report/);
  });

  it("un JSON mal formado o demasiado grande da 400 o 413, no 500", async () => {
    const mini = apiDePrueba();
    const malo = await conLogSilenciado(() =>
      request(mini).post("/cuerpo").set("Content-Type", "application/json").send("{no es json"),
    );
    expect(malo.status).toBe(400);
    const grande = await conLogSilenciado(() => request(mini).post("/cuerpo").send({ texto: "a".repeat(5000) }));
    expect(grande.status).toBe(413);
  });
});

describe("la API detrás del proxy de Vercel", () => {
  it("confía en un salto de proxy, así cada cliente cuenta aparte en los límites de uso", () => {
    expect(env.trustProxy).toBe(1);
    expect(app.get("trust proxy")).toBe(1);
  });

  it("con trust proxy 1 la IP del cliente sale de X-Forwarded-For", async () => {
    const mini = express();
    mini.set("trust proxy", 1);
    mini.get("/ip", (req, res) => res.json({ ip: req.ip }));
    const a = await request(mini).get("/ip").set("X-Forwarded-For", "203.0.113.7");
    const b = await request(mini).get("/ip").set("X-Forwarded-For", "203.0.113.8");
    expect(a.body.ip).toBe("203.0.113.7");
    expect(b.body.ip).toBe("203.0.113.8");

    const sinConfianza = express(); // lo que pasaba antes: todos se ven con la IP del proxy
    sinConfianza.get("/ip", (req, res) => res.json({ ip: req.ip }));
    const c = await request(sinConfianza).get("/ip").set("X-Forwarded-For", "203.0.113.7");
    const d = await request(sinConfianza).get("/ip").set("X-Forwarded-For", "203.0.113.8");
    expect(c.body.ip).toBe(d.body.ip);
  });
});

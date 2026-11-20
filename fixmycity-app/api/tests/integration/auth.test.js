import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { DNI_NO_ENCONTRADO, DNI_RENIEC_CAIDO, NOMBRE_RENIEC_MOCK } from "./fixtures/constants.js";
import { correosEnviados } from "./setup.js";
import { crearVecino, uniqueEmail } from "./helpers.js";

describe("POST /api/auth/register", () => {
  it("crea una cuenta de vecino sin DNI, queda pendiente de verificar", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Vecino Sin Dni", email: uniqueEmail(), password: "ClaveSegura123" });

    expect(res.status).toBe(201);
    expect(res.body.role).toBe("usuario");
    expect(res.body.identidad_verificada).toBe("pendiente");
    expect(res.body).not.toHaveProperty("password_hash");
    expect(res.body).not.toHaveProperty("dni_hash");
  });

  it("verifica la identidad cuando el nombre coincide con RENIEC", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: NOMBRE_RENIEC_MOCK,
      email: uniqueEmail(),
      password: "ClaveSegura123",
      dni: "46027800",
    });

    expect(res.status).toBe(201);
    expect(res.body.identidad_verificada).toBe("verificada");
    expect(res.body.nombre_reniec).toBe(NOMBRE_RENIEC_MOCK);
  });

  it("marca no_coincide cuando el nombre declarado no es el de RENIEC", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Otro Nombre Cualquiera",
      email: uniqueEmail(),
      password: "ClaveSegura123",
      dni: "46027801",
    });

    expect(res.status).toBe(201);
    expect(res.body.identidad_verificada).toBe("no_coincide");
  });

  it("marca no_coincide cuando el DNI no existe en RENIEC (404)", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Vecino Dni Inexistente",
      email: uniqueEmail(),
      password: "ClaveSegura123",
      dni: DNI_NO_ENCONTRADO,
    });

    expect(res.status).toBe(201);
    expect(res.body.identidad_verificada).toBe("no_coincide");
  });

  it("modo degradado: queda pendiente cuando RENIEC no responde (503)", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Vecino Reniec Caido",
      email: uniqueEmail(),
      password: "ClaveSegura123",
      dni: DNI_RENIEC_CAIDO,
    });

    expect(res.status).toBe(201);
    expect(res.body.identidad_verificada).toBe("pendiente");
  });

  it("rechaza un segundo registro con el mismo DNI", async () => {
    const dni = "46027802";
    await request(app)
      .post("/api/auth/register")
      .send({ name: NOMBRE_RENIEC_MOCK, email: uniqueEmail(), password: "ClaveSegura123", dni });

    const segundo = await request(app)
      .post("/api/auth/register")
      .send({ name: NOMBRE_RENIEC_MOCK, email: uniqueEmail(), password: "ClaveSegura123", dni });

    expect(segundo.status).toBe(409);
  });

  it("ignora el role que venga en el body: siempre crea una cuenta usuario", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Intento De Admin",
      email: uniqueEmail(),
      password: "ClaveSegura123",
      role: "administrador",
    });

    expect(res.status).toBe(201);
    expect(res.body.role).toBe("usuario");
  });

  it("rechaza una contraseña de menos de 8 caracteres", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Vecino Clave Corta", email: uniqueEmail(), password: "1234567" });

    expect(res.status).toBe(400);
  });

  it("rechaza un correo ya registrado", async () => {
    const email = uniqueEmail();
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Primera Cuenta", email, password: "ClaveSegura123" });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Segunda Cuenta", email, password: "ClaveSegura123" });

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("devuelve un token con credenciales correctas", async () => {
    const { email, password } = await crearVecino();
    const res = await request(app).post("/api/auth/login").send({ email, password });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user.email).toBe(email);
  });

  it("rechaza credenciales incorrectas", async () => {
    const { email } = await crearVecino();
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "la-clave-equivocada" });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/auth/consultar-dni", () => {
  it("devuelve el nombre para un DNI válido, sin crear nada", async () => {
    const res = await request(app).get("/api/auth/consultar-dni").query({ numero: "46027803" });

    expect(res.status).toBe(200);
    expect(res.body.fullName).toBe(NOMBRE_RENIEC_MOCK);
  });

  it("rechaza un número que no tiene 8 dígitos", async () => {
    const res = await request(app).get("/api/auth/consultar-dni").query({ numero: "123" });

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/verificar-identidad", () => {
  it("rechaza la petición sin token", async () => {
    const res = await request(app).post("/api/auth/verificar-identidad").send({ dni: "46027804" });

    expect(res.status).toBe(401);
  });

  it("reintenta y verifica un registro que quedó pendiente (sin DNI inicial)", async () => {
    const { token } = await crearVecino({ name: NOMBRE_RENIEC_MOCK });

    const res = await request(app)
      .post("/api/auth/verificar-identidad")
      .set("Authorization", `Bearer ${token}`)
      .send({ dni: "46027805" });

    expect(res.status).toBe(200);
    expect(res.body.identidad_verificada).toBe("verificada");
  });

  it("rechaza reintentar si ya está verificada", async () => {
    const { token } = await crearVecino({ name: NOMBRE_RENIEC_MOCK, dni: "46027806" });

    const res = await request(app)
      .post("/api/auth/verificar-identidad")
      .set("Authorization", `Bearer ${token}`)
      .send({ dni: "46027806" });

    expect(res.status).toBe(400);
  });
});

describe("PATCH /api/auth/cargo", () => {
  it("rechaza la petición sin token", async () => {
    const res = await request(app).patch("/api/auth/cargo").send({ cargo: "Supervisor" });
    expect(res.status).toBe(401);
  });

  it("guarda el cargo y lo devuelve en el usuario", async () => {
    const { token } = await crearVecino();
    const res = await request(app)
      .patch("/api/auth/cargo")
      .set("Authorization", `Bearer ${token}`)
      .send({ cargo: "Coordinador de Operaciones" });
    expect(res.status).toBe(200);
    expect(res.body.cargo).toBe("Coordinador de Operaciones");
  });

  it("rechaza un cargo de más de 100 caracteres", async () => {
    const { token } = await crearVecino();
    const res = await request(app)
      .patch("/api/auth/cargo")
      .set("Authorization", `Bearer ${token}`)
      .send({ cargo: "a".repeat(101) });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/refresh", () => {
  it("el login entrega un refreshToken además del token", async () => {
    const { email, password } = await crearVecino();
    const res = await request(app).post("/api/auth/login").send({ email, password });

    expect(res.status).toBe(200);
    expect(typeof res.body.refreshToken).toBe("string");
    expect(res.body.refreshToken).not.toBe(res.body.token);
  });

  it("cambia un refreshToken válido por un par nuevo que sí sirve", async () => {
    const { refreshToken, email } = await crearVecino();
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.refreshToken).not.toBe(refreshToken);
    expect(res.body.user.email).toBe(email);
    expect(res.body.user).not.toHaveProperty("password_hash");

    const protegida = await request(app)
      .post("/api/auth/verificar-identidad")
      .set("Authorization", `Bearer ${res.body.token}`)
      .send({ dni: "46027807" });
    expect(protegida.status).not.toBe(401);
  });

  it("rota: un refreshToken ya usado no sirve una segunda vez", async () => {
    const { refreshToken } = await crearVecino();
    await request(app).post("/api/auth/refresh").send({ refreshToken });

    const segundo = await request(app).post("/api/auth/refresh").send({ refreshToken });

    expect(segundo.status).toBe(400);
  });

  it("rechaza un refreshToken inventado", async () => {
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken: "no-existe" });

    expect(res.status).toBe(400);
  });

  it("rechaza la petición sin refreshToken", async () => {
    const res = await request(app).post("/api/auth/refresh").send({});

    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/logout", () => {
  it("revoca el refreshToken: ya no se puede renovar la sesión con él", async () => {
    const { refreshToken } = await crearVecino();

    const logout = await request(app).post("/api/auth/logout").send({ refreshToken });
    expect(logout.status).toBe(204);

    const res = await request(app).post("/api/auth/refresh").send({ refreshToken });
    expect(res.status).toBe(400);
  });

  it("responde 204 aunque no se mande ningún refreshToken", async () => {
    const res = await request(app).post("/api/auth/logout").send({});

    expect(res.status).toBe(204);
  });
});

describe("POST /api/auth/forgot-password", () => {
  beforeEach(() => {
    correosEnviados.length = 0;
  });

  it("manda un enlace con token al correo de una cuenta existente", async () => {
    const { email } = await crearVecino();
    const res = await request(app).post("/api/auth/forgot-password").send({ email });

    expect(res.status).toBe(200);
    expect(correosEnviados).toHaveLength(1);
    expect(correosEnviados[0].to).toBe(email);
    expect(correosEnviados[0].resetUrl).toMatch(/\/restablecer-contrasena\?token=[0-9a-f]{64}$/);
  });

  it("responde igual con un correo que no existe, sin mandar nada", async () => {
    const existente = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: (await crearVecino()).email });
    correosEnviados.length = 0;

    const res = await request(app).post("/api/auth/forgot-password").send({ email: uniqueEmail("nadie") });

    expect(res.status).toBe(existente.status);
    expect(res.body).toEqual(existente.body);
    expect(correosEnviados).toHaveLength(0);
  });
});

describe("POST /api/auth/reset-password", () => {
  beforeEach(() => {
    correosEnviados.length = 0;
  });

  async function pedirToken(email) {
    await request(app).post("/api/auth/forgot-password").send({ email });
    return new URL(correosEnviados.at(-1).resetUrl).searchParams.get("token");
  }

  it("cambia la contraseña: la nueva entra y la anterior deja de servir", async () => {
    const { email, password } = await crearVecino();
    const token = await pedirToken(email);

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "ClaveNueva456" });
    expect(res.status).toBe(200);

    const conNueva = await request(app).post("/api/auth/login").send({ email, password: "ClaveNueva456" });
    expect(conNueva.status).toBe(200);

    const conAnterior = await request(app).post("/api/auth/login").send({ email, password });
    expect(conAnterior.status).toBe(400);
  });

  it("el enlace es de un solo uso", async () => {
    const { email } = await crearVecino();
    const token = await pedirToken(email);
    await request(app).post("/api/auth/reset-password").send({ token, password: "ClaveNueva456" });

    const segundo = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "OtraClave789" });

    expect(segundo.status).toBe(400);
  });

  it("cierra las sesiones abiertas: el refreshToken anterior queda revocado", async () => {
    const { email, refreshToken } = await crearVecino();
    const token = await pedirToken(email);
    await request(app).post("/api/auth/reset-password").send({ token, password: "ClaveNueva456" });

    const res = await request(app).post("/api/auth/refresh").send({ refreshToken });

    expect(res.status).toBe(400);
  });

  it("rechaza un token inventado", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "no-existe", password: "ClaveNueva456" });

    expect(res.status).toBe(400);
  });

  it("rechaza una contraseña de menos de 8 caracteres y no gasta el enlace", async () => {
    const { email } = await crearVecino();
    const token = await pedirToken(email);

    const corta = await request(app).post("/api/auth/reset-password").send({ token, password: "1234567" });
    expect(corta.status).toBe(400);

    const bien = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "ClaveNueva456" });
    expect(bien.status).toBe(200);
  });
});

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { supabase } from "../../src/config/supabase.js";
import { ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin, uniqueEmail } from "./helpers.js";
import { correosEnviados } from "./setup.js";

let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const login = (email, password) => request(app).post("/api/auth/login").send({ email, password });
const cambiarClave = (token, cuerpo) =>
  request(app).patch("/api/auth/password").set(conToken(token)).send(cuerpo);
const estado = (id, activo, token = adminToken) =>
  request(app).patch(`/api/users/${id}/estado`).set(conToken(token)).send({ activo });

const personalCreado = [];

/** Una cuenta de personal más (el rol solo se cambia a mano en la base, nunca por la API). */
async function crearPersonal() {
  const cuenta = await crearVecino({ email: uniqueEmail("personal") });
  const { error } = await supabase.from("user").update({ role: "administrador" }).eq("id", cuenta.user.id);
  expect(error).toBeNull();
  personalCreado.push(cuenta.user.id);
  const sesion = await login(cuenta.email, cuenta.password);
  return { ...cuenta, token: sesion.body.token, id: cuenta.user.id };
}

beforeAll(async () => {
  adminToken = await loginAdmin();
});

// Estas cuentas de personal son solo para estas pruebas: se devuelven a vecinos para que no cuenten como
// destinatarios de los avisos por correo en otros archivos (el orden en que corren los archivos varía).
afterAll(async () => {
  if (personalCreado.length > 0) {
    await supabase.from("user").update({ role: "usuario" }).in("id", personalCreado);
  }
});

describe("PATCH /api/auth/password (cambiar contraseña con la sesión abierta)", () => {
  it("cambia la clave, cierra las otras sesiones y deja esta abierta con tokens nuevos", async () => {
    const cuenta = await crearVecino();
    const otraSesion = await login(cuenta.email, cuenta.password);

    const res = await cambiarClave(cuenta.token, { currentPassword: cuenta.password, newPassword: "ClaveNueva456" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();

    expect((await login(cuenta.email, cuenta.password)).status).toBe(400); // la clave vieja ya no sirve
    expect((await login(cuenta.email, "ClaveNueva456")).status).toBe(200);

    // la otra sesión queda cerrada...
    const refrescarOtra = await request(app).post("/api/auth/refresh").send({ refreshToken: otraSesion.body.refreshToken });
    expect(refrescarOtra.status).toBe(400);
    // ...y la de ahora sigue viva con el token nuevo
    const refrescarEsta = await request(app).post("/api/auth/refresh").send({ refreshToken: res.body.refreshToken });
    expect(refrescarEsta.status).toBe(200);
  });

  it("pide la contraseña actual y valida la nueva", async () => {
    const cuenta = await crearVecino();
    expect((await cambiarClave(cuenta.token, { newPassword: "ClaveNueva456" })).status).toBe(400);
    expect((await cambiarClave(cuenta.token, { currentPassword: "incorrecta1", newPassword: "ClaveNueva456" })).status).toBe(400);
    expect((await cambiarClave(cuenta.token, { currentPassword: cuenta.password, newPassword: "corta" })).status).toBe(400);
    expect((await cambiarClave(cuenta.token, { currentPassword: cuenta.password, newPassword: cuenta.password })).status).toBe(400);
    expect((await cambiarClave(cuenta.token, { currentPassword: cuenta.password, newPassword: "a".repeat(73) })).status).toBe(400);
    // nada de lo anterior cambió la clave
    expect((await login(cuenta.email, cuenta.password)).status).toBe(200);
  });

  it("necesita sesión", async () => {
    const res = await request(app).patch("/api/auth/password").send({ currentPassword: "x", newPassword: "ClaveNueva456" });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/users (lista de cuentas)", () => {
  it("solo la ve el personal y no trae datos sensibles", async () => {
    const cuenta = await crearVecino();
    expect((await request(app).get("/api/users")).status).toBe(401);
    expect((await request(app).get("/api/users").set(conToken(cuenta.token))).status).toBe(403);

    const res = await request(app).get("/api/users").set(conToken(adminToken));
    expect(res.status).toBe(200);
    const propia = res.body.find((u) => u.id === cuenta.user.id);
    expect(propia).toMatchObject({ email: cuenta.email, role: "usuario", activo: true });
    expect(JSON.stringify(res.body)).not.toMatch(/password_hash|dni_hash/);
  });

  it("filtra por texto, rol y estado", async () => {
    const cuenta = await crearVecino({ email: uniqueEmail("buscame") });
    const porTexto = await request(app).get("/api/users?q=buscame").set(conToken(adminToken));
    expect(porTexto.body.map((u) => u.id)).toContain(cuenta.user.id);

    const soloPersonal = await request(app).get("/api/users?rol=administrador").set(conToken(adminToken));
    expect(soloPersonal.body.length).toBeGreaterThan(0);
    expect(soloPersonal.body.every((u) => u.role === "administrador")).toBe(true);

    const desactivadas = await request(app).get("/api/users?activo=false").set(conToken(adminToken));
    expect(desactivadas.body.every((u) => u.activo === false)).toBe(true);
  });
});

describe("PATCH /api/users/:id/estado (desactivar y reactivar)", () => {
  it("una cuenta desactivada no puede entrar, ni renovar su sesión, ni usar su token", async () => {
    const cuenta = await crearVecino();
    const sesion = await login(cuenta.email, cuenta.password);

    // antes: funciona
    const antes = await request(app)
      .post("/api/reports")
      .set(conToken(sesion.body.token))
      .send({ zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Bache" });
    expect(antes.status).toBe(201);

    const res = await estado(cuenta.user.id, false);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: cuenta.user.id, activo: false });
    expect(res.body.desactivado_at).toBeTruthy();

    // iniciar sesión: 403 (solo con la contraseña correcta; con una mala sigue siendo "credenciales inválidas")
    const entrar = await login(cuenta.email, cuenta.password);
    expect(entrar.status).toBe(403);
    expect(entrar.body.message).toMatch(/desactivada/);
    expect((await login(cuenta.email, "incorrecta123")).status).toBe(400);

    // renovar la sesión: 403, y su token actual deja de servir
    const renovar = await request(app).post("/api/auth/refresh").send({ refreshToken: sesion.body.refreshToken });
    expect([400, 403]).toContain(renovar.status);
    const despues = await request(app)
      .post("/api/reports")
      .set(conToken(sesion.body.token))
      .send({ zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", description: "Bache" });
    expect(despues.status).toBe(401);
    expect(despues.body.message).toMatch(/desactivada/);

    // sus reportes siguen ahí
    const reportes = await request(app).get("/api/reports");
    expect(reportes.body.map((r) => r.id)).toContain(antes.body.id);
  });

  it("una cuenta desactivada no recibe el correo de recuperación", async () => {
    const cuenta = await crearVecino();
    await estado(cuenta.user.id, false);
    const antes = correosEnviados.length;
    const res = await request(app).post("/api/auth/forgot-password").send({ email: cuenta.email });
    expect(res.status).toBe(200); // igual que siempre: no revela nada
    expect(correosEnviados.length).toBe(antes);
  });

  it("se puede reactivar y vuelve a entrar", async () => {
    const cuenta = await crearVecino();
    await estado(cuenta.user.id, false);
    expect((await login(cuenta.email, cuenta.password)).status).toBe(403);

    const res = await estado(cuenta.user.id, true);
    expect(res.body).toMatchObject({ activo: true, desactivado_at: null });
    expect((await login(cuenta.email, cuenta.password)).status).toBe(200);
  });

  it("el personal desactivado deja de ver lo interno aunque su token siga vigente", async () => {
    const personal = await crearPersonal();
    const vistaPersonal = await request(app).get("/api/reports?descartados=solo").set(conToken(personal.token));
    expect(vistaPersonal.status).toBe(200);

    await estado(personal.id, false);
    // en una ruta de personal: 401
    const ruta = await request(app).get("/api/settings").set(conToken(personal.token));
    expect(ruta.status).toBe(401);
    // en una ruta pública con token opcional: se trata como anónimo (no ve descartados)
    const publica = await request(app).get("/api/reports").set(conToken(personal.token));
    expect(publica.status).toBe(200);
  });

  it("no deja desactivar la propia cuenta", async () => {
    const personal = await crearPersonal();
    const res = await estado(personal.id, false, personal.token);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/propia cuenta/);
    expect((await login(personal.email, personal.password)).status).toBe(200);
  });

  it("solo lo hace el personal y valida el cuerpo y el id", async () => {
    const cuenta = await crearVecino();
    const otra = await crearVecino();
    expect((await estado(otra.user.id, false, cuenta.token)).status).toBe(403);
    expect((await request(app).patch(`/api/users/${otra.user.id}/estado`).send({ activo: false })).status).toBe(401);

    for (const activo of ["no", 0, null, undefined]) {
      expect((await estado(otra.user.id, activo)).status, String(activo)).toBe(400);
    }
    expect((await estado("00000000-0000-0000-0000-000000000000", false)).status).toBe(404);
    expect((await estado("no-es-un-uuid", false)).status).toBe(400);
  });
});

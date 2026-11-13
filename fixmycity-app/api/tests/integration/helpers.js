import request from "supertest";
import { app } from "../../src/app.js";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "./fixtures/constants.js";

export function uniqueEmail(prefix = "vecino") {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@fixmycity.test`;
}

export async function loginAdmin() {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  return res.body.token;
}

/** Registra una cuenta de vecino nueva y devuelve su token ya logueado. */
export async function crearVecino({
  email = uniqueEmail(),
  password = "ClaveSegura123",
  name = "Vecino de Prueba",
  dni,
} = {}) {
  await request(app)
    .post("/api/auth/register")
    .send({ name, email, password, ...(dni ? { dni } : {}) });
  const login = await request(app).post("/api/auth/login").send({ email, password });
  return {
    token: login.body.token,
    refreshToken: login.body.refreshToken,
    user: login.body.user,
    email,
    password,
    name,
  };
}

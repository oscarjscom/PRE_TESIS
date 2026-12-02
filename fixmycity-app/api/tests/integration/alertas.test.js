import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { supabase } from "../../src/config/supabase.js";
import {
  correoReporteUrgente,
  correoSemanal,
  correoVencidos,
  destinatariosDelPersonal,
  esCorreoReal,
} from "../../src/services/alerts.service.js";
import { ADMIN_EMAIL, ZONA_PRUEBA_ID } from "./fixtures/constants.js";
import { crearVecino, loginAdmin } from "./helpers.js";
import { avisosEnviados, fallarAvisos } from "./setup.js";

let vecinoToken;
let adminToken;

const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const DIA_MS = 24 * 60 * 60 * 1000;
const SIN_FILTRO = "00000000-0000-0000-0000-000000000000";
const DEADLINES = { Bache: 15, Vereda: 12, Escalón: 10, Alumbrado: 7, Basura: 3, "Fuga de agua": 2, Otro: 10 };

// "profundo" + "colegio" son dos criterios: urgencia Alta. "colegio" solo: Media. Sin criterios: Baja.
const ALTA = "Bache profundo cerca del colegio";
const MEDIA = "Bache cerca del colegio";
const BAJA = "Bache de prueba";

const ajustes = (cambios) => request(app).patch("/api/settings").set(conToken(adminToken)).send(cambios);

const crear = (body) =>
  request(app)
    .post("/api/reports")
    .set(conToken(vecinoToken))
    .send({ category: "Bache", zone_id: ZONA_PRUEBA_ID, address: "Av. de prueba 123", ...body });

/** Deja los resúmenes como si nunca se hubieran mandado. */
async function limpiarReclamos() {
  const { error } = await supabase
    .from("settings")
    .update({ ultimo_aviso_vencidos_at: null, ultimo_resumen_semanal_at: null })
    .neq("id", SIN_FILTRO);
  expect(error).toBeNull();
}

const columnaDeSettings = async (campo) => {
  const { data } = await supabase.from("settings").select(campo).limit(1).single();
  return data[campo];
};

/** Los avisos nuevos desde `antes` cuyo asunto empieza con `prefijo`. */
const nuevos = (antes, prefijo) => avisosEnviados.slice(antes).filter((a) => a.subject.startsWith(prefijo));

const destinatariosGuardados = env.alertasDestinatarios;

beforeAll(async () => {
  vecinoToken = (await crearVecino()).token;
  adminToken = await loginAdmin();
  // Otros archivos de pruebas pueden dejar más cuentas de personal: aquí los avisos van solo a la cuenta de pruebas.
  env.alertasDestinatarios = [ADMIN_EMAIL];
});

afterAll(async () => {
  env.alertasDestinatarios = destinatariosGuardados;
  fallarAvisos.activo = false;
  await ajustes({ alert_urgent: true, alert_overdue: true, alert_weekly: false, deadlines: DEADLINES });
});

describe("aviso inmediato de un reporte de urgencia alta", () => {
  beforeAll(async () => {
    await ajustes({ alert_urgent: true, alert_overdue: false, alert_weekly: false });
  });

  it("avisa al personal con el reporte y un enlace al panel", async () => {
    const antes = avisosEnviados.length;
    const res = await crear({ description: ALTA });
    expect(res.status).toBe(201);
    expect(res.body.current_urgency).toBe("Alta");

    const avisos = nuevos(antes, "Urgencia alta");
    expect(avisos).toHaveLength(1);
    expect(avisos[0].to).toBe(ADMIN_EMAIL);
    expect(avisos[0].subject).toBe("Urgencia alta: Bache en Av. de prueba 123");
    expect(avisos[0].text).toContain("Tipo: Bache");
    expect(avisos[0].text).toContain(`/municipalidad?id=${res.body.id}`);
  });

  it("no avisa si la urgencia es media o baja", async () => {
    const antes = avisosEnviados.length;
    await crear({ description: MEDIA, lat: -12.02, lng: -76.91 });
    await crear({ description: BAJA });
    expect(nuevos(antes, "Urgencia alta")).toHaveLength(0);
  });

  it("no avisa con el interruptor apagado", async () => {
    await ajustes({ alert_urgent: false });
    const antes = avisosEnviados.length;
    await crear({ description: ALTA });
    await ajustes({ alert_urgent: true });
    expect(nuevos(antes, "Urgencia alta")).toHaveLength(0);
  });

  it("no avisa de un reporte que quedó fuera del distrito", async () => {
    const antes = avisosEnviados.length;
    // lat < -12.05 simula San Isidro (ver setup.js)
    const res = await crear({ description: ALTA, lat: -12.1, lng: -77.03 });
    expect(res.body.verificacion_ubicacion).toBe("fuera_jurisdiccion");
    expect(nuevos(antes, "Urgencia alta")).toHaveLength(0);
  });

  it("si el correo falla, el reporte se crea igual", async () => {
    fallarAvisos.activo = true;
    try {
      const res = await crear({ description: ALTA });
      expect(res.status).toBe(201);
    } finally {
      fallarAvisos.activo = false;
    }
  });

  it("el texto del vecino va escapado en el correo HTML", () => {
    const { html } = correoReporteUrgente({
      id: "abc",
      category: "Bache",
      address: "<b>Av. X</b>",
      description: "<script>alert(1)</script> hueco",
    });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;b&gt;Av. X&lt;/b&gt;");
  });
});

describe("resumen diario de reportes vencidos", () => {
  beforeAll(async () => {
    await ajustes({ alert_urgent: false, alert_overdue: true, alert_weekly: false, deadlines: DEADLINES });
  });

  async function crearVencido() {
    const r = await crear({ category: "Basura", description: "Basura acumulada" });
    await supabase
      .from("report")
      .update({ created_at: new Date(Date.now() - 500 * DIA_MS).toISOString() })
      .eq("id", r.body.id);
    return r.body;
  }

  it("manda un resumen con los vencidos y no lo repite el mismo día", async () => {
    const vencido = await crearVencido();
    await limpiarReclamos();
    const antes = avisosEnviados.length;

    await request(app).get("/api/reports");
    const avisos = nuevos(antes, "");
    const resumen = avisos.filter((a) => /vencido/i.test(a.subject));
    expect(resumen).toHaveLength(1);
    expect(resumen[0].to).toBe(ADMIN_EMAIL);
    expect(resumen[0].text).toMatch(/superó|superaron/);
    expect(resumen[0].text).toContain("el plazo de atención de su categoría");
    expect(resumen[0].text).toContain(`EXP-${vencido.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`);

    const segundaVez = avisosEnviados.length;
    await request(app).get("/api/reports");
    expect(nuevos(segundaVez, "").filter((a) => /vencido/i.test(a.subject))).toHaveLength(0);
  });

  it("con varias peticiones a la vez, el resumen sale una sola vez", async () => {
    await limpiarReclamos();
    const antes = avisosEnviados.length;
    await Promise.all([1, 2, 3, 4].map(() => request(app).get("/api/reports")));
    expect(nuevos(antes, "").filter((a) => /vencido/i.test(a.subject))).toHaveLength(1);
  });

  it("con el interruptor apagado no manda nada", async () => {
    await ajustes({ alert_overdue: false });
    await limpiarReclamos();
    const antes = avisosEnviados.length;
    await request(app).get("/api/reports");
    await ajustes({ alert_overdue: true });
    expect(nuevos(antes, "").filter((a) => /vencido/i.test(a.subject))).toHaveLength(0);
  });

  it("si el envío falla, devuelve el reclamo y se reintenta en la siguiente revisión", async () => {
    await limpiarReclamos();
    fallarAvisos.activo = true;
    const antes = avisosEnviados.length;
    try {
      const res = await request(app).get("/api/reports");
      expect(res.status).toBe(200); // un error de correo nunca rompe la lectura
    } finally {
      fallarAvisos.activo = false;
    }
    expect(nuevos(antes, "")).toHaveLength(0);
    expect(await columnaDeSettings("ultimo_aviso_vencidos_at")).toBeNull();

    await request(app).get("/api/reports");
    expect(nuevos(antes, "").filter((a) => /vencido/i.test(a.subject))).toHaveLength(1);
  });

  it("el correo muestra hasta 10 reportes y cuenta el resto", () => {
    const ahora = Date.now();
    const vencidos = Array.from({ length: 13 }, (_, i) => ({
      id: `00000000-0000-0000-0000-0000000000${String(i).padStart(2, "0")}`,
      folio: `EXP-${i}`,
      category: "Bache",
      address: `Calle ${i}`,
      created_at: new Date(ahora - 20 * DIA_MS).toISOString(),
    }));
    const { asunto, texto } = correoVencidos(vencidos, ahora);
    expect(asunto).toBe("13 reportes vencidos — FixMyCity Ate");
    expect(texto.match(/^- EXP-/gm)).toHaveLength(10);
    expect(texto).toContain("... y 3 más.");
    expect(texto).toContain("20 días");
    expect(correoVencidos(vencidos.slice(0, 1), ahora).asunto).toBe("1 reporte vencido — FixMyCity Ate");
  });
});

describe("resumen semanal", () => {
  beforeAll(async () => {
    await ajustes({ alert_urgent: false, alert_overdue: false, alert_weekly: true });
  });

  afterAll(async () => {
    await ajustes({ alert_weekly: false });
  });

  it("manda las cifras de la semana una sola vez", async () => {
    await crear({ description: BAJA });
    await limpiarReclamos();
    const antes = avisosEnviados.length;

    await Promise.all([1, 2, 3].map(() => request(app).get("/api/reports")));
    const resumen = nuevos(antes, "Resumen semanal");
    expect(resumen).toHaveLength(1);
    expect(resumen[0].to).toBe(ADMIN_EMAIL);
    expect(resumen[0].text).toMatch(/Reportes recibidos esta semana: [1-9]\d*/);
    expect(resumen[0].text).toContain("Pendientes en total:");

    const despues = avisosEnviados.length;
    await request(app).get("/api/reports");
    expect(nuevos(despues, "Resumen semanal")).toHaveLength(0);
  });

  it("las cifras se arman con los datos reales", () => {
    const { texto, html } = correoSemanal({ recibidos: 12, resueltos: 5, pendientes: 20, vencidos: 3, urgentes: 2 });
    expect(texto).toContain("- Reportes recibidos esta semana: 12");
    expect(texto).toContain("- Resueltos esta semana: 5");
    expect(texto).toContain("- De ellos, vencidos: 3");
    expect(html).toContain("<b>20</b>");
  });
});

describe("a quién se avisa", () => {
  it("descarta cuentas de prueba y dominios reservados", () => {
    expect(esCorreoReal("jefe@muniate.gob.pe")).toBe(true);
    expect(esCorreoReal("alguien@tecsup.edu.pe")).toBe(true);
    expect(esCorreoReal("admin.prueba@example.com")).toBe(false);
    expect(esCorreoReal("x@example.org")).toBe(false);
    expect(esCorreoReal("x@servidor.local")).toBe(false);
    expect(esCorreoReal("x@algo.invalid")).toBe(false);
    expect(esCorreoReal("no-es-un-correo")).toBe(false);
    expect(esCorreoReal(undefined)).toBe(false);
  });

  it("por defecto son las cuentas de administrador", async () => {
    env.alertasDestinatarios = [];
    try {
      const destinatarios = await destinatariosDelPersonal();
      expect(destinatarios).toContain(ADMIN_EMAIL);
      const { data } = await supabase.from("user").select("email").eq("role", "administrador");
      expect(destinatarios.sort()).toEqual([...new Set(data.map((u) => u.email.toLowerCase()))].sort());
    } finally {
      env.alertasDestinatarios = [ADMIN_EMAIL];
    }
  });

  it("ALERTAS_DESTINATARIOS manda sobre las cuentas, sin repetidos ni correos de prueba", async () => {
    const guardado = env.alertasDestinatarios;
    env.alertasDestinatarios = ["Jefe@MuniAte.gob.pe", "jefe@muniate.gob.pe", "falso@example.com"];
    try {
      expect(await destinatariosDelPersonal()).toEqual(["jefe@muniate.gob.pe"]);
    } finally {
      env.alertasDestinatarios = guardado;
    }
  });
});

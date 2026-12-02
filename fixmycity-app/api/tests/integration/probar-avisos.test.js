import { describe, expect, it } from "vitest";
import { env } from "../../src/config/env.js";
import { armarCorreosDePrueba, problemasDeConfiguracion } from "../../src/scripts/probar-avisos.js";

describe("script probar-avisos (correos de prueba)", () => {
  it("arma los tres avisos con datos de ejemplo y el prefijo [PRUEBA]", () => {
    const correos = armarCorreosDePrueba();
    expect(correos).toHaveLength(3);
    expect(correos.every((c) => c.asunto.startsWith("[PRUEBA] "))).toBe(true);
    expect(correos[0].asunto).toContain("Urgencia alta: Bache");
    expect(correos[1].asunto).toContain("vencidos");
    expect(correos[2].asunto).toContain("Resumen semanal");
    for (const c of correos) {
      expect(c.texto.length).toBeGreaterThan(40);
      expect(c.html).toContain("<");
    }
    // nunca usa datos reales de la base
    expect(correos[0].texto).toContain("ejemplo");
  });

  it("avisa qué falta para poder enviar", () => {
    const guardado = { brevo: env.brevoApiKey, host: env.smtpHost, from: env.emailFrom };
    try {
      env.brevoApiKey = undefined;
      env.smtpHost = undefined;
      env.emailFrom = "FixMyCity Ate <no-responder@fixmycity.local>";
      const problemas = problemasDeConfiguracion();
      expect(problemas).toHaveLength(2);
      expect(problemas.join(" ")).toMatch(/BREVO_API_KEY/);
      expect(problemas.join(" ")).toMatch(/EMAIL_FROM/);

      env.brevoApiKey = "xkeysib-prueba";
      env.emailFrom = "FixMyCity Ate <alertas@muniate.gob.pe>";
      expect(problemasDeConfiguracion()).toEqual([]);
    } finally {
      env.brevoApiKey = guardado.brevo;
      env.smtpHost = guardado.host;
      env.emailFrom = guardado.from;
    }
  });
});

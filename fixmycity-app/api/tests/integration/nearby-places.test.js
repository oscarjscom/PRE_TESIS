import { afterEach, describe, expect, it, vi } from "vitest";

// setup.js reemplaza lugaresCercanos() por una versión simulada; aquí se prueba el código real
// que convierte la respuesta de Overpass.
const { lugaresDesdeRespuesta, consultaOverpass, lugaresCercanos, RADIO_LUGARES_M } = await vi.importActual(
  "../../src/services/nearby-places.service.js",
);

const LAT = -12.0;
const LNG = -76.9;

describe("lugaresDesdeRespuesta (respuesta de OpenStreetMap)", () => {
  it("clasifica colegio, hospital, mercado y paradero, de más cerca a más lejos", () => {
    const elementos = [
      { type: "node", lat: LAT, lon: LNG + 0.0007, tags: { highway: "bus_stop", name: "Paradero Central" } },
      { type: "way", center: { lat: LAT + 0.0003, lon: LNG }, tags: { amenity: "school", name: "I.E. 123" } },
      { type: "node", lat: LAT - 0.0006, lon: LNG, tags: { amenity: "clinic", name: "Posta Médica" } },
      { type: "node", lat: LAT, lon: LNG - 0.0008, tags: { amenity: "marketplace" } },
    ];
    const lugares = lugaresDesdeRespuesta(LAT, LNG, elementos);

    expect(lugares.map((l) => l.tipo)).toEqual(["colegio", "hospital", "paradero", "mercado"]);
    expect(lugares[0]).toMatchObject({ nombre: "I.E. 123" });
    expect(lugares[0].distancia_m).toBeGreaterThan(20);
    expect(lugares[0].distancia_m).toBeLessThan(50);
    expect(lugares[3].nombre).toBeNull();
  });

  it("descarta lo que está fuera del radio, lo que no es sensible y lo que no trae coordenadas", () => {
    const elementos = [
      { type: "node", lat: LAT + 0.01, lon: LNG, tags: { amenity: "school", name: "Muy lejos" } },
      { type: "node", lat: LAT, lon: LNG, tags: { amenity: "bench" } },
      { type: "way", tags: { amenity: "school", name: "Sin coordenadas" } },
    ];
    expect(lugaresDesdeRespuesta(LAT, LNG, elementos)).toEqual([]);
  });

  it("no repite el mismo colegio y devuelve como máximo 5 lugares", () => {
    const colegio = { type: "node", lat: LAT + 0.0002, lon: LNG, tags: { amenity: "school", name: "I.E. 1" } };
    const muchos = Array.from({ length: 8 }, (_, i) => ({
      type: "node",
      lat: LAT,
      lon: LNG + 0.0001 * (i + 1),
      tags: { amenity: "hospital", name: `Clínica ${i}` },
    }));
    const lugares = lugaresDesdeRespuesta(LAT, LNG, [colegio, colegio, ...muchos]);
    expect(lugares.filter((l) => l.nombre === "I.E. 1")).toHaveLength(1);
    expect(lugares).toHaveLength(5);
  });

  it("sin elementos devuelve una lista vacía", () => {
    expect(lugaresDesdeRespuesta(LAT, LNG, undefined)).toEqual([]);
  });
});

describe("consultaOverpass", () => {
  it("busca alrededor del punto con el radio configurado", () => {
    const consulta = consultaOverpass(LAT, LNG);
    expect(consulta).toContain(`around:${RADIO_LUGARES_M},${LAT},${LNG}`);
    expect(consulta).toContain("school");
    expect(consulta).toContain("bus_stop");
  });
});

describe("lugaresCercanos con varios servidores (fetch simulado)", () => {
  const colegioCerca = { elements: [{ type: "node", lat: LAT + 0.0003, lon: LNG, tags: { amenity: "school", name: "I.E. 9" } }] };
  const respuesta = (datos, ok = true) => ({ ok, status: ok ? 200 : 502, json: async () => datos });

  afterEach(() => vi.unstubAllGlobals());

  it("usa el servidor que responde aunque el otro falle", async () => {
    const fetchSimulado = vi
      .fn()
      .mockRejectedValueOnce(new Error("saturado"))
      .mockResolvedValueOnce(respuesta(colegioCerca));
    vi.stubGlobal("fetch", fetchSimulado);

    const lugares = await lugaresCercanos(LAT, LNG);
    expect(lugares).toHaveLength(1);
    expect(lugares[0]).toMatchObject({ tipo: "colegio", nombre: "I.E. 9" });
    expect(fetchSimulado).toHaveBeenCalledTimes(2);
  });

  it("si todos fallan o responden error, devuelve una lista vacía sin lanzar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta({}, false)));
    expect(await lugaresCercanos(LAT, LNG)).toEqual([]);

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sin red")));
    expect(await lugaresCercanos(LAT, LNG)).toEqual([]);
  });

  it("sin coordenadas no llama a ningún servidor", async () => {
    const fetchSimulado = vi.fn();
    vi.stubGlobal("fetch", fetchSimulado);
    expect(await lugaresCercanos(undefined, undefined)).toEqual([]);
    expect(fetchSimulado).not.toHaveBeenCalled();
  });
});

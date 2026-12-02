import { env } from "../config/env.js";
import { distanciaMetros } from "../utils/geo.util.js";

// Lugares sensibles cerca del punto del reporte, desde OpenStreetMap (API Overpass, gratuita
// y sin llave). Si un bache está frente a un colegio o un hospital, sube la urgencia (ver
// ReportsService.create). Si el servicio no responde, el reporte se crea igual, sin lugares:
// igual que la geocodificación, nunca bloquea al vecino.
export const RADIO_LUGARES_M = 100;

const TIPO_POR_AMENITY = {
  school: "colegio",
  kindergarten: "colegio",
  college: "colegio",
  hospital: "hospital",
  clinic: "hospital",
  marketplace: "mercado",
};

function tipoDeElemento(tags = {}) {
  if (tags.amenity && TIPO_POR_AMENITY[tags.amenity]) return TIPO_POR_AMENITY[tags.amenity];
  if (tags.highway === "bus_stop" || tags.public_transport === "platform") return "paradero";
  return null;
}

export function consultaOverpass(lat, lng) {
  const alrededor = `(around:${RADIO_LUGARES_M},${lat},${lng})`;
  return `[out:json][timeout:4];(
nwr${alrededor}[amenity~"^(school|kindergarten|college|hospital|clinic|marketplace)$"];
node${alrededor}[highway=bus_stop];
);out center tags 40;`;
}

/** Convierte la respuesta de Overpass en [{ tipo, nombre, distancia_m }] ordenada de más cerca a más lejos. */
export function lugaresDesdeRespuesta(lat, lng, elementos = []) {
  const vistos = new Set();
  return elementos
    .map((el) => {
      const tipo = tipoDeElemento(el.tags);
      const latEl = el.lat ?? el.center?.lat;
      const lngEl = el.lon ?? el.center?.lon;
      if (!tipo || typeof latEl !== "number" || typeof lngEl !== "number") return null;
      return {
        tipo,
        nombre: el.tags?.name ?? null,
        distancia_m: Math.round(distanciaMetros(lat, lng, latEl, lngEl)),
      };
    })
    .filter((lugar) => lugar && lugar.distancia_m <= RADIO_LUGARES_M)
    .sort((a, b) => a.distancia_m - b.distancia_m)
    .filter((lugar) => {
      const clave = `${lugar.tipo}:${lugar.nombre ?? ""}`;
      if (lugar.nombre && vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    })
    .slice(0, 5);
}

async function consultarServidor(url, lat, lng) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": env.geocodingUserAgent,
    },
    body: `data=${encodeURIComponent(consultaOverpass(lat, lng))}`,
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`Overpass respondió ${response.status}`);
  const data = await response.json();
  return lugaresDesdeRespuesta(lat, lng, data.elements);
}

export async function lugaresCercanos(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number") return [];
  try {
    // Gana el primer servidor que responda bien; si todos fallan, se crea el reporte sin lugares.
    return await Promise.any(env.overpassUrls.map((url) => consultarServidor(url, lat, lng)));
  } catch {
    return [];
  }
}

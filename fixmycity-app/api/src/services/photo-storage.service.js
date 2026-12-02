import { randomUUID } from "node:crypto";
import { supabase } from "../config/supabase.js";
import { env } from "../config/env.js";

const TAMANO_MAXIMO_BYTES = 6 * 1024 * 1024; // 6MB: cubre lo que comprime el frontend (~100-400KB) con margen.
const DATA_URL = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/;

let bucketListo = false;

async function asegurarBucket() {
  if (bucketListo) return;
  const { data } = await supabase.storage.getBucket(env.supabaseStorageBucket);
  if (!data) {
    const { error } = await supabase.storage.createBucket(env.supabaseStorageBucket, {
      public: true,
      fileSizeLimit: TAMANO_MAXIMO_BYTES,
    });
    // Ignora "ya existe": dos requests concurrentes pueden intentar crearlo a la vez.
    if (error && !/already exists/i.test(error.message)) throw error;
  }
  bucketListo = true;
}

// Si photoUrl es un data URL base64, lo sube a Supabase Storage y devuelve la URL pública.
// Si no (ya es una URL http, o no vino foto), lo devuelve tal cual.
export async function subirFotoSiEsBase64(photoUrl) {
  if (!photoUrl) return photoUrl;
  const match = DATA_URL.exec(photoUrl);
  if (!match) return photoUrl;

  const [, mime, base64] = match;
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length > TAMANO_MAXIMO_BYTES) {
    const error = new Error("La foto es demasiado pesada (máx. 6MB).");
    error.status = 413;
    throw error;
  }

  await asegurarBucket();

  const extension = mime.split("/")[1] === "jpeg" ? "jpg" : mime.split("/")[1];
  const path = `${randomUUID()}.${extension}`;
  const { error: errorSubida } = await supabase.storage
    .from(env.supabaseStorageBucket)
    .upload(path, buffer, { contentType: mime, upsert: false });
  if (errorSubida) throw errorSubida;

  const { data } = supabase.storage.from(env.supabaseStorageBucket).getPublicUrl(path);
  return data.publicUrl;
}

// Borra del bucket la foto de un reporte que se elimina del todo. Solo si la URL es de nuestro bucket;
// si falla, no se interrumpe nada (la foto queda huérfana, pero el reporte ya se eliminó).
export async function eliminarFotoSiEsNuestra(photoUrl) {
  if (!photoUrl || typeof photoUrl !== "string") return false;
  const marca = `/object/public/${env.supabaseStorageBucket}/`;
  const indice = photoUrl.indexOf(marca);
  if (indice === -1) return false;
  const ruta = decodeURIComponent(photoUrl.slice(indice + marca.length).split("?")[0]);
  try {
    const { error } = await supabase.storage.from(env.supabaseStorageBucket).remove([ruta]);
    return !error;
  } catch {
    return false;
  }
}

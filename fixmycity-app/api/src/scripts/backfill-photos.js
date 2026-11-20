// Migra a Supabase Storage las fotos que quedaron guardadas como base64 en report.photo_url
// antes de este cambio (por ejemplo el reporte EXP-68428E, ver IDEAS-PENDIENTES.md).
// Correr una sola vez, con el .env apuntando al proyecto que se quiera limpiar:
//   node src/scripts/backfill-photos.js
import { supabase } from "../config/supabase.js";
import { subirFotoSiEsBase64 } from "../services/photo-storage.service.js";

async function main() {
  const { data: reportes, error } = await supabase
    .from("report")
    .select("id, folio, photo_url")
    .like("photo_url", "data:%");
  if (error) throw error;

  if (!reportes.length) {
    console.log("No hay fotos en base64 pendientes de migrar.");
    return;
  }

  console.log(`Migrando ${reportes.length} foto(s) a Supabase Storage...`);
  let bytesLiberados = 0;

  for (const reporte of reportes) {
    const pesoAnterior = Buffer.byteLength(reporte.photo_url, "utf8");
    const nuevaUrl = await subirFotoSiEsBase64(reporte.photo_url);
    const { error: errorUpdate } = await supabase
      .from("report")
      .update({ photo_url: nuevaUrl })
      .eq("id", reporte.id);
    if (errorUpdate) {
      console.error(`  ✗ ${reporte.folio ?? reporte.id}: ${errorUpdate.message}`);
      continue;
    }
    bytesLiberados += pesoAnterior - Buffer.byteLength(nuevaUrl, "utf8");
    console.log(`  ✓ ${reporte.folio ?? reporte.id} -> ${nuevaUrl}`);
  }

  console.log(`Listo. ~${(bytesLiberados / 1024 / 1024).toFixed(2)} MB liberados en la tabla report.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

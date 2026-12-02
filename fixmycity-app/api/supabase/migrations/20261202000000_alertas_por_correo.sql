-- Migración: avisos por correo al personal (resumen diario de vencidos y resumen semanal).
-- Guarda cuándo se mandó cada resumen por última vez, para no repetirlo aunque lleguen varias
-- peticiones a la vez (ver api/src/services/alerts.service.js).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

alter table settings
  add column if not exists ultimo_aviso_vencidos_at timestamptz,
  add column if not exists ultimo_resumen_semanal_at timestamptz;

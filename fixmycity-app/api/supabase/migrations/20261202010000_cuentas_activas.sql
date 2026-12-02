-- Migración: desactivar y reactivar cuentas (vecinos y personal).
-- Una cuenta desactivada no puede iniciar sesión, renovar su sesión ni usar su token actual; no se borra:
-- el administrador la puede reactivar (ver api/src/services/users.service.js).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

alter table "user"
  add column if not exists activo boolean not null default true,
  add column if not exists desactivado_at timestamptz,
  add column if not exists desactivado_by_id uuid references "user"(id);

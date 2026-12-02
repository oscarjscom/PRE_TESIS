-- Migración: derivación del reporte a otra entidad (IDEAS-PENDIENTES.md #1) y
-- lugares sensibles cercanos que suben la urgencia (IDEAS-PENDIENTES.md #2).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente (if not exists): si ya la ejecutaste, volver a correrla no cambia nada ni da error.

-- #1 Derivación. entidad_responsable es null hasta que el personal confirma la derivación.
-- nota_derivacion es solo para el panel (nunca se devuelve en rutas públicas).
alter table report
  add column if not exists entidad_responsable text
    check (entidad_responsable in ('municipalidad', 'sedapal', 'luz_del_sur')),
  add column if not exists derivado_at timestamptz,
  add column if not exists derivado_by_id uuid references "user"(id),
  add column if not exists nota_derivacion text;

-- #2 Lugares cercanos (OpenStreetMap), por ejemplo [{"tipo":"colegio","nombre":"I.E. 123","distancia_m":40}],
-- y si por eso se subió la urgencia un nivel.
alter table report
  add column if not exists lugares_cercanos jsonb not null default '[]',
  add column if not exists urgencia_subida boolean not null default false;

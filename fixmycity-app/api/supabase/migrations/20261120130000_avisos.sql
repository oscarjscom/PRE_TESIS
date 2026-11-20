-- Migración: avisos generales de FixMyCity (mantenimientos, novedades).
-- Ver web/components/avisos.ts (AVISOS_FIXMYCITY).

create table aviso (
  id uuid primary key default uuid_generate_v4(),
  tipo text not null check (tipo in ('mantenimiento', 'novedad', 'importante')),
  titulo text not null,
  mensaje text not null,
  created_at timestamptz not null default now()
);

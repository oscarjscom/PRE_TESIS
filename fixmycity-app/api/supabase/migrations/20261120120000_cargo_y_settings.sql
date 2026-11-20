-- Migración: cargo del personal municipal + ajustes del panel (ver IDEAS-PENDIENTES.md #7).

alter table "user" add column cargo text;

create table settings (
  id uuid primary key default uuid_generate_v4(),
  ai_classify boolean not null default true,
  ai_priority boolean not null default true,
  ai_entity boolean not null default true,
  ai_duplicates boolean not null default true,
  ai_threshold integer not null default 75 check (ai_threshold between 50 and 95),
  -- Objeto {categoria: dias}; jsonb en vez de una columna por categoría para no tener
  -- que migrar si se agrega una categoría nueva (ver web/lib/reports.ts ALL_CATEGORIES).
  deadlines jsonb not null default '{"Bache":15,"Vereda":12,"Escalón":10,"Alumbrado":7,"Basura":3,"Fuga de agua":2,"Otro":10}',
  duplicate_radius_m integer not null default 50 check (duplicate_radius_m between 10 and 500),
  alert_urgent boolean not null default true,
  alert_overdue boolean not null default true,
  alert_weekly boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Tabla singleton: siempre exactamente una fila.
insert into settings default values;

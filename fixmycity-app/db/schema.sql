-- FixMyCity — esquema completo de la base de datos (PostgreSQL / Supabase).
--
-- ARCHIVO GENERADO: es la suma, en orden, de api/supabase/migrations/*.sql. No se edita a mano:
-- para cambiar el esquema se agrega una migración nueva y se corre `npm run schema:generar` dentro de api/.
-- Para una base nueva basta pegar este archivo entero en el SQL Editor de Supabase. Para una base que ya
-- existe, pega solo las migraciones que le falten (todas las recientes son idempotentes).
--
-- Migraciones incluidas (9): 20261113000000_schema.sql, 20261120120000_cargo_y_settings.sql, 20261120130000_avisos.sql, 20261125000000_visto_at.sql, 20261125010000_visto_by_id.sql, 20261201000000_derivacion_y_lugares.sql, 20261201020000_clasificador_y_descarte.sql, 20261202000000_alertas_por_correo.sql, 20261202010000_cuentas_activas.sql

-- =====================================================================================
-- 20261113000000_schema.sql
-- =====================================================================================

-- FixMyCity — mismo esquema que fixmycity-app/db/schema.sql (fuente de verdad,
-- es el que se pega a mano en el SQL Editor del proyecto Supabase real/dev).
-- Esta copia es SOLO para el stack local de pruebas: `supabase start` la
-- aplica sola, y `supabase db reset` la vuelve a aplicar desde cero.
--
-- RLS va activado en todas las tablas, sin políticas: la API usa la
-- service_role key (ignora RLS). "user" es palabra reservada en Postgres,
-- por eso siempre va entre comillas.

create extension if not exists "uuid-ossp";

create table district (
  id uuid primary key default uuid_generate_v4(),
  name text not null
);
alter table district enable row level security;

create table zone (
  id uuid primary key default uuid_generate_v4(),
  district_id uuid not null references district(id),
  name text not null
);
alter table zone enable row level security;

create table "user" (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('usuario', 'administrador')),
  created_at timestamptz not null default now(),
  dni_hash text unique,
  identidad_verificada text not null default 'pendiente'
    check (identidad_verificada in ('pendiente', 'verificada', 'no_coincide')),
  nombre_reniec text,
  verificado_at timestamptz
);
alter table "user" enable row level security;

create table urgency_criterion (
  key text primary key,
  label text not null,
  hint text
);
alter table urgency_criterion enable row level security;

create table report (
  id uuid primary key default uuid_generate_v4(),
  folio text,
  category text not null,
  zone_id uuid not null references zone(id),
  address text not null,
  lat double precision,
  lng double precision,
  description text,
  photo_url text, -- URL pública en Supabase Storage (bucket report-photos), no base64
  status text not null default 'Recibido',
  ai_category text,
  ai_urgency text,
  current_urgency text,
  reasoning text,
  reporter_id uuid references "user"(id),
  created_at timestamptz not null default now(),
  distrito_detectado text,
  verificacion_ubicacion text not null default 'sin_verificar'
    check (verificacion_ubicacion in ('sin_gps', 'sin_verificar', 'dentro_jurisdiccion', 'fuera_jurisdiccion'))
);
alter table report enable row level security;

create table report_criterion (
  report_id uuid references report(id),
  criterion_key text references urgency_criterion(key),
  primary key (report_id, criterion_key)
);
alter table report_criterion enable row level security;

create table status_event (
  id uuid primary key default uuid_generate_v4(),
  report_id uuid not null references report(id),
  performed_by_id uuid references "user"(id),
  status text not null,
  date timestamptz not null default now(),
  note text
);
alter table status_event enable row level security;

create table classification_correction (
  id uuid primary key default uuid_generate_v4(),
  report_id uuid not null references report(id),
  corrected_by_id uuid references "user"(id),
  category text,
  urgency text,
  note text,
  date timestamptz not null default now()
);
alter table classification_correction enable row level security;

create table refresh_token (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references "user"(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
alter table refresh_token enable row level security;

create table password_reset_token (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references "user"(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table password_reset_token enable row level security;

-- =====================================================================================
-- 20261120120000_cargo_y_settings.sql
-- =====================================================================================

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

-- =====================================================================================
-- 20261120130000_avisos.sql
-- =====================================================================================

-- Migración: avisos generales de FixMyCity (mantenimientos, novedades).
-- Ver web/components/avisos.ts (AVISOS_FIXMYCITY).

create table aviso (
  id uuid primary key default uuid_generate_v4(),
  tipo text not null check (tipo in ('mantenimiento', 'novedad', 'importante')),
  titulo text not null,
  mensaje text not null,
  created_at timestamptz not null default now()
);

-- =====================================================================================
-- 20261125000000_visto_at.sql
-- =====================================================================================

-- Migración: aviso "La municipalidad vio tu reporte" (IDEAS-PENDIENTES.md).
-- Ver web/components/avisos.ts (TIPOS_AVISO_REPORTE.visto).

alter table report add column visto_at timestamptz;

-- =====================================================================================
-- 20261125010000_visto_by_id.sql
-- =====================================================================================

-- Migración: Nivel 2 del aviso "visto" — quién del personal lo vio (IDEAS-PENDIENTES.md).

alter table report add column visto_by_id uuid references "user"(id);

-- =====================================================================================
-- 20261201000000_derivacion_y_lugares.sql
-- =====================================================================================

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

-- =====================================================================================
-- 20261201020000_clasificador_y_descarte.sql
-- =====================================================================================

-- Migración: clasificador en el servidor (criterios de urgencia guardados) y descarte de reportes
-- (separar o eliminar un reporte mal hecho o fuera del distrito).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

-- 1) Los cuatro criterios de urgencia. report_criterion(criterion_key) los referencia y la tabla estaba vacía.
insert into urgency_criterion (key, label, hint) values
  ('riesgo', 'Riesgo para las personas', 'Puede causar accidentes, caídas o inseguridad.'),
  ('sensible', 'Cerca de un lugar sensible', 'Colegio, hospital, mercado o paradero mencionado.'),
  ('via', 'Tipo de vía', 'Avenida o vía principal con tránsito alto.'),
  ('magnitud', 'Magnitud del daño', 'Daño grande, profundo o que afecta toda la cuadra.')
on conflict (key) do nothing;

-- 2) Descarte. Un reporte descartado deja de verse en las listas, el mapa, los duplicados y los vencidos,
--    pero no se pierde: el personal puede verlo, restaurarlo o eliminarlo del todo. Solo lo siguen viendo
--    quien lo reportó (con el motivo) y el personal. nota_descarte es solo para el personal.
alter table report
  add column if not exists descartado_at timestamptz,
  add column if not exists descartado_by_id uuid references "user"(id),
  add column if not exists motivo_descarte text
    check (motivo_descarte in ('fuera_de_distrito', 'invalido', 'duplicado', 'prueba', 'otro')),
  add column if not exists nota_descarte text;

-- =====================================================================================
-- 20261202000000_alertas_por_correo.sql
-- =====================================================================================

-- Migración: avisos por correo al personal (resumen diario de vencidos y resumen semanal).
-- Guarda cuándo se mandó cada resumen por última vez, para no repetirlo aunque lleguen varias
-- peticiones a la vez (ver api/src/services/alerts.service.js).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

alter table settings
  add column if not exists ultimo_aviso_vencidos_at timestamptz,
  add column if not exists ultimo_resumen_semanal_at timestamptz;

-- =====================================================================================
-- 20261202010000_cuentas_activas.sql
-- =====================================================================================

-- Migración: desactivar y reactivar cuentas (vecinos y personal).
-- Una cuenta desactivada no puede iniciar sesión, renovar su sesión ni usar su token actual; no se borra:
-- el administrador la puede reactivar (ver api/src/services/users.service.js).
-- Hay que ejecutarla en el SQL Editor de Supabase ANTES de desplegar la API que la usa.
-- Es idempotente: si ya la ejecutaste, volver a correrla no cambia nada ni da error.

alter table "user"
  add column if not exists activo boolean not null default true,
  add column if not exists desactivado_at timestamptz,
  add column if not exists desactivado_by_id uuid references "user"(id);

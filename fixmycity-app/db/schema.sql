-- FixMyCity — esquema de referencia (documentación, no se ejecuta localmente).
-- Con Supabase SÍ se usa: pegar en el SQL Editor del proyecto Supabase,
-- o versionarlo como migración con `supabase migration new` + `supabase db push`.
--
-- RLS (Row Level Security) va activado en todas las tablas, sin políticas:
-- la API usa la service_role key (ignora RLS), y así nadie puede leer/escribir
-- estas tablas con la clave anon/publishable si algún día se expone en el frontend.
-- Nota: "user" es palabra reservada en Postgres, por eso siempre va entre comillas.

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
  created_at timestamptz not null default now()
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
  created_at timestamptz not null default now()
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

-- Migración: verificación de identidad (RENIEC) y filtro de distrito por GPS.
-- Pegar en el SQL Editor de Supabase (proyecto ya existente) o versionar con
-- `supabase migration new verificacion_identidad_y_distrito`.
--
-- El DNI nunca se guarda en texto plano: solo su hash (ver api/src/utils/hash.util.js).
-- El distrito del reporte se calcula por geocodificación inversa del lat/lng,
-- no por el domicilio del usuario (ver api/src/services/geocoding.service.js).

alter table "user"
  add column dni_hash text unique,
  add column identidad_verificada text not null default 'pendiente'
    check (identidad_verificada in ('pendiente', 'verificada', 'no_coincide')),
  add column nombre_reniec text,
  add column verificado_at timestamptz;

alter table report
  add column distrito_detectado text,
  add column verificacion_ubicacion text not null default 'sin_verificar'
    check (verificacion_ubicacion in ('sin_gps', 'sin_verificar', 'dentro_jurisdiccion', 'fuera_jurisdiccion'));

-- Migración: refresh tokens (sesiones de más de 7 días sin re-login) y
-- recuperación de contraseña por correo. Pegar en el SQL Editor de Supabase
-- o versionar con `supabase migration new sesiones_y_recuperacion`.
--
-- Ninguno de los dos tokens se guarda en texto plano: solo su hash sha256
-- (ver api/src/utils/token.util.js), igual que ya se hace con el DNI.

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

-- Migración: cargo del personal municipal + ajustes del panel (IDEAS-PENDIENTES.md #7).
-- Pegar en el SQL Editor de Supabase o versionar con
-- `supabase migration new cargo_y_settings`.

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

-- Migración: avisos generales de FixMyCity (mantenimientos, novedades).
-- Ver web/components/avisos.ts (AVISOS_FIXMYCITY).

create table aviso (
  id uuid primary key default uuid_generate_v4(),
  tipo text not null check (tipo in ('mantenimiento', 'novedad', 'importante')),
  titulo text not null,
  mensaje text not null,
  created_at timestamptz not null default now()
);

-- Migración: aviso "La municipalidad vio tu reporte" (IDEAS-PENDIENTES.md).
-- Ver web/components/avisos.ts (TIPOS_AVISO_REPORTE.visto).

alter table report add column visto_at timestamptz;

-- Migración: Nivel 2 del aviso "visto" — quién del personal lo vio (IDEAS-PENDIENTES.md).

alter table report add column visto_by_id uuid references "user"(id);

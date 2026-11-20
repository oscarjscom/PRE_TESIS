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

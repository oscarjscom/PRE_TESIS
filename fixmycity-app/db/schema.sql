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
  photo_url text,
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

# FixMyCity App

Sistema real (no maqueta) de FixMyCity. La carpeta `fixmycity-peru/` (hermana de esta) es la maqueta/prototipo hecha en Figma/Lovable y **no se modifica** — queda solo como referencia de diseño.

## Estructura

```
fixmycity-app/
├── web/    Frontend — Next.js
├── api/    Backend — Node + Express, arquitectura en capas (Router → Controller → Service → Model) + JWT
└── db/     Referencia: diagrama ER y esquema SQL. No se ejecuta localmente — se usa en Supabase (SQL Editor o CLI).
```

## Backend (`api/`)

Patrón: **MVC + Service Layer** (Router → Controller → Service → Model).

- `src/routes/` — define endpoints, delega al controller.
- `src/controllers/` — recibe request/response, valida entrada, llama al service.
- `src/services/` — lógica de negocio (no sabe de HTTP).
- `src/models/` — acceso a datos (consultas a Supabase).
- `src/middlewares/` — `auth.middleware.js` (verifica JWT y rol), `error.middleware.js`.

Correr localmente:
```sh
cd api
cp .env.example .env   # completar con las credenciales reales de Supabase y un JWT_SECRET propio
npm install
npm run dev
```

Probar rutas/JWT:
```sh
bash tests/test-auth.sh
```
o abrir `tests/requests.http` con la extensión REST Client de VS Code.

## Frontend (`web/`)

Next.js (App Router). Páginas iniciales: `/`, `/login`, `/ciudadano` (role=usuario), `/municipalidad` (role=administrador) — todavía sin conectar a la API.

```sh
cd web
cp .env.example .env
npm install
npm run dev
```

## Docker

```sh
docker compose up --build
```
Levanta `api` (puerto 4000) y `web` (puerto 3000) juntos.

## Base de datos

Supabase (Postgres). El esquema real se crea en el proyecto Supabase (SQL Editor o `supabase db push`), usando `db/schema.sql` como fuente. La API se conecta con `@supabase/supabase-js` usando `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.

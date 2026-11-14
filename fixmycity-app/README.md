# FixMyCity App

Sistema real (no maqueta) de FixMyCity. La carpeta `fixmycity-peru/` (hermana de esta) es la maqueta/prototipo hecha en Figma/Lovable y **no se modifica** — queda solo como referencia visual de diseño, no tiene relación de código con lo de aquí.

Este documento está pensado para que cualquiera del equipo (especialmente quien trabaje el frontend) entienda el sistema completo sin tener que preguntar: qué hay, cómo correrlo, qué devuelve cada endpoint, y qué credenciales necesita.

## 1. Arquitectura general

```
Next.js (web)  --HTTP-->  Express API (api)  --service_role-->  Supabase (Postgres)
   puerto 3000                puerto 4000
```

- El **frontend nunca habla directo con Supabase**. Todo pasa por la API.
- La API usa la `service_role` key de Supabase, que ignora Row Level Security — por eso el frontend jamás debe tener esa clave.
- Autenticación propia (no Supabase Auth): login con email/password, la API devuelve un JWT firmado con nuestro propio `JWT_SECRET`.

## 2. Estructura de carpetas

```
fixmycity-app/
├── web/                        Frontend — Next.js (App Router)
│   ├── app/
│   │   ├── page.tsx             /
│   │   ├── login/page.tsx       /login
│   │   ├── ciudadano/page.tsx   /ciudadano (protegida, role=usuario)
│   │   └── municipalidad/page.tsx /municipalidad (protegida, role=administrador)
│   ├── .env.example
│   └── Dockerfile
│
├── api/                        Backend — Node + Express
│   ├── src/
│   │   ├── routes/              define endpoints, delega al controller
│   │   ├── controllers/         recibe request/response, valida entrada, llama al service
│   │   ├── services/            lógica de negocio (no sabe de HTTP)
│   │   ├── models/               acceso a datos (consultas a Supabase)
│   │   ├── middlewares/          auth.middleware.js (JWT + rol), error.middleware.js
│   │   ├── config/               env.js, supabase.js, cors.js
│   │   └── app.js / server.js
│   ├── tests/
│   │   ├── bruno/                colección de Bruno (abrir con la app, o `npx @usebruno/cli run`)
│   │   └── VERIFICACION.md       guía paso a paso: URL → qué debe salir
│   ├── .env.example
│   └── Dockerfile
│
├── db/                          Solo referencia/documentación — no se ejecuta localmente
│   ├── schema.sql                CREATE TABLE + RLS, fuente real para pegar en Supabase SQL Editor
│   └── er-diagram.html           diagrama entidad-relación (abrir en cualquier navegador)
│
├── docker-compose.yml
└── .gitignore                    ignora node_modules/, .env, .next/, dist/
```

## 3. Variables de entorno — quién necesita qué

Los `.env` **nunca se suben a git** (ya están en `.gitignore`). Cada persona crea el suyo localmente a partir del `.env.example`.

### `web/.env` (frontend)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```
Eso es todo. **No necesita ninguna credencial de Supabase** — el frontend solo le habla a la API.

### `api/.env` (backend)
```
PORT=4000
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
JWT_SECRET=<cadena random larga>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```
Esto solo lo necesita quien corra la API localmente. Si el compañero de frontend solo va a trabajar en `web/`, no le hace falta nada de esto — puede apuntar `NEXT_PUBLIC_API_URL` a una API que ya esté corriendo (la tuya, en tu máquina o desplegada).

Si sí quiere correr la API también en su máquina: se le pasan los mismos valores por un canal privado (WhatsApp, Discord, etc.) — **nunca por git ni en ningún archivo versionado**. `SUPABASE_URL` y el reference ID no son secretos (se ven en la URL del dashboard), pero `SUPABASE_SERVICE_ROLE_KEY` sí es secreto total: da acceso completo a la base de datos sin restricciones.

## 4. Cómo correr todo

```sh
# Backend
cd api
cp .env.example .env   # completar como se explicó arriba
npm install
npm run dev             # nodemon, recarga automática — http://localhost:4000

# Frontend (en otra terminal)
cd web
cp .env.example .env
npm install
npm run dev             # http://localhost:3000
```

O con Docker (levanta ambos juntos):
```sh
docker compose up --build
```

## 5. Modelo de datos

Ver [`db/er-diagram.html`](db/er-diagram.html) (ábrelo en el navegador) y [`db/schema.sql`](db/schema.sql) (fuente real de las tablas). Resumen de entidades: `user` (role: `usuario` | `administrador`), `district`, `zone`, `report`, `urgency_criterion`, `report_criterion`, `status_event`, `classification_correction`.

## 6. Documentación completa de la API

Base URL local: `http://localhost:4000`

### Autenticación

#### `POST /api/auth/register`
Crea una cuenta de vecino. Siempre con `role: "usuario"`: esta ruta es pública (cualquiera la llama sin iniciar sesión), así que el backend ignora cualquier `role` que venga en el body y nunca deja crear una cuenta `administrador` por acá — si lo hiciera, cualquiera con la URL de la API podría auto-otorgarse acceso municipal. Para crear una cuenta `administrador`, hay que cambiarle el `role` a mano en la tabla `user` desde el SQL Editor de Supabase.

Body:
```json
{
  "name": "Rony Quintana",
  "phone": "+51999999999",
  "email": "rony@example.com",
  "password": "clave123"
}
```

Respuesta `201 Created`:
```json
{
  "id": "uuid",
  "name": "Rony Quintana",
  "phone": "+51999999999",
  "email": "rony@example.com",
  "role": "usuario",
  "created_at": "2026-10-21T..."
}
```
`password_hash` **nunca** aparece en la respuesta.

Errores: `400` — `{"message":"El correo ya está registrado"}`.

#### `POST /api/auth/login`
Body:
```json
{ "email": "rony@example.com", "password": "clave123" }
```
Respuesta `200 OK`:
```json
{
  "token": "eyJhbGciOi...",
  "refreshToken": "9f2c...64 caracteres hex",
  "user": { "id": "uuid", "name": "...", "email": "...", "role": "usuario", "..." }
}
```
Errores: `400` — `{"message":"Credenciales inválidas"}`.

El `token` es un JWT con payload `{ sub: <id del usuario>, role: <role> }`, firmado con `JWT_SECRET`, expira según `JWT_EXPIRES_IN` (7 días por defecto). Para rutas protegidas, mandarlo como header:
```
Authorization: Bearer <token>
```

#### `POST /api/auth/refresh`
Renueva la sesión sin pedir la contraseña. Body: `{ "refreshToken": "..." }`. Respuesta `200 OK`: igual que el login (`token`, `refreshToken` nuevo, `user`). El refresh token es de **un solo uso** (rotación): el que se mandó queda revocado y hay que guardar el nuevo. Dura `REFRESH_TOKEN_EXPIRES_IN_DAYS` (30 por defecto). Errores: `400` si falta, es inválido, venció o ya se usó.

#### `POST /api/auth/logout`
Body: `{ "refreshToken": "..." }`. Revoca ese refresh token. Siempre `204`.

#### `POST /api/auth/forgot-password`
Body: `{ "email": "..." }`. Manda por correo un enlace `FRONTEND_URL/restablecer-contrasena?token=...` (vence en `RESET_TOKEN_EXPIRES_IN_MINUTES`, 60 por defecto). El envío usa la API de Brevo por HTTPS si hay `BREVO_API_KEY` (recomendado: los hostings suelen bloquear SMTP); si no, SMTP (`SMTP_*`). `EMAIL_FROM` debe ser un remitente verificado en Brevo. Responde **siempre** `200` con el mismo mensaje exista o no el correo, para no revelar qué cuentas existen. Límite: 5 pedidos por IP cada 15 min.

#### `POST /api/auth/reset-password`
Body: `{ "token": "el del enlace", "password": "nueva, mínimo 8" }`. El enlace es de un solo uso. Al cambiar la clave se revocan todos los refresh tokens de la cuenta (cierra sesiones en otros dispositivos). Errores: `400` token inválido/vencido/usado o contraseña corta.

### Reportes

#### `GET /api/reports`
Pública, sin token. Respuesta `200 OK`: array de reportes (`[]` si no hay ninguno).

#### `GET /api/reports/:id`
Pública, sin token. Respuesta `200 OK`: el reporte. `404` si no existe: `{"message":"Reporte no encontrado"}`.

#### `POST /api/reports`
**Requiere token de un usuario con `role: "usuario"`.**

Body:
```json
{
  "category": "Bache",
  "zone_id": "uuid-de-una-zona-existente",
  "address": "Av. Independencia 1250",
  "description": "Bache profundo en el carril derecho",
  "lat": -12.0284,
  "lng": -76.9184,
  "photo_url": "https://..."
}
```
- `category`, `zone_id`, `address` son obligatorios (restricción de la tabla en Postgres).
- `reporter_id` se asigna automáticamente desde el token — no se manda en el body.

Respuesta `201 Created`: el reporte creado completo.

Errores:
- `401` sin token o token inválido.
- `403` si el token es de un `administrador` (esta ruta es solo para `usuario`).
- `400` si falta `zone_id`/`category`/`address`, o si `zone_id` no existe en la tabla `zone`.

#### `PATCH /api/reports/:id/status`
**Requiere token de un usuario con `role: "administrador"`.**

Body:
```json
{ "status": "En proceso" }
```
Valores válidos de `status`: `"Recibido"`, `"En proceso"`, `"Resuelto"`, `"Vencido"`.

Respuesta `200 OK`: el reporte con el estado actualizado.

Errores: `401` / `403` (igual que arriba, pero exige `administrador`).

### Zonas

#### `GET /api/zones`
Pública, sin token. Respuesta `200 OK`: array de zonas, cada una con el `district_id`/`district_name` al que pertenece.
```json
[
  { "id": "uuid", "name": "Ate Centro", "district_id": "uuid", "district_name": "Ate" }
]
```
El `id` de cada zona es el `zone_id` que exige `POST /api/reports`.

### Salud

#### `GET /health`
Sin auth. Respuesta `200 OK`: `{"status":"ok"}`. Útil para comprobar que el servidor está arriba.

## 7. Roles y permisos — resumen

| Ruta | Quién puede |
|---|---|
| `GET /api/reports`, `GET /api/reports/:id` | Cualquiera (pública) |
| `POST /api/reports` | Solo `role: usuario` |
| `PATCH /api/reports/:id/status` | Solo `role: administrador` |
| `GET /api/zones` | Cualquiera (pública) |
| `POST /api/auth/register`, `login`, `refresh`, `logout`, `forgot-password`, `reset-password` | Cualquiera (pública) |

## 8. Cómo probar

- **Bruno**: abrir `api/tests/bruno/` con la app de Bruno (File → Open Collection), elegir el entorno `Local`, correr las requests en orden (Register → Login → el resto, porque Login guarda el token para las siguientes).
- **Por consola**: `npx @usebruno/cli run` dentro de `api/tests/bruno/`.
- **Guía manual paso a paso**: [`api/tests/VERIFICACION.md`](api/tests/VERIFICACION.md) — cada paso dice la URL, el body, y exactamente qué debe salir.

## 9. Lo que falta (para que el frontend sepa qué esperar)

- No hay endpoints para: clasificación automática por IA, cola de prioridad, analíticas, corrección de clasificación, historial de estados (`status_event`) expuesto por API. Existen en el modelo de datos (`db/schema.sql`) pero no en rutas/controladores todavía — hay que agregarlos según se necesiten.
- No hay subida de archivos (fotos) a un bucket de Supabase Storage — la foto se manda como string base64 en `photo_url` (ya se envía a la API; antes se perdía en silencio al crear el reporte en modo conectado, ver `web/lib/reports-store.tsx`). Funciona, pero queda guardada como texto crudo en la tabla `report`, no ideal para producción.

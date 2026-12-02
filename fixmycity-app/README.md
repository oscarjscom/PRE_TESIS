# FixMyCity App

Sistema real (no maqueta) de FixMyCity. La carpeta `fixmycity-peru/` (hermana de esta) es la maqueta/prototipo hecha en Figma/Lovable y **no se modifica** — queda solo como referencia visual de diseño, no tiene relación de código con lo de aquí.

Este documento está pensado para que cualquiera del equipo (especialmente quien trabaje el frontend) entienda el sistema completo sin tener que preguntar: qué hay, cómo correrlo, qué devuelve cada endpoint, y qué credenciales necesita.

## 1. Arquitectura general

```
Next.js (web)  --HTTP + JWT-->  Express API (api)  --service_role-->  Supabase (Postgres + Storage)
 Vercel · PWA                    Vercel (funciones)                          │
                                       │                                      └─ fotos de los reportes (bucket público report-photos)
                                       ├─ Decolecta (RENIEC): verifica el DNI
                                       ├─ OpenStreetMap: Nominatim (distrito por GPS) y Overpass (lugares cercanos)
                                       └─ Brevo: correos (recuperar contraseña y avisos al personal)
```

- Estilo: **cliente-servidor en 3 capas** (Next.js, API REST en Express y Supabase/PostgreSQL). El **frontend nunca habla directo con Supabase**: todo pasa por la API.
- La API usa la `service_role` key de Supabase, que ignora Row Level Security (RLS está activo en todas las tablas, sin políticas) — por eso el frontend jamás debe tener esa clave.
- Autenticación propia (no Supabase Auth): login con email/password, la API devuelve un JWT firmado con nuestro propio `JWT_SECRET` y un refresh token que se rota en cada uso.
- La API es **sin estado** (corre como funciones de Vercel, sin proceso permanente ni tareas programadas): por eso los avisos por correo y el "Vencido" automático se revisan al leer los reportes (ver sección 11).
- Servicios externos (todos **opcionales o degradables**: si fallan, el reporte se crea igual): RENIEC (el DNI queda "pendiente"), Nominatim y Overpass (el reporte queda "sin verificar" y sin lugares cercanos) y Brevo (no sale el correo, solo queda un aviso en el log).
- Patrones: API en capas (rutas → controladores → servicios → modelos), middlewares encadenados (JWT y rol, límites de uso, errores) y, en el front, Context/Provider con hooks propios. El mapa de lo que ocurre en cada petición está en la **sección 11**.

## 2. Estructura de carpetas

```
PRE_TESIS/
├── .github/workflows/          ci.yml (pruebas de la API y compilación de la web en cada push) y keepalive.yml (mantiene activo Supabase)
├── PROYECTO.md · README.md     plan del curso y portada del repositorio
└── fixmycity-app/
    ├── web/                    Frontend — Next.js (App Router), PWA
    │   ├── app/                páginas: /, /login, /ciudadano, /mis-reportes, /mapa, /notificaciones, /perfil, /reporte/[id],
    │   │                       /movil/* (copia para la app instalada), y el panel municipal: /municipalidad, /mapa-municipal,
    │   │                       /cola-prioridad, /analiticas, /avisos-vecinos, /configuracion
    │   ├── components/         vistas (views/), panel del expediente, avisos, mapas…
    │   ├── lib/                api.ts (llamadas a la API), auth.tsx, reports-store.tsx
    │   └── Dockerfile
    │
    ├── api/                    Backend — Node + Express
    │   ├── src/
    │   │   ├── routes/         define endpoints (auth, reports, users, settings, avisos, zones) y delega al controller
    │   │   ├── controllers/    recibe request/response, valida la entrada, llama al service
    │   │   ├── services/       lógica de negocio (no sabe de HTTP): reports, classifier, overdue, alerts, nearby-places,
    │   │   │                   vision, duplicates, auth, users, settings, avisos, email, reniec, geocoding, photo-storage
    │   │   ├── models/         acceso a datos (consultas a Supabase)
    │   │   ├── middlewares/    auth (JWT + rol + cuenta activa), rate-limit, error
    │   │   ├── config/         env.js, supabase.js, cors.js
    │   │   ├── scripts/        backfill-photos, probar-avisos, generar-schema
    │   │   └── app.js / server.js
    │   ├── supabase/
    │   │   └── migrations/     el esquema de la base, una migración por cambio (la fuente de verdad)
    │   ├── tests/
    │   │   ├── integration/    pruebas automáticas (Vitest + Supertest) — `npm test`
    │   │   ├── bruno/          colección de Bruno para probar a mano
    │   │   └── VERIFICACION.md guía paso a paso: URL → qué debe salir
    │   └── Dockerfile
    │
    ├── db/
    │   ├── schema.sql          GENERADO: todas las migraciones juntas (`npm run schema:generar` dentro de api/)
    │   └── er-diagram.html     diagrama entidad-relación de las 12 tablas (abrir en el navegador)
    │
    ├── docs/                   recorrido animado de la app
    ├── README.md               este archivo
    ├── PARA-OSCAR.md           lo que se añadió al backend y lo que toca conectar en el front
    ├── VERCEL-VARIABLES.md     qué variables poner en Vercel y cómo comprobarlas
    ├── IDEAS-PENDIENTES.md     ideas, decisiones y su estado
    ├── OPCIONES-IA.md          opciones para decidir el uso de la IA
    └── docker-compose.yml
```

## 3. Variables de entorno — quién necesita qué

Los `.env` **nunca se suben a git** (ya están en `.gitignore`). Cada persona crea el suyo localmente a partir del `.env.example`.

### `web/.env` (frontend)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```
Eso es todo. **No necesita ninguna credencial de Supabase** — el frontend solo le habla a la API.

### `api/.env` (backend)
Copia `api/.env.example` a `api/.env` y completa **cada** variable. Sin las marcadas como obligatorias la API no arranca o la función correspondiente falla.

```
# Obligatorias
PORT=4000
SUPABASE_URL=https://<tu-proyecto>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
SUPABASE_STORAGE_BUCKET=report-photos        # opcional, ya tiene este default
JWT_SECRET=<cadena random larga>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
REFRESH_TOKEN_EXPIRES_IN_DAYS=30
TRUST_PROXY=1                                 # 1 detrás de Vercel (cada cliente cuenta aparte en los límites); 0 si la API está expuesta sin proxy

# Verificación de DNI (RENIEC vía Decolecta) y filtro de distrito
DECOLECTA_API_KEY=<token de decolecta.com>   # sin esto el DNI queda "pendiente" (modo degradado)
DNI_HASH_SALT=<cadena random>
DISTRITO_OBJETIVO=Ate
GEOCODING_USER_AGENT=FixMyCity-PreTesis/1.0 (tu-correo@ejemplo.com)
OVERPASS_URL=                                 # opcional: servidores de lugares cercanos (OpenStreetMap), separados por coma
ALERTAS_DESTINATARIOS=                        # opcional: correos del personal para los avisos (si está vacío, las cuentas de administrador)
VISION_HABILITADA=                            # opcional: true enciende el análisis de la foto con IA (ver 'Análisis de la foto')

# Recuperación de contraseña (correo)
RESET_TOKEN_EXPIRES_IN_MINUTES=60
FRONTEND_URL=http://localhost:3000            # a dónde apunta el enlace del correo
EMAIL_FROM=FixMyCity Ate <tu-correo-verificado@ejemplo.com>
BREVO_API_KEY=xkeysib-...                     # recomendado (ver abajo)
SMTP_HOST=smtp.gmail.com                      # alternativa si BREVO_API_KEY está vacío
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

#### Correo de recuperación de contraseña: cómo configurarlo (Brevo)
El enlace de "¿Olvidaste tu contraseña?" se manda con la API de Brevo por HTTPS. Se usa HTTPS porque muchas redes y hostings bloquean SMTP (puertos 587/465).

1. Crea una cuenta gratis en [brevo.com](https://www.brevo.com) (300 correos al día).
2. **Senders, domains & dedicated IPs → Senders**: agrega tu correo y confírmalo con el mensaje que te llega. Ese mismo correo va en `EMAIL_FROM` (si no coincide, Brevo no entrega).
3. **SMTP & API → API Keys**: genera una clave **con permiso de escritura en "Emails transaccionales"** (una clave solo de lectura da `403`). Pégala en `BREVO_API_KEY`.
4. **Security → Authorized IPs**: déjalo **desactivado**. Si está activo, Brevo responde `401 unrecognised IP address` cada vez que cambias de red.

Si no configuras Brevo, el resto de la app funciona igual: solo falla el correo, y la API responde `200` de todos modos (por diseño, para no revelar qué correos existen). El error aparece únicamente en los logs de la API (`No se pudo enviar el correo de recuperación`). Alternativa local con Gmail: deja `BREVO_API_KEY` vacío y usa `SMTP_*` con una contraseña de aplicación de 16 letras (`myaccount.google.com/apppasswords`, requiere verificación en dos pasos).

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

### Después de traer cambios nuevos (`git pull`)
Lista de verificación cuando alguien agregó tablas o variables:

1. **SQL en tu Supabase.** La fuente de verdad del esquema son las **migraciones** de `api/supabase/migrations/` (el stack local de pruebas las aplica solo). Para una base que ya existe, pega en el **SQL Editor** solo las que falten, **en orden**; todas las posteriores al esquema inicial son idempotentes (`if not exists`), así que repetirlas no da error. Para una base nueva basta pegar `db/schema.sql`, que es la suma de todas.

   | Migración | Qué agrega | Sin ella |
   |---|---|---|
   | `20261113000000_schema.sql` | Esquema inicial: usuarios, zonas, reportes, historial, correcciones, refresh tokens y recuperación de contraseña | La API no funciona |
   | `20261120120000_cargo_y_settings.sql` | `user.cargo` y la tabla `settings` (Configuración del panel) | Configuración y cargo fallan |
   | `20261120130000_avisos.sql` | Tabla `aviso` (avisos de FixMyCity) | Los avisos fallan |
   | `20261125000000_visto_at.sql`, `20261125010000_visto_by_id.sql` | Quién del personal vio el reporte y cuándo | El aviso "La municipalidad vio tu reporte" falla |
   | `20261201000000_derivacion_y_lugares.sql` | Derivación a entidad, lugares cercanos y urgencia subida | La derivación falla; los reportes se crean igual |
   | `20261201020000_clasificador_y_descarte.sql` | Los 4 criterios de urgencia y las columnas de descarte | El descarte falla; los criterios no se guardan |
   | `20261202000000_alertas_por_correo.sql` | `settings.ultimo_aviso_vencidos_at` y `ultimo_resumen_semanal_at` | No se envían los resúmenes por correo (queda un aviso en el log) |
   | `20261202010000_cuentas_activas.sql` | `user.activo`, `desactivado_at` y `desactivado_by_id` | Todas las cuentas cuentan como activas; desactivar falla |

   Estado en la base de producción (comprobado el 2-dic-2026): **las 9 están aplicadas**. Para saber si una columna existe sin abrir el panel de Supabase, una lectura de `GET /api/reports` muestra las columnas de `report`.
   Cuando agregues una migración nueva, corre `npm run schema:generar` dentro de `api/` para actualizar `db/schema.sql`; una prueba (`schema.test.js`) y el CI fallan si se te olvida.
2. **Variables nuevas** en `api/.env`: compara con `api/.env.example` y agrega las que falten (`REFRESH_TOKEN_EXPIRES_IN_DAYS`, `FRONTEND_URL`, `EMAIL_FROM`, `BREVO_API_KEY`, etc.).
3. **Dependencias:** `npm install` en `api/` y en `web/` (la API ahora usa `nodemailer`).
4. **Si usas Docker**, reconstruye: `docker compose up -d --build`. Si solo cambias el `.env`, basta `docker compose up -d --force-recreate api`.
5. **`web/.env` ya no lleva `NEXT_PUBLIC_ZONAS`:** las zonas salen de `GET /api/zones`. Puedes borrar esa línea.

## 5. Modelo de datos

Ver [`db/er-diagram.html`](db/er-diagram.html) (ábrelo en el navegador) y [`db/schema.sql`](db/schema.sql) (todas las migraciones juntas). Son **12 tablas**:

| Tabla | Para qué sirve |
|---|---|
| `user` | Cuentas (`role`: `usuario` o `administrador`), DNI solo como hash, `identidad_verificada`, `cargo`, `activo` |
| `district`, `zone` | Distrito (Ate) y sus 5 zonas |
| `report` | El reporte: categoría, urgencia (`ai_*` = sugerencia original, `current_urgency` = la vigente), ubicación y su verificación, foto, estado, visto, derivación, lugares cercanos y descarte |
| `urgency_criterion`, `report_criterion` | Los 4 criterios de urgencia y cuáles cumple cada reporte |
| `status_event` | Historial: cada cambio de estado y cada nota de avance (lo ve el vecino) |
| `classification_correction` | Cada corrección de categoría o urgencia que hace el personal (quién, cuándo, motivo) |
| `refresh_token`, `password_reset_token` | Sesiones y enlaces de recuperación (solo su hash sha256) |
| `settings` | Configuración del panel: una sola fila |
| `aviso` | Avisos generales de FixMyCity |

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

#### `PATCH /api/auth/password`
**Requiere sesión** (cualquier rol). Cambia la contraseña de quien tiene la sesión abierta. Body: `{ "currentPassword": "...", "newPassword": "..." }`. La nueva debe tener de 8 a 72 caracteres y ser distinta de la actual. **Cierra todas las demás sesiones** (revoca los refresh tokens) y devuelve un par de tokens nuevo `{ token, refreshToken, user }` para que la sesión actual siga abierta: el front debe guardarlos. `400` si la contraseña actual no es correcta o la nueva no cumple; `401` sin sesión. Tiene el mismo límite de intentos que el resto de `/api/auth`.

#### Cuentas: ver, desactivar y reactivar (solo administradores)
Desactivar **no borra** la cuenta ni sus reportes. Una cuenta desactivada no puede iniciar sesión (`403`, y solo después de comprobar la contraseña, para no revelar qué cuentas existen), no puede renovar su sesión, no recibe el correo de recuperación y **su token deja de servir en 30 segundos o menos** (la API recuerda ese estado 30 s por instancia y lo olvida al instante al cambiarlo): en rutas protegidas da `401` ("Esta cuenta está desactivada") y en las públicas con token opcional se trata como anónima.

- **`GET /api/users`** — Lista las cuentas sin datos sensibles (nunca `password_hash` ni `dni_hash`): `id, name, email, phone, role, cargo, identidad_verificada, activo, desactivado_at, created_at`. Filtros opcionales: `?q=` (nombre o correo), `?rol=usuario|administrador`, `?activo=true|false`.
- **`PATCH /api/users/:id/estado`** — Body `{ "activo": false }` (o `true` para reactivar). Devuelve la cuenta. Al desactivar también se cierran todas sus sesiones. `400` si `activo` no es booleano o si intentas desactivar **tu propia cuenta**; `404` si no existe; `401`/`403` igual que arriba.
- El rol de una cuenta **sigue sin poder cambiarse por la API** (se asigna a mano en Supabase): el registro público siempre crea vecinos.

#### `PATCH /api/auth/cargo`
**Requiere token** (cualquier rol: cada cuenta guarda su propio cargo). Body: `{ "cargo": "Coordinadora de Operaciones" }` (máx. 100 caracteres; `""` o `null` lo borra). Respuesta `200 OK`: el usuario público actualizado, con `cargo` ya incluido.

### Reportes

#### `GET /api/reports`
Pública, con token **opcional**. Respuesta `200 OK`: array de reportes (`[]` si no hay ninguno). Cada reporte incluye `posibles_duplicados` (ver más abajo), `criterios` (los criterios de urgencia que detectó el clasificador: `riesgo`, `sensible`, `via`, `magnitud`) y `descartado` (`null` o `{ motivo, fecha }`).

**Paginación (opcional).** Sin parámetros se devuelven todos, como siempre. Con `?limite=` (1 a 200) y `?pagina=` (desde 1, por defecto 1) la API devuelve **solo esa página**, ordenada del más reciente al más antiguo, y la visibilidad y los filtros se aplican **en la base de datos** (no se traen todos los reportes). El cuerpo sigue siendo un array; el total va en encabezados que el navegador puede leer (CORS): `X-Total-Count`, `X-Page`, `X-Per-Page` y `X-Total-Pages`. Solo con `limite` se pueden usar los filtros `estado` (`Recibido`, `En proceso`, `Resuelto`, `Vencido`), `categoria` (`Bache`, `Vereda`, `Escalón`, `Alumbrado`, `Basura`, `Fuga de agua`, `Otro`) y `q` (texto en la dirección, el código o la descripción, hasta 100 caracteres). Una página más allá del final responde `[]` con el total correcto. `400` si un parámetro no es válido. Ejemplo: `GET /api/reports?limite=24&pagina=2&estado=En proceso&q=Huaycán`.

**Quién ve qué** (lo decide el token, ver "Descartar reportes" más abajo):
- **Público y otros vecinos:** no ven los reportes **descartados** ni los que quedaron **fuera del distrito** (`verificacion_ubicacion: "fuera_jurisdiccion"`).
- **Quien lo reportó:** ve siempre los suyos, también si fueron descartados (con `descartado.motivo`) o quedaron fuera del distrito, para saber por qué. **El front debe mandar el token en `GET /api/reports` y `GET /api/reports/:id` para que el vecino los siga viendo.**
- **Personal (`administrador`):** ve todos, menos los descartados, que salen con `?descartados=solo` (solo esos) o `?descartados=incluir` (todos). Con token de personal también vienen `nota_derivacion`, `nota_descarte` y `descartado_by_id`. Para los demás ese parámetro se ignora.

#### `GET /api/reports/:id`
Pública, con token opcional (mismas reglas de visibilidad que la lista). Respuesta `200 OK`: el reporte. `404` si no existe **o si el que mira no puede verlo** (descartado o fuera del distrito): `{"message":"Reporte no encontrado"}`.

**`posibles_duplicados`** — Array `[{ id, folio, distancia_m }]` con otros reportes **no resueltos**, de la **misma categoría**, dentro del radio configurado en Settings (`duplicate_radius_m`). Es puramente informativo: no bloquea la creación del reporte ni fusiona ni cierra nada sola — el personal municipal decide a mano qué hacer. Se calcula al leer (no es una columna en la tabla), con geometría simple (Haversine sobre `lat`/`lng`), sin ningún modelo de IA ni costo asociado. Si el switch `ai_duplicates` de Settings está apagado, siempre viene `[]`. Igual que `ai_category`/`reasoning`, el campo lo expone la API para cualquiera (es pública); es el frontend quien decide no mostrárselo al vecino, solo al panel municipal. Ver `api/src/services/duplicates.service.js` y [`IDEAS-PENDIENTES.md`](IDEAS-PENDIENTES.md).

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
- `zone_id` y `address` son obligatorios. `description`, `lat`, `lng` y `photo_url` son opcionales.
- `category` es **opcional y solo una pista**: **la clasificación la decide el servidor a partir de la descripción** (reglas de palabras clave, `api/src/services/classifier.service.js`). Si el texto no da pistas, se usa la categoría indicada (si es una de `Bache`, `Vereda`, `Escalón`, `Alumbrado`, `Basura`, `Fuga de agua`, `Otro`); si no, queda `Otro`.
- `ai_category`, `ai_urgency`, `current_urgency` y `reasoning` **se ignoran** si el cliente los manda: los calcula la API. La urgencia sale de cuántos criterios menciona la descripción (0 = Baja, 1 = Media, 2 o más = Alta) y después puede subir un nivel por los lugares cercanos.
- Respeta Configuración: con `ai_classify` apagado la categoría es la que indica el vecino (y `ai_category` queda `null`); con `ai_priority` apagado la urgencia es `Media` y no hay sugerencia, razonamiento ni criterios.
- `reporter_id` se asigna automáticamente desde el token — no se manda en el body.

Respuesta `201 Created`: el reporte creado completo.

Errores:
- `401` sin token o token inválido.
- `403` si el token es de un `administrador` (esta ruta es solo para `usuario`).
- `400` si falta `zone_id` o `address`, o si `zone_id` no existe en la tabla `zone`.

#### `PATCH /api/reports/:id/status`
**Requiere token de un usuario con `role: "administrador"`.**

Body:
```json
{ "status": "En proceso" }
```
Valores válidos de `status`: `"Recibido"`, `"En proceso"`, `"Resuelto"`, `"Vencido"`.

Respuesta `200 OK`: el reporte con el estado actualizado.

Errores: `401` / `403` (igual que arriba, pero exige `administrador`).

#### `PATCH /api/reports/:id/visto`
**Requiere token de un `administrador`.** Sin body. Marca `visto_at` con la fecha/hora actual y `visto_by_id` con el id de quien hizo la llamada (`req.user.sub`), **solo la primera vez** (idempotente): si ya tenía `visto_at`, la respuesta es la misma, sin cambiar ninguno de los dos. Pensado para llamarse una vez cuando el personal abre el expediente (`PanelExpediente.tsx`), así el vecino recibe el aviso **"La municipalidad vio tu reporte"** una sola vez, sin importar cuántas veces se reabra o quién lo reabra. `visto_at`/`visto_by_id` vienen en la respuesta de `GET /api/reports` y `GET /api/reports/:id` igual que cualquier otro campo (`null` hasta que se marca); `visto_by_id` es solo el id — igual que `status_event.performed_by_id`, la API no junta el nombre. Errores: `401`/`403` igual que arriba, `404` si el reporte no existe.

#### `PATCH /api/reports/:id/classification`
**Requiere token de un `administrador`.** Guarda la categoría y la urgencia que el personal fijó para el reporte. Body: `{ "category": "Vereda", "urgency": "Alta", "note": "Frente a un colegio" }` — `category` debe ser una de `Bache`, `Vereda`, `Escalón`, `Alumbrado`, `Basura`, `Fuga de agua`, `Otro`; `urgency` una de `Alta`, `Media`, `Baja`; `note` (el motivo) es opcional, máximo 200 caracteres. Actualiza `category` y `current_urgency` del reporte y agrega una fila a `classification_correction` (quién, cuándo y motivo). Las columnas `ai_category`/`ai_urgency` **no se tocan**: son la sugerencia original. Para "Restaurar sugerencia" basta mandar otra vez esos valores. Respuesta `200`: el reporte con un campo nuevo **`correccion`**: `{ date, note }` si la última corrección sigue vigente (el reporte tiene esos valores y difieren de la sugerencia original), o `null` si no hay corrección o se restauró la sugerencia. **Nunca** se devuelve quién la hizo, porque `GET /api/reports` es público; `correccion` viene igual en `GET /api/reports` y `GET /api/reports/:id`. Errores: `400` categoría/urgencia inválida o motivo demasiado largo, `401`/`403` igual que arriba, `404` si el reporte no existe.

#### `PATCH /api/reports/:id/entidad`
**Requiere token de un `administrador`.** Confirma o cambia la entidad a la que se deriva el reporte (idea #1 de `IDEAS-PENDIENTES.md`). Body: `{ "entidad": "sedapal", "note": "Se llamó a Sedapal el 20/11" }` — `entidad` es `municipalidad`, `sedapal` o `luz_del_sur`; `note` (nota de coordinación) es opcional, máximo 300 caracteres. Guarda `entidad_responsable`, `derivado_at`, quién derivó y la nota. Respuesta `200`: el reporte actualizado. Errores: `400` entidad inválida o nota demasiado larga, `401`/`403` igual que arriba, `404` si el reporte no existe.

**Campos nuevos en todos los reportes** (`GET /api/reports`, `GET /api/reports/:id` y las respuestas de arriba):

| Campo | Significado |
|---|---|
| `entidad_sugerida` | A quién corresponde según el tipo: `sedapal` (Fuga de agua), `luz_del_sur` (Alumbrado) o `municipalidad` (el resto). `null` si el switch "Sugerir la entidad responsable" (`ai_entity`) está apagado. Se calcula al leer: si el personal corrige la categoría, la sugerencia la sigue. |
| `entidad_responsable` | La entidad que el personal confirmó, o `null` si todavía no derivó. |
| `derivado_at` | Fecha de la derivación, o `null`. El vecino puede ver "Tu reporte fue derivado a Sedapal" con estos dos campos. |
| `lugares_cercanos` | `[{ tipo, nombre, distancia_m }]` con colegios, hospitales/clínicas, mercados y paraderos a **100 m o menos** (OpenStreetMap, API Overpass, gratuita), hasta 5. Se consulta al **crear** el reporte; si Overpass no responde en 4 s, queda `[]` y el reporte se crea igual. |
| `urgencia_subida` | `true` si por esos lugares la urgencia subió un nivel al crear (Baja → Media, Media → Alta). Solo ocurre si `ai_priority` (Priorizar automáticamente) está activo y el reporte trae urgencia. `ai_urgency` conserva la sugerencia original. |
| `nota_derivacion` | **Solo para el personal.** Únicamente aparece si la llamada trae un token de `administrador`; en las rutas públicas (sin token o con token de vecino) nunca se devuelve, ni tampoco quién derivó. |

`GET /api/reports` y `GET /api/reports/:id` siguen siendo públicos: si se les manda un token de administrador, devuelven además `nota_derivacion`; un token inválido se trata como anónimo (no da `401`).

#### `POST /api/reports/analizar-foto`
**Requiere token de un `vecino`** (`usuario`). Analiza la foto **antes** de enviar el reporte (idea #3 de `IDEAS-PENDIENTES.md`) para mostrar "La IA ve: bache" o avisar "Esta foto no parece un problema de la vía". Body: `{ "photo": "data:image/jpeg;base64,..." }` (también vale el base64 a secas; JPEG, PNG o WebP, hasta 10 MB; se comprueba por los primeros bytes). Límite: 30 por IP cada 10 minutos. Respuesta `200`:

```json
{ "disponible": true, "modelo": "Xenova/clip-vit-base-patch32", "categoria": "Bache", "confianza": 0.59,
  "parece_problema": true, "confiable": false,
  "alternativas": [{ "categoria": "Bache", "confianza": 0.59 }, { "categoria": "Vereda", "confianza": 0.18 }, { "categoria": "Basura", "confianza": 0.08 }] }
```

- `categoria` / `confianza`: el tipo de problema al que más se parece la foto y su probabilidad (0 a 1). `alternativas` trae las 3 mejores.
- `parece_problema`: `false` si la foto se parece más a una calle sin problemas, una persona, un interior o un documento que a cualquier problema.
- `confiable`: parece un problema **y** la confianza llega al umbral de Configuración (`ai_threshold`, 75 por defecto). Si es `false`, el front debe pedir confirmación o dejar la categoría al personal: es una **sugerencia**, no una decisión.
- Si el análisis no está activado en el servidor, la clasificación automática (`ai_classify`) está apagada o el modelo falla: `{ "disponible": false, "motivo": "..." }` con `200`; el front sigue como siempre, con el clasificador de texto.
- `400` si `photo` falta o no es una imagen válida; `401`/`403` igual que arriba.

**Análisis de la foto: cómo encenderlo (gratis, sin llaves).** Usa un modelo CLIP (zero-shot) que corre dentro de la propia API con `transformers.js`; no llama a ningún servicio externo ni cuesta nada. Viene **apagado**. Para usarlo en tu máquina o con Docker:
1. `npm run vision:install` dentro de `api/` (instala `@huggingface/transformers`, unos 200 MB; **no está en `package.json` a propósito**, y un `npm install` posterior lo quita: vuelve a correr el script).
2. `VISION_HABILITADA=true` en `api/.env`.
3. Al arrancar (`npm run dev`), la API descarga el modelo la primera vez (~150 MB, 30-40 s, se guarda en `api/.cache-vision/`, que no se sube a git) y escribe "Análisis de fotos listo (CLIP)". Después carga en ~1 s y cada foto tarda ~0,1-0,5 s.
4. **No funciona en Vercel** (funciones sin servidor: el modelo no cabe). Allí responde `disponible: false` y todo lo demás sigue igual. Para tenerlo en línea hace falta un servidor normal (Render, Railway, un VPS o Docker).

Precisión medida con 13 fotos reales de la carpeta `web/public/images/parallax` (no es una validación formal): acierta la categoría en la mayoría (escalón 97 %, alumbrado 73 %, basura 76 %, bache 59-87 %), marca como "no parece un problema" una plaza sin daños, y deja con confianza baja (`confiable: false`, revisión humana) los casos difíciles: una fuga de agua se clasificó como bache (39 %) y una avenida con postes como alumbrado (55 %). La validación con el criterio del personal (Cap. 1, objetivo 5) sigue pendiente.

#### `POST /api/reports/clasificar`
**Requiere token de un `vecino`** (`usuario`). Vista previa de la clasificación mientras el vecino escribe (reemplaza al clasificador que antes corría en el navegador): aplica exactamente las mismas reglas y Configuración que al crear el reporte. Body: `{ "description": "Fuga de agua frente al colegio", "category": "Bache" }` (`category` opcional). Respuesta `200`: `{ categoria, sugerida, urgencia, urgencia_sugerida, razonamiento, criterios, entidad_sugerida }`. No guarda nada. `400` si `description` no es texto o pasa de 2000 caracteres; `401`/`403` igual que arriba. Límite: 120 por IP cada 10 minutos.

#### Descartar reportes (reporte mal hecho, repetido o fuera del distrito)
Un reporte descartado **no se borra**: se separa. Deja de verse en el público, el mapa, los posibles duplicados y los vencidos, y solo lo siguen viendo quien lo reportó (con el motivo) y el personal. Todas estas rutas requieren token de `administrador`.

- **`PATCH /api/reports/:id/descartar`** — Body: `{ "motivo": "fuera_de_distrito", "note": "Es de San Juan de Lurigancho" }`. `motivo`: `fuera_de_distrito`, `invalido` (mal hecho: la foto o el texto no corresponden), `duplicado`, `prueba` u `otro`. `note` es opcional (hasta 300 caracteres) y **solo la ve el personal**. Guarda `descartado_at`, quién lo hizo, el motivo y la nota. Respuesta `200`: el reporte con `descartado: { motivo, fecha }`. `400` motivo inválido, `404` si no existe.
- **`PATCH /api/reports/:id/restaurar`** — Deshace el descarte. Body opcional `{ "confirmar_ubicacion": true }`: además da por buena la ubicación (`verificacion_ubicacion` pasa a `dentro_jurisdiccion`), que es la forma de mostrar un reporte que el sistema había marcado como fuera del distrito pero sí es de Ate. `404` si no existe.
- **`DELETE /api/reports/:id`** — Elimina del todo el reporte, su historial, sus correcciones, sus criterios y su foto del almacenamiento. **No se puede deshacer, y solo funciona con un reporte ya descartado**: si no lo está, responde `409` ("Primero descarta el reporte"). Respuesta `204`; `404` si no existe.
- Para listar los descartados: `GET /api/reports?descartados=solo` con token de personal.
- Los reportes **fuera del distrito** (según el GPS) ya no se muestran al público aunque no estén descartados: el personal los ve en su lista, y decide entre descartarlos o confirmar la ubicación.

#### Avisos por correo al personal
Los tres interruptores de Configuración (`alert_urgent`, `alert_overdue`, `alert_weekly`) ya **hacen** lo que dicen. Se mandan por Brevo (o SMTP), con los mismos `BREVO_API_KEY` y `EMAIL_FROM` del correo de recuperación de contraseña.

| Interruptor | Qué manda | Cuándo |
|---|---|---|
| `alert_urgent` | "Urgencia alta: Bache en Av. X", con el tipo, la dirección, la descripción, el razonamiento, los lugares cercanos y un enlace al expediente (`/municipalidad?id=…`) | Al crear un reporte de urgencia alta (después de que los lugares cercanos pudieron subirla). No avisa de reportes fuera del distrito. |
| `alert_overdue` | "N reportes vencidos", con hasta 10 (el que más espera primero), su código, dirección y días | Una vez al día, y solo si hay vencidos |
| `alert_weekly` | "Resumen semanal": recibidos y resueltos de la semana, pendientes, vencidos y de urgencia alta | Una vez cada 7 días |

- **A quién:** a `ALERTAS_DESTINATARIOS` si está definido (correos separados por coma); si no, a las **cuentas de administrador**. Se omiten `@example.com`, `@example.org`, `@example.net` y los dominios `.invalid`, `.local` y `.localhost` (cuentas de prueba: solo generarían rebotes). **Si no queda ningún destinatario, no se manda nada.**
- **Cómo funciona sin tareas programadas** (la API corre en Vercel): los resúmenes se revisan al leer los reportes, como mucho una vez por minuto por instancia. Cada resumen se "reclama" con un `UPDATE` condicional sobre `settings` (`ultimo_aviso_vencidos_at`, `ultimo_resumen_semanal_at`), así que sale una sola vez aunque lleguen muchas peticiones a la vez. Si el envío falla, el reclamo se devuelve y se reintenta en la siguiente revisión.
- **Nunca rompe nada:** un fallo del correo no impide crear un reporte ni leer la lista; solo deja un aviso en el log. El aviso de urgencia espera como máximo 4 segundos al correo.
- **Probar que los correos llegan, sin crear reportes ni tocar la base:** dentro de `api/`, `npm run probar:avisos -- --revisar` revisa la configuración (proveedor, remitente y destinatarios) sin enviar nada; `npm run probar:avisos -- tu@correo.com --dry` muestra en pantalla los tres correos de ejemplo; y `npm run probar:avisos -- tu@correo.com` **envía de verdad** los tres correos de prueba (asunto con "[PRUEBA]") a esa dirección, con el mismo envío y remitente que la API real. Si no llegan, el script imprime la causa más común (remitente sin verificar en Brevo, clave sin permiso de "Emails transaccionales" o IP no autorizada) y conviene revisar el spam.
- **Para probarlo con seguridad:** pon tu propio correo en `ALERTAS_DESTINATARIOS`, crea un reporte con "Bache profundo cerca del colegio" (urgencia alta) y revisa tu bandeja. El orden es: migración SQL → `BREVO_API_KEY` y `EMAIL_FROM` → `ALERTAS_DESTINATARIOS`.
- Los valores por defecto de Configuración son `alert_urgent` y `alert_overdue` encendidos y `alert_weekly` apagado: **al activar la migración, si hay reportes vencidos y destinatarios reales, el primer resumen diario sale de inmediato**.

### Zonas

#### `GET /api/zones`
Pública, sin token. Respuesta `200 OK`: array de zonas, cada una con el `district_id`/`district_name` al que pertenece.
```json
[
  { "id": "uuid", "name": "Ate Centro", "district_id": "uuid", "district_name": "Ate" }
]
```
El `id` de cada zona es el `zone_id` que exige `POST /api/reports`.

### Configuración del panel

#### `GET /api/settings`
**Requiere token de un `administrador`.** Respuesta `200 OK`: la fila única de ajustes (`ai_classify`, `ai_priority`, `ai_entity`, `ai_duplicates`, `ai_threshold`, `deadlines` — objeto `{categoria: días}` —, `duplicate_radius_m`, `alert_urgent`, `alert_overdue`, `alert_weekly`, `updated_at`).

#### `PATCH /api/settings`
**Requiere token de un `administrador`.** Body: cualquier subconjunto de los campos de arriba (solo se actualiza lo que venga). Validaciones: `ai_threshold` entero 50-95, `duplicate_radius_m` entero 10-500, cada valor de `deadlines` entero 1-90. Respuesta `200 OK`: la fila completa ya actualizada. `400` si algún valor no pasa la validación o si el body no trae ningún campo válido.

### Avisos

#### `GET /api/avisos`
Pública, sin token. Respuesta `200 OK`: array de avisos generales de FixMyCity (mantenimientos, novedades), más reciente primero. `created_at` viene en ISO crudo, sin formatear.

#### `POST /api/avisos`
**Requiere token de un `administrador`.** Body: `{ "tipo": "mantenimiento" | "novedad" | "importante", "titulo": "...", "mensaje": "..." }` (`titulo` ≤150 caracteres, `mensaje` ≤1000). Respuesta `201 Created`: el aviso creado. `400` si `tipo` no es válido o si `titulo`/`mensaje` vienen vacíos o muy largos.

### Salud

#### `GET /health`
Sin auth. Respuesta `200 OK`: `{"status":"ok"}`. Útil para comprobar que el servidor está arriba.

## 7. Roles y permisos — resumen

| Ruta | Quién puede |
|---|---|
| `GET /api/reports`, `GET /api/reports/:id` | Cualquiera (pública; el token es opcional y cambia lo que se ve) |
| `POST /api/reports` | Solo `role: usuario` |
| `PATCH /api/reports/:id/status` | Solo `role: administrador` |
| `PATCH /api/reports/:id/visto` | Solo `role: administrador` |
| `PATCH /api/reports/:id/classification` | Solo `role: administrador` |
| `PATCH /api/reports/:id/entidad` | Solo `role: administrador` |
| `PATCH /api/auth/password` | Cualquier usuario con sesión |
| `GET /api/users` | Solo `role: administrador` |
| `PATCH /api/users/:id/estado` | Solo `role: administrador` |
| `POST /api/reports/analizar-foto` | Solo `role: usuario` (vecino) |
| `POST /api/reports/clasificar` | Solo `role: usuario` (vecino) |
| `PATCH /api/reports/:id/descartar` | Solo `role: administrador` |
| `PATCH /api/reports/:id/restaurar` | Solo `role: administrador` |
| `DELETE /api/reports/:id` | Solo `role: administrador` (y solo reportes ya descartados) |
| `GET /api/zones` | Cualquiera (pública) |
| `POST /api/auth/register`, `login`, `refresh`, `logout`, `forgot-password`, `reset-password` | Cualquiera (pública) |
| `GET /api/auth/consultar-dni` | Cualquiera (pública, con límite estricto) |
| `POST /api/auth/verificar-identidad` | Cualquier cuenta logueada (la suya) |
| `PATCH /api/auth/cargo` | Cualquier cuenta logueada (edita la suya) |
| `GET /api/settings`, `PATCH /api/settings` | Solo `role: administrador` |
| `GET /api/avisos` | Cualquiera (pública) |
| `POST /api/avisos` | Solo `role: administrador` |

## 7b. Operación: pruebas automáticas y Supabase activo

Dos flujos de GitHub Actions en `.github/workflows/` (no necesitan secretos):

- **`ci.yml` (CI):** en cada push a `main` y en cada pull request corre (1) las pruebas de integración de la API contra un **Supabase local** que levanta el propio runner (nunca contra el Supabase real) y (2) en la web, `tsc --noEmit` y `next build`. Sirve de red de seguridad: si alguien rompe algo, el commit sale con una cruz roja en GitHub.
- **`keepalive.yml` (Mantener Supabase activo):** cada 3 días pide `GET /api/zones` a la API publicada, una ruta que sí consulta la base de datos. El plan gratuito de Supabase se **pausa tras unos días sin actividad** y, pausado, la app deja de responder; este ping cuenta como actividad. Si la API no responde con 200, la corrida falla y GitHub avisa por correo (alerta temprana). También se puede correr a mano desde la pestaña *Actions*. GitHub desactiva los workflows programados si el repositorio pasa 60 días sin actividad.

Primera vez: tras el primer push, abre la pestaña **Actions** del repositorio y confirma que `CI` termina en verde. Si el job de la API falla al levantar Supabase, revisa ese paso del log: el resto de pasos reproduce lo que se hace a mano (`npm run test:db:start`, copiar `.env.test.example` y `npm test`).

## 7c. Seguridad y límites de uso (resumen)

| Qué | Cómo está |
|---|---|
| Contraseñas | bcrypt; mínimo 8 caracteres (máximo 72 al cambiarla) |
| Sesión | JWT de acceso (7 días por defecto) + refresh token de un solo uso que se **rota** en cada renovación; en la base solo se guarda su hash sha256 |
| Cuenta desactivada | No entra, no renueva y su token deja de servir en 30 s o menos |
| DNI | Nunca se guarda: solo su hash con sal; verificado contra RENIEC (Decolecta) |
| Qué puede mandar el vecino | Se copian solo los campos permitidos: no puede fijar estado, folio, urgencia, sugerencia de la IA ni quién lo vio |
| Datos internos | `nota_derivacion`, `nota_descarte` y quién derivó, descartó o vio un reporte solo salen con token de administrador; los errores de Postgres nunca se devuelven tal cual y un error de programación da `500` sin su mensaje |
| Límites de uso (por cliente) | `/api/auth/*` 20 cada 15 min · consulta de DNI 8 cada 15 min · "olvidé mi contraseña" 5 cada 15 min · crear reportes 10 por hora · analizar foto 30 cada 10 min · vista previa de clasificación 120 cada 10 min |
| Detrás del proxy de Vercel | La API confía en un salto de proxy (`TRUST_PROXY=1` por defecto) para que cada cliente cuente aparte. **Sin eso, todos los usuarios compartirían los mismos límites** (20 inicios de sesión en total cada 15 minutos para todo el sistema). Pon `TRUST_PROXY=0` solo si la API está expuesta directo, sin proxy. |
| Dónde se cuentan los límites | En la memoria de cada instancia de la API (sin Redis): en Vercel cada función en caliente lleva su propia cuenta, así que el límite real puede ser mayor que el nominal. Para este alcance basta; si se necesitara exactitud habría que guardar el contador en un servicio compartido. |
| Rol | Va dentro del JWT: si se cambia el rol a mano en Supabase, la persona debe volver a iniciar sesión (y el token viejo conserva el rol anterior hasta vencer; para cortarlo de inmediato, desactivar la cuenta) |
| CORS | Solo el origen de `CORS_ORIGIN` (la web) |

## 8. Cómo probar

- **Automáticas:** `npm test` dentro de `api/` (**201 pruebas** de integración con Vitest + Supertest contra un Supabase local; guía en `api/tests/integration/README.md`). El mismo comando corre en GitHub en cada push (`CI`, sección 7b).
- **Bruno**: abrir `api/tests/bruno/` con la app de Bruno (File → Open Collection), elegir el entorno `Local`, correr las requests en orden: `Auth` (Register, Login y **Login Administrador**) → `Reports` → `Settings` → `Avisos` → `Users`. Login guarda el token del vecino en `{{token}}` y Login Administrador el del personal en `{{adminToken}}`. También se puede por consola con `npx @usebruno/cli run`.
- **Guía manual paso a paso**: [`api/tests/VERIFICACION.md`](api/tests/VERIFICACION.md) — cada paso dice la URL, el body, y exactamente qué debe salir.
- **Correos:** `npm run probar:avisos -- tu@correo.com` envía los tres correos de prueba del personal (sección 6, "Avisos por correo al personal").

## 9. Estado del backend y lo que queda

**El backend está completo para el alcance del pre-proyecto (2-dic-2026).** Todo lo de la lista original de ideas está hecho o decidido; ya no queda trabajo de lógica pendiente en la API, salvo lo marcado como futuro.

**Hecho y probado** (ver `IDEAS-PENDIENTES.md` para el detalle y las fechas):

- Cuentas: registro con verificación de DNI, login con refresh rotativo, recuperación y cambio de contraseña, cargo, **desactivar y reactivar cuentas**.
- Reportes: foto en Storage, verificación de distrito por GPS, **clasificación y urgencia en el servidor**, criterios guardados, **lugares cercanos que suben la urgencia**, posibles duplicados, entidad sugerida y **derivación** (Sedapal, Luz del Sur), **Vencido automático por plazo**, corrección de la clasificación, "visto por el personal", **descartar, restaurar y eliminar**, paginación opcional.
- Avisos: avisos generales de FixMyCity y **avisos por correo al personal** (urgencia alta, vencidos y resumen semanal).
- IA de la foto con un modelo CLIP gratuito (`analizar-foto`), solo en local o Docker (no cabe en Vercel).
- Configuración del panel (`settings`), todos sus interruptores con efecto real.
- Operación: CI, ping para mantener activo Supabase, colección Bruno, esquema generado y comprobado.

**Lo que depende del frontend** (Oscar; el detalle está en [`PARA-OSCAR.md`](PARA-OSCAR.md)): mandar el token en `GET /api/reports`, mostrar `criterios`, la vista previa con `POST /api/reports/clasificar`, los botones de descartar, el formulario de cambiar contraseña y la sección de cuentas, y pedir la bandeja por páginas cuando haya muchos reportes.

**Lo que depende de despliegue y configuración** ([`VERCEL-VARIABLES.md`](VERCEL-VARIABLES.md)): volver a publicar la API para que tome el código nuevo y poner `ALERTAS_DESTINATARIOS`, `BREVO_API_KEY`, `EMAIL_FROM`, `FRONTEND_URL` y `CORS_ORIGIN`. Después de la sustentación, regenerar las claves.

**Futuro (no está en el alcance actual):** análisis de la foto en línea (necesita un servidor propio), difuminado de rostros y placas, conexión con los sistemas de Sedapal y Luz del Sur (hoy la derivación solo registra la entidad y una nota), asignar reportes a una cuadrilla, roles por área, métricas en la API (coincidencia IA contra personal, tiempos de resolución), comparar duplicados por similitud de descripción o foto, y miniaturas generadas en el servidor.

**Límites conocidos:** la configuración (`settings`) se consulta a la base en cada lectura de reportes (sin caché; es una fila y no se nota con el volumen actual); `GET /api/reports` devuelve todo salvo que se pida paginado; y el análisis de foto no está disponible en la web publicada.

## 10. Panel municipal en el front (estado al 22-nov-2026)

Todo es front (`web/`): usa las mismas rutas de la API de la sección 6, sin rutas nuevas.

- **Marco** (`components/MuniShell.tsx`): menú lateral flotante con buscador (Ctrl + K; muestra resultados al escribir y los abre ahí mismo), menú minimizable a una columna de íconos (Ctrl + B). En el celular: cabecera con buscador, barra inferior (Bandeja, Mapa, Cola, Analíticas, Más) y hoja "Más".
- **Expediente** (`components/PanelExpediente.tsx`): panel lateral que se abre **encima de la vista actual** (bandeja, cola, mapa o buscador) — no cambia de página; ← → recorren la lista desde la que se abrió. Cambia el estado y guarda avances con `PATCH /status` y `POST /notes`.
- **Bandeja**: tarjetas de cifras (filtran; menú ⋮ para descargar la lista en CSV para Excel), filtros por zona, tipo, calle y duplicados, orden y páginas de 24/48/96.
- **Cola de prioridad**: un nivel a la vez (Urgente/Media/Baja), filtros, "Dónde se concentran" (calles con más casos), páginas de 20/50/100 y selección de varios para atender o resolver juntos.
- **Mapa**: los reportes cercanos se agrupan en burbujas con el número (se separan al acercarse) y solo se dibuja lo que está a la vista; botón "Mi ubicación" (la ubicación no sale del navegador).
- **Analíticas**: cifras, reportes por semana, pendientes vs. resueltos por tipo, estados, zonas, resumen de la semana y tiempos de resolución, calculados con `GET /api/reports`.
- **Fluidez**: medida con 1200 reportes de prueba en la versión compilada: todas las vistas entran y se desplazan a 56–61 FPS en computadora y celular.
- **Derivación a entidad (front conectado el 1-dic, Oscar):** en el expediente, el bloque "Entidad responsable" muestra a quién le corresponde el problema (`entidad_sugerida`), deja confirmarlo con una nota de coordinación (`PATCH /api/reports/:id/entidad`; la nota solo la entrega la API al personal) y la bandeja y la cola marcan los casos derivados. El vecino lo ve en Notificaciones: "Tu reporte fue derivado a Sedapal".
- **Lugares cercanos (front conectado el 1-dic):** el expediente muestra "Cerca de este punto" (colegio, hospital, mercado o paradero a 100 m o menos) y si la urgencia subió un nivel; la cola lo muestra como etiqueta.
- **Análisis de la foto (front conectado el 1-dic):** al elegir la foto en "Reportar" (web y app) se llama a `POST /api/reports/analizar-foto` y se muestra "La IA ve: Bache" o el aviso de que no parece un problema de la vía. Es solo una sugerencia: si el servidor no lo tiene encendido (hoy en Vercel no), no se muestra nada y el formulario sigue igual.
- **Vencido automático:** no necesitó cambios en el front: los reportes que la API pasa a "Vencido" ya se ven en la bandeja, la cola, el mapa y las analíticas.

## 11. Flujos del backend

Cómo se mueve cada cosa por la API. Los diagramas usan Mermaid (GitHub los dibuja). Todo lo que sale de un servicio externo es **degradable**: si falla, el flujo sigue.

### 11.1 Qué pasa en cada petición

```mermaid
flowchart LR
  A[Petición] --> B[CORS]
  B --> C["JSON (hasta 10 MB)"]
  C --> D{Ruta}
  D -->|"/api/auth/*"| E[Límite de uso]
  D -->|"/api/reports/..."| F[Límite de la ruta]
  E --> G
  F --> G["requireAuth u optionalAuth<br/>JWT válido y cuenta activa (memoria de 30 s)"]
  G --> H["requireRole<br/>usuario o administrador"]
  H --> I[Controlador<br/>valida y lee los parámetros]
  I --> J[Servicio<br/>reglas de negocio]
  J --> K[Modelo<br/>consultas a Supabase]
  K --> L[(Postgres / Storage)]
  J --> M["Respuesta armada<br/>(corrección, entidad, criterios, descarte, duplicados)"]
  I -.->|error| N["Manejador de errores<br/>400 con mensaje si es validación · 500 genérico si es un bug o la base"]
```

### 11.2 Cuentas y sesión

```mermaid
sequenceDiagram
  participant V as Vecino
  participant API
  participant R as RENIEC (Decolecta)
  participant DB as Supabase
  V->>API: POST /api/auth/register (nombre, correo, clave, DNI opcional)
  API->>API: clave de 8+ caracteres y correo libre
  opt trae DNI
    API->>DB: ¿ya hay una cuenta con el hash de ese DNI? (409)
    API->>R: consultar el DNI
    R-->>API: nombre (o 404 / caído)
    Note over API: coincide = verificada · no coincide o DNI inexistente = no_coincide · RENIEC caído = pendiente (el registro nunca se bloquea)
  end
  API->>DB: crear usuario con role "usuario" (siempre)
  V->>API: POST /api/auth/login
  API->>DB: buscar por correo, bcrypt, ¿cuenta activa? (403 si no)
  API->>DB: guardar el hash del refresh token
  API-->>V: JWT (7 días) + refresh token (30 días)
  V->>API: POST /api/auth/refresh
  API->>DB: revocar el refresh usado y emitir uno nuevo (rotación)
  V->>API: PATCH /api/auth/password (actual + nueva)
  API->>DB: cambiar la clave y revocar todas las demás sesiones
  API-->>V: tokens nuevos para esta sesión
```

La recuperación (`forgot-password` → correo con enlace de 60 minutos → `reset-password`) responde siempre igual, exista o no el correo, no manda nada a cuentas desactivadas, y al terminar cierra todas las sesiones.

### 11.3 Crear un reporte (`POST /api/reports`)

```mermaid
flowchart TD
  A["Vecino con sesión<br/>límite: 10 por hora"] --> B["Se copian solo los campos permitidos<br/>zona y dirección obligatorias; el estado, el folio y la IA que mande el cliente se ignoran"]
  B --> C["Foto base64 → Supabase Storage (máx. 6 MB) → URL pública"]
  C --> D
  subgraph D ["En paralelo (cada uno degradable)"]
    D1["Nominatim: ¿el GPS cae dentro de Ate?<br/>dentro · fuera · sin verificar · sin GPS"]
    D2["Overpass: colegios, hospitales, mercados y paraderos a 100 m"]
    D3["Configuración (settings)"]
  end
  D --> E["Clasificador por reglas de texto<br/>categoría, criterios y urgencia, según los interruptores"]
  E --> F["Si hay lugares cercanos y la priorización está activa:<br/>la urgencia sube un nivel (Baja→Media, Media→Alta)"]
  F --> G["Guardar: reporte + evento 'Recibido' + criterios"]
  G --> H{"¿Urgencia Alta, alerta activa<br/>y no marcado fuera del distrito?"}
  H -->|sí| I["Correo inmediato al personal<br/>(espera máx. 4 s, nunca falla el reporte)"]
  H -->|no| J
  I --> J["Respuesta 201: reporte con posibles duplicados,<br/>entidad sugerida y criterios"]
```

### 11.4 Leer reportes (`GET /api/reports`)

```mermaid
flowchart TD
  A["GET /api/reports<br/>(token opcional, limite y pagina opcionales)"] --> B["Revisar vencidos<br/>(máx. 1 vez por minuto por instancia)"]
  B --> C["Revisar resúmenes por correo<br/>(diario de vencidos y semanal; máx. 1 vez por minuto)"]
  C --> D{"¿Con límite?"}
  D -->|no| E["Todos los reportes"]
  D -->|sí| F["Una página, con visibilidad y filtros<br/>aplicados en la base de datos"]
  E --> G["Quitar lo que quien mira no puede ver"]
  F --> G
  G --> H["Armar: corrección vigente, entidad sugerida,<br/>criterios, descartado y posibles duplicados"]
  H --> I["Sin datos internos si no es personal"]
```

Quién ve qué: el **público** no ve descartados ni los de fuera del distrito; **quien lo reportó** ve siempre los suyos (con el motivo si fue descartado); el **personal** ve todos menos los descartados (`?descartados=solo` o `incluir` los trae) y recibe además las notas internas. Un token de una cuenta desactivada se trata como anónimo.

### 11.5 Vida de un reporte

```mermaid
stateDiagram-v2
  [*] --> Recibido: el vecino lo envía
  Recibido --> EnProceso: el personal cambia el estado
  EnProceso --> Resuelto: el personal lo resuelve
  Recibido --> Vencido: supera el plazo de su categoría (automático, una sola vez)
  EnProceso --> Vencido: supera el plazo de su categoría (automático, una sola vez)
  Vencido --> EnProceso: el personal lo reabre (no vuelve a vencer solo)
  Resuelto --> [*]
```

La API no impone un orden: el personal puede poner cualquiera de los cuatro estados (`PATCH /api/reports/:id/status`) y cada cambio queda en el historial. Solo el paso a **Vencido automático** tiene reglas propias: parte de Recibido o En proceso, usa el plazo en días de su categoría (`settings.deadlines`) y ocurre una sola vez por reporte.

Aparte del estado, el personal puede: **abrirlo** (se marca "visto" una sola vez y el vecino recibe el aviso), **corregir** su categoría y urgencia (queda el registro y se puede restaurar la sugerencia), **derivarlo** a Sedapal, Luz del Sur o la municipalidad (con una nota solo para el personal), **dejar notas de avance** (las ve el vecino) y **descartarlo**.

```mermaid
flowchart LR
  A[Reporte visible] -->|"descartar<br/>(motivo + nota interna)"| B["Descartado<br/>fuera de lo público, duplicados y vencidos;<br/>lo ve quien lo reportó y el personal"]
  B -->|restaurar| A
  B -->|"eliminar<br/>(solo si ya está descartado)"| C["Borrado del todo:<br/>reporte, historial, correcciones, criterios y foto"]
  D["Fuera del distrito por GPS"] -->|"restaurar con confirmar_ubicacion"| A
  D -->|descartar| B
```

### 11.6 Avisos por correo al personal

```mermaid
flowchart TD
  subgraph inmediato [Aviso inmediato]
    A["Se crea un reporte de urgencia Alta"] --> B{"alert_urgent activo<br/>y no marcado fuera del distrito"}
    B -->|sí| C["Correo a los destinatarios"]
  end
  subgraph programados ["Resúmenes (al leer reportes, máx. 1 vez por minuto)"]
    D["alert_overdue → diario<br/>alert_weekly → cada 7 días"] --> E["Reclamar el resumen:<br/>UPDATE condicional sobre settings<br/>(solo una petición gana)"]
    E -->|ganó| F{"¿Hay algo que decir?"}
    F -->|sí| G["Armar y enviar"]
    G -->|falló o sin destinatarios| H["Devolver el reclamo<br/>(se reintenta en la siguiente revisión)"]
    F -->|no| H
  end
```

Destinatarios: `ALERTAS_DESTINATARIOS` o, si está vacío, las cuentas de administrador; se omiten `example.com` y los dominios de prueba.

### 11.7 Clasificación y análisis de foto

```mermaid
flowchart LR
  A["Descripción del vecino"] --> B["Reglas de palabras clave<br/>(classifier.service)"]
  B --> C["Categoría"]
  B --> D["Criterios: riesgo, lugar sensible,<br/>tipo de vía, magnitud"]
  D --> E["Urgencia: 0 = Baja · 1 = Media · 2 o más = Alta"]
  G["Lugares cercanos (OpenStreetMap)"] --> H["Sube un nivel"]
  E --> H
  C --> I["Entidad sugerida<br/>Fuga de agua → Sedapal · Alumbrado → Luz del Sur · resto → municipalidad"]
  J["Foto (opcional, solo local o Docker)"] --> K["CLIP: categoría, confianza,<br/>¿parece un problema?, ¿es confiable?"]
```

La vista previa `POST /api/reports/clasificar` aplica exactamente lo mismo que el servidor al crear el reporte. `POST /api/reports/analizar-foto` es solo una sugerencia: con confianza baja pide revisión humana.

### 11.8 Cuentas del personal

El rol `administrador` **no se asigna por la API** (se cambia a mano en Supabase). El personal puede listar las cuentas (`GET /api/users`) y desactivarlas o reactivarlas (`PATCH /api/users/:id/estado`): desactivar cierra todas sus sesiones y su token deja de servir en 30 segundos o menos; no se puede desactivar la propia cuenta y nada se borra.

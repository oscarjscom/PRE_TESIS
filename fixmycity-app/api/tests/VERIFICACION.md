# Guía de verificación de la API

Esta guía es para probar a mano, con Bruno o curl. Para correr las pruebas
automatizadas (Vitest + Supertest, contra un proyecto Supabase aparte solo
para pruebas) ver `tests/integration/README.md`: `npm test`.

Antes de empezar: levanta el servidor.
```sh
cd fixmycity-app/api
npm run dev
```
Debe imprimir: `API escuchando en http://localhost:4000`

Para cada paso: la columna **URL** es a dónde mandas la petición, **Qué debe salir** es la respuesta esperada. Puedes probar cada una con Bruno, con `tests/requests.http`, o con `curl`.

---

### 1. Salud del servidor
- **Método / URL**: `GET http://localhost:4000/health`
- **Debe salir**: `200 OK` → `{"status":"ok"}`
- Si no responde nada: el servidor no está corriendo (revisa `npm run dev`).

### 1bis. Autocompletar nombre desde el DNI
- **Método / URL**: `GET http://localhost:4000/api/auth/consultar-dni?numero=46027897`
- **Debe salir**: `200 OK` → `{"fullName": "..."}`. Es lo que usa el formulario de registro para rellenar el nombre solo, apenas escribes el DNI.
- Si sale `400`: el `numero` no tiene 8 dígitos.
- Si sale `404`: ese DNI no existe en RENIEC.
- Si sale `429`: pasaste las 8 consultas en 15 minutos desde tu IP (rate limit a propósito, ver `dniLookupLimiter`).

### 2. Registro de usuario
- **Método / URL**: `POST http://localhost:4000/api/auth/register`
- **Body**: `{"name":"...", "phone":"...", "email":"...", "password":"...", "dni":"..."}` (`dni` es opcional)
- **Debe salir**: `201 Created` → objeto con `id`, `name`, `email`, `role` (siempre `"usuario"`), `identidad_verificada` (`"verificada"`, `"no_coincide"` o `"pendiente"`), `nombre_reniec`, `created_at` — **sin** `password_hash` ni `dni_hash` (nunca deben aparecer en la respuesta).
- Si sale `400` "El correo ya está registrado": usa un email distinto, ya existe en Supabase.
- Si sale `409` "Ya existe una cuenta verificada con este DNI": ese DNI ya se usó en otra cuenta.
- Si no mandas `DECOLECTA_API_KEY` en `.env`, o el servicio de RENIEC no responde, la cuenta se crea igual con `identidad_verificada: "pendiente"` (modo degradado) — eso es el comportamiento esperado, no un error.

### 2bis. Reintentar verificación de identidad
- **Método / URL**: `POST http://localhost:4000/api/auth/verificar-identidad`
- **Header**: `Authorization: Bearer <token del paso 3>`
- **Body**: `{"dni":"..."}`
- **Debe salir**: `200 OK` → el usuario con `identidad_verificada` actualizado.
- Si sale `400` "Esta cuenta ya tiene la identidad verificada": no hace falta reintentar.

### 3. Login
- **Método / URL**: `POST http://localhost:4000/api/auth/login`
- **Body**: `{"email":"...", "password":"..."}`
- **Debe salir**: `200 OK` → `{"token": "eyJ...", "user": {...}}`
- Guarda ese `token`, lo necesitas para los siguientes pasos.
- Si sale `400` "Credenciales inválidas": el email o password están mal.

### 4. Listar reportes (ruta pública)
- **Método / URL**: `GET http://localhost:4000/api/reports`
- **Sin token.**
- **Debe salir**: `200 OK` → un array (`[]` si no hay reportes todavía, o una lista de objetos reporte).

### 5. Crear reporte SIN token
- **Método / URL**: `POST http://localhost:4000/api/reports`
- **Sin header Authorization.**
- **Debe salir**: `401 Unauthorized` → `{"message":"Token no proporcionado"}`
- Si sale otra cosa: el middleware `requireAuth` no está protegiendo la ruta — revisar `routes/reports.routes.js`.

### 6. Crear reporte con token INVÁLIDO
- **Método / URL**: `POST http://localhost:4000/api/reports`
- **Header**: `Authorization: Bearer token-invalido`
- **Debe salir**: `401 Unauthorized` → `{"message":"Token inválido o expirado"}`

### 7. Crear reporte con token VÁLIDO (rol usuario)
- **Método / URL**: `POST http://localhost:4000/api/reports`
- **Header**: `Authorization: Bearer <token del paso 3>`
- **Body**: `{"category":"Bache", "zone_id":"<uuid real de una zona>", "address":"...", "description":"..."}`
- **Debe salir**: `201 Created` → el reporte creado, con `id` nuevo, `reporter_id` igual al `id` del usuario logueado, y `verificacion_ubicacion`.
- Si mandas `lat`/`lng` dentro de Ate: `verificacion_ubicacion` sale `"dentro_jurisdiccion"` y `distrito_detectado` sale `"Ate"`.
- Si mandas `lat`/`lng` de otro distrito (por ejemplo San Isidro: `lat: -12.0969, lng: -77.0389`): sale `"fuera_jurisdiccion"`, sin bloquear la creación del reporte.
- Si no mandas `lat`/`lng`: sale `"sin_gps"`.
- Si sale `400` "null value in column zone_id": falta crear una zona real en Supabase y usar su `id` (ver sección siguiente).
- Si sale `403`: el usuario logueado no tiene `role: "usuario"` (quizás iniciaste sesión con una cuenta de administrador).

### 7bis. Agregar un avance SIN cambiar el estado

- **Método / URL**: `POST http://localhost:4000/api/reports/<id>/notes`
- **Header**: `Authorization: Bearer <token de un administrador>`
- **Body**: `{"note":"Ya mandamos personal, falta un día para el repuesto."}`
- **Debe salir**: `201 Created` → el reporte con el avance agregado en `status_event`, y el mismo `status` de antes (esto no cambia el estado).
- Puedes repetir el paso con otra nota: se van acumulando, todas con el mismo `status`.
- El vecino los ve en `/reporte/<código>`, en una sección aparte llamada "Avances" (más reciente primero), debajo del "Seguimiento" por estado.
- Si sale `400` "La nota no puede estar vacía": falta el texto, o solo tiene espacios.
- Si sale `403`: el token no es de un administrador.

### 8. Cambiar estado SIN ser administrador
- **Método / URL**: `PATCH http://localhost:4000/api/reports/<id>/status`
- **Header**: `Authorization: Bearer <token de un usuario con role=usuario>`
- **Debe salir**: `403 Forbidden` → `{"message":"No tienes permiso para esta acción"}`

### 9. Cambiar estado SIENDO administrador
- Registra una cuenta normal (paso 2), y en el SQL Editor de Supabase cámbiale el rol a mano:
  ```sql
  update "user" set role = 'administrador' where email = '<el-email-que-registraste>';
  ```
- Vuelve a hacer login (paso 3) con esa cuenta para obtener un token nuevo ya con `role: "administrador"` (el JWT se firma con el rol que tenía en la base al momento del login).
- **Método / URL**: `PATCH http://localhost:4000/api/reports/<id>/status`
- **Body**: `{"status":"En proceso"}`
- **Debe salir**: `200 OK` → el reporte con el `status` actualizado.

---

## Si el paso 7 falla por falta de zona

Ya existen las 5 zonas reales de Ate (Ate Centro, Ate Norte, Ate Sur, Huaycán, Santa Clara) bajo el distrito "Ate" — no hace falta crear nada. Para obtener un `zone_id` válido, pide `GET http://localhost:4000/api/zones` (ruta pública, sin token) y toma el `id` de la zona que quieras. También puedes consultarlo en el SQL Editor de Supabase:
```sql
select id, name from zone order by name;
```
Usa cualquiera de esos `id` como `zone_id` en el paso 7.

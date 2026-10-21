# Guía de verificación de la API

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

### 2. Registro de usuario
- **Método / URL**: `POST http://localhost:4000/api/auth/register`
- **Body**: `{"name":"...", "phone":"...", "email":"...", "password":"...", "role":"usuario"}`
- **Debe salir**: `201 Created` → objeto con `id`, `name`, `email`, `role`, `created_at` — **sin** `password_hash` (nunca debe aparecer en la respuesta).
- Si sale `400` "El correo ya está registrado": usa un email distinto, ya existe en Supabase.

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
- **Debe salir**: `201 Created` → el reporte creado, con `id` nuevo y `reporter_id` igual al `id` del usuario logueado.
- Si sale `400` "null value in column zone_id": falta crear una zona real en Supabase y usar su `id` (ver sección siguiente).
- Si sale `403`: el usuario logueado no tiene `role: "usuario"` (quizás iniciaste sesión con una cuenta de administrador).

### 8. Cambiar estado SIN ser administrador
- **Método / URL**: `PATCH http://localhost:4000/api/reports/<id>/status`
- **Header**: `Authorization: Bearer <token de un usuario con role=usuario>`
- **Debe salir**: `403 Forbidden` → `{"message":"No tienes permiso para esta acción"}`

### 9. Cambiar estado SIENDO administrador
- Registra/loguea una cuenta con `"role":"administrador"` (paso 2 y 3), usa ese token.
- **Método / URL**: `PATCH http://localhost:4000/api/reports/<id>/status`
- **Body**: `{"status":"En proceso"}`
- **Debe salir**: `200 OK` → el reporte con el `status` actualizado.

---

## Si el paso 7 falla por falta de zona

Ejecuta esto una sola vez en el SQL Editor de Supabase para tener datos de prueba:
```sql
insert into district (name) values ('Ate') returning id;
-- copia el id que devuelve y úsalo abajo
insert into zone (district_id, name) values ('<id-del-distrito>', 'Ate Centro') returning id;
-- ese id es el zone_id que usas en el paso 7
```

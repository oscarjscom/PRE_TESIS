# Para Oscar: lo que se añadió al backend

**Para:** Oscar · **De:** Rony · **Fecha:** 2 de diciembre de 2026 · **Última versión:** rama `main`

Este archivo reemplaza al anterior (el del aviso "visto", que ya está conectado). Resume **qué se añadió a la API desde que conectaste lo de derivación, lugares cercanos y análisis de foto** y qué te toca hacer del lado del front. El detalle de cada ruta está en [`README.md`](README.md), sección 6, y en la colección Bruno (`api/tests/bruno/`).

---

## 1. Cómo traerlo sin complicar el pull

- **Los commits que te faltan por traer no tocan nada de `web/`** (`82b1676`, `0971b39` y los siguientes; ya verifiqué que tienen 0 archivos del front). Solo tocan `api/`, `README.md`, `IDEAS-PENDIENTES.md`, `PROYECTO.md` y `OPCIONES-IA.md`. Un `git pull` no te debería dar conflictos con tu trabajo del front.
- Si tienes cambios sin commitear, haz primero `git add -A && git commit` (o `git stash`) y después `git pull`. Si por lo que sea aparece un conflicto en `README.md`, **quédate con las dos partes**: tú agregas texto en la sección 10 y yo en la 6 y en la lista de migraciones.
- **Para que se vea en línea hay que volver a publicar la API** (y la web si cambias algo del front) desde el último commit. Con tu cuenta de Vercel, como hiciste con `28b045b`.
- Comprobación de que la API publicada ya es la nueva (debe responder `401`, no `404`):

```powershell
curl.exe -s -o NUL -w "%{http_code}" -X POST https://fixmycity-api.vercel.app/api/reports/clasificar
```

## 2. Qué se añadió

| Qué | Para qué sirve | Ruta o campo |
|---|---|---|
| **Clasificador en el servidor** | La categoría, la urgencia, el razonamiento y los criterios los decide la API a partir de la descripción (las mismas reglas que tenías en `classify.ts`). Lo que mande el front como `ai_category`, `ai_urgency`, `current_urgency` o `reasoning` **se ignora**. | `POST /api/reports` |
| **Vista previa de la clasificación** | Para el "La categoría que se sugiere…" mientras el vecino escribe. Aplica lo mismo que al crear. | `POST /api/reports/clasificar` (vecino) |
| **Criterios de urgencia guardados** | Cada reporte trae `criterios` (`riesgo`, `sensible`, `via`, `magnitud`). Hoy el panel muestra "0 de 4" al recargar porque el front deja `criteria: []`. | campo `criterios` |
| **Descartar, restaurar y eliminar** | Separar un reporte mal hecho, repetido o fuera del distrito. Descartar **no borra**; eliminar sí, pero solo un reporte ya descartado. | `PATCH /api/reports/:id/descartar`, `PATCH /:id/restaurar`, `DELETE /api/reports/:id` (administrador) |
| **Fuera del distrito** | Los reportes que el GPS ubica fuera de Ate dejan de verse en lo público. | `verificacion_ubicacion: "fuera_jurisdiccion"` |
| **Vencido automático** | Los reportes pasan solos a "Vencido" al superar el plazo de su categoría (Configuración). Deja una nota "Plazo de atención superado". | sin cambios en el front |
| **Avisos por correo** | Urgencia alta, resumen diario de vencidos y resumen semanal, según los interruptores de Configuración. | sin cambios en el front |
| **Paginación** | `GET /api/reports?limite=24&pagina=2` (con filtros `estado`, `categoria`, `q`); el total va en los encabezados `X-Total-Count` y `X-Total-Pages`. **Opcional**: sin `limite` todo sigue igual. | `GET /api/reports` |
| **Cambiar contraseña** | Con la sesión abierta; cierra las demás sesiones y devuelve tokens nuevos (hay que guardarlos). | `PATCH /api/auth/password` |
| **Cuentas: ver y desactivar** | El personal lista las cuentas y las desactiva o reactiva (no se borran). | `GET /api/users`, `PATCH /api/users/:id/estado` |
| **CI en GitHub** | En cada push corre las pruebas de la API y la compilación de la web; además un ping cada 3 días evita que Supabase se pause. | `.github/workflows/` |
| **Colección Bruno** | Requests de todas las rutas nuevas, más Settings y Avisos. | `api/tests/bruno/` |

Pruebas de la API: **201** (`npm test` dentro de `api/`).

Además, tras una revisión completa de la API: ahora **cada cliente cuenta aparte en los límites de uso** (antes, detrás de Vercel, todos compartían los 20 inicios de sesión cada 15 minutos) y **un error de programación ya no muestra su mensaje** al cliente (responde `500 Error interno del servidor`). Los flujos están dibujados en [`README.md`](README.md), sección 11.

## 3. Lo que te toca en el front (en orden de importancia)

1. **Mandar el token en `GET /api/reports` y `GET /api/reports/:id`** (importante). Hoy el front los pide sin token y con la API nueva eso provoca dos cosas:
   - Un vecino **deja de ver en "Mis reportes"** los suyos que quedaron fuera del distrito o fueron descartados (los ve solo si manda su token).
   - El personal **pierde `nota_derivacion`** al recargar (la API solo la entrega con token de administrador).
   - La lista se puede pedir con token cuando hay sesión; sin sesión sigue siendo pública.
2. **Usar `criterios`** en `mapApiReport` (`criteria: r.criterios`) para que el bloque de IA muestre los criterios reales después de recargar.
3. **Vista previa con `POST /api/reports/clasificar`** en vez de `classifyReport` del navegador (opcional; lo que ya manda el formulario sigue funcionando porque la API ignora lo que sobra).
4. **Botones de Descartar, Restaurar y Eliminar** en el expediente (solo personal). Para listar los descartados: `GET /api/reports?descartados=solo` con token de administrador. Los motivos son `fuera_de_distrito`, `invalido`, `duplicado`, `prueba` y `otro`; la nota es solo para el personal.
5. **Perfil:** formulario "Cambiar contraseña" (`PATCH /api/auth/password`); la respuesta trae `token` y `refreshToken` nuevos que hay que guardar, porque las demás sesiones quedan cerradas.
6. **Configuración:** sección "Cuentas" con `GET /api/users` y un interruptor Activa/Desactivada (`PATCH /api/users/:id/estado`, body `{ "activo": false }`). Una cuenta desactivada recibe `403` al entrar y `401` si usa un token viejo: conviene mostrar el mensaje que trae la API.
7. **Paginación** (opcional, cuando haya miles de reportes): pedir la bandeja por páginas con `limite` y `pagina`.
8. **Avisos por correo, vencido automático y CI: nada que hacer.**

## 4. Cambios de comportamiento que pueden sorprender

- `category` en `POST /api/reports` ya no es obligatoria ni decide: es solo una pista si el texto no da pistas.
- Con `ai_classify` apagado, la categoría es la que indica el vecino y `ai_category` queda `null`. Con `ai_priority` apagado, la urgencia es `Media` y no hay sugerencia.
- Los reportes descartados desaparecen de las listas, del mapa, de los posibles duplicados y de los vencidos para todos, menos el dueño y el personal.
- Eliminar un reporte **no se puede deshacer** (borra historial, correcciones, criterios y la foto). En la demostración, no mostrarlo.

## 5. Base de datos (Supabase)

| Migración | Estado |
|---|---|
| `20261201000000_derivacion_y_lugares.sql` | Aplicada en producción |
| `20261201020000_clasificador_y_descarte.sql` | Aplicada en producción |
| `20261202000000_alertas_por_correo.sql` | Aplicada en producción |
| `20261202010000_cuentas_activas.sql` | Aplicada en producción |

Las 9 migraciones están aplicadas, así que no te toca nada en la base. Para los avisos por correo hace falta además `BREVO_API_KEY` y `EMAIL_FROM` en Vercel (ya los usa el correo de recuperación de contraseña) y, opcionalmente, `ALERTAS_DESTINATARIOS` con los correos del personal. Sin destinatarios reales, no sale ningún correo. La lista completa de variables está en [`VERCEL-VARIABLES.md`](VERCEL-VARIABLES.md).

## 6. Dónde está cada cosa

- **Rutas, campos y errores:** [`README.md`](README.md), sección 6.
- **Probar a mano:** colección Bruno en `api/tests/bruno/` (corre antes `Auth/Login` y `Auth/Login Administrador`).
- **Ideas y decisiones:** [`IDEAS-PENDIENTES.md`](IDEAS-PENDIENTES.md) (puntos 10, 11 y 12).
- **Opciones para la IA:** [`OPCIONES-IA.md`](OPCIONES-IA.md), para que lo conversemos.

> Nota: el CI (`.github/workflows/ci.yml`) corre solo en cada push a `main`. Si un commit tuyo sale con una cruz roja en GitHub, mira la pestaña *Actions*: casi siempre es un error de tipos del front o una prueba de la API.

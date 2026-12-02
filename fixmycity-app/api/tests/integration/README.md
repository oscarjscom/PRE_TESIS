# Pruebas automatizadas (Vitest + Supertest)

Pruebas de integración reales contra la API (sin levantar el servidor: usan
`app` directo, con Supertest) y contra un stack de Supabase **local** (CLI +
Docker) que vive solo en tu máquina — nunca el proyecto real de Supabase, ni
nada en internet. RENIEC y la geocodificación (servicios de terceros) se
simulan en `setup.js`, nunca se llaman de verdad.

## Primera vez

```sh
cd fixmycity-app/api
npm run test:db:start
```

La primera vez baja ~5 imágenes de Docker (unos minutos); las siguientes es
cuestión de segundos. Al terminar imprime algo como:

```json
{"API_URL":"http://127.0.0.1:54321","SERVICE_ROLE_KEY":"eyJ..."}
```

Copia `api/.env.test.example` a `api/.env.test` (ese sí está en
`.gitignore`) — ya trae esos mismos valores de demo, iguales en cualquier
máquina porque el stack local siempre usa las mismas claves fijas.

## Correr las pruebas

```sh
npm test
```

Antes de cada corrida (`globalSetup`) se **borra todo** lo que haya en ese
stack local y se vuelve a dejar solo lo mínimo (una zona de Ate y una cuenta
administradora). Es seguro porque es un contenedor Docker aparte, no tu base
de datos real — tu `.env` normal sigue intacto y apuntando a Supabase de verdad.

Cuando termines por el día, para no dejar contenedores corriendo de más:

```sh
npm run test:db:stop
```

## Qué cubre cada archivo (201 pruebas)

| Archivo | Qué prueba |
|---|---|
| `auth.test.js` | Registro (con y sin DNI), login, refresh rotativo, logout, recuperación de contraseña, cargo y verificación de identidad |
| `cuentas.test.js` | Cambiar contraseña, listar cuentas, desactivar y reactivar (sesiones cerradas, token viejo, el personal no se desactiva solo) |
| `reports.test.js` | Crear, listar y leer reportes, estados, notas, corrección de clasificación, "visto", permisos por rol y datos internos |
| `clasificador.test.js` | Las reglas de texto: categoría, 4 criterios, urgencia, interruptores de Configuración y vista previa |
| `lugares.test.js`, `nearby-places.test.js` | Lugares cercanos (OpenStreetMap simulado) y cuándo suben la urgencia |
| `derivacion.test.js` | Entidad sugerida, derivación y nota solo para el personal |
| `descarte.test.js` | Descartar, restaurar, eliminar y quién ve cada reporte |
| `vencimiento.test.js` | Marcado automático de "Vencido" por plazo, una sola vez por reporte |
| `alertas.test.js`, `probar-avisos.test.js` | Correos al personal: urgencia alta, vencidos y resumen semanal (con envío simulado) |
| `paginacion.test.js` | `limite`, `pagina`, filtros, encabezados `X-Total-*` y páginas fuera de rango |
| `duplicates.test.js` | Posibles duplicados (informativo) |
| `vision.test.js` | `analizar-foto` con el modelo simulado y modo no disponible |
| `settings.test.js`, `avisos.test.js` | Configuración del panel y avisos de FixMyCity |
| `seguridad-base.test.js` | Manejo de errores (un bug da 500 sin filtrar mensajes, errores de la base) y proxy de Vercel (`trust proxy`) |
| `schema.test.js` | `db/schema.sql` al día con las migraciones |

Los límites de uso (`rate-limit`) se desactivan en las pruebas (`NODE_ENV=test`); lo que sí se prueba es su configuración de proxy.

## Si cambias el esquema

La fuente de verdad son las migraciones de `api/supabase/migrations/`. Después de agregar una:

```sh
npm run schema:generar       # reescribe db/schema.sql con todas las migraciones juntas
supabase stop && supabase start   # reconstruye el stack local con la migración nueva
```

`schema.test.js` y el CI fallan si olvidas el primer paso.

## Si algo falla

- `Falta SUPABASE_URL en api/.env.test`: falta el paso de copiar `.env.test.example`.
- Error de conexión / `ECONNREFUSED 127.0.0.1:54321`: el stack local no está
  corriendo — `npm run test:db:start` (o `npm run test:db:status` para ver
  si sigue vivo).
- Si cambias `api/supabase/migrations/*.sql`, hay que reconstruir el stack:
  `supabase stop` y `supabase start` de nuevo (aplica las migraciones desde cero).
  `db/schema.sql` ya no se edita a mano: se genera (ver arriba).
- Si Docker Desktop se cerró, aparece `ECONNREFUSED 127.0.0.1:54321` aunque
  `supabase status` diga que existe: abre Docker Desktop, espera a que arranque
  y vuelve a correr `npm run test:db:start`.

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

## Si algo falla

- `Falta SUPABASE_URL en api/.env.test`: falta el paso de copiar `.env.test.example`.
- Error de conexión / `ECONNREFUSED 127.0.0.1:54321`: el stack local no está
  corriendo — `npm run test:db:start` (o `npm run test:db:status` para ver
  si sigue vivo).
- Si cambias `api/supabase/migrations/*.sql` (o `db/schema.sql`, y lo
  replicas ahí), hay que reconstruir el stack: `supabase stop` y
  `supabase start` de nuevo (aplica las migraciones desde cero).

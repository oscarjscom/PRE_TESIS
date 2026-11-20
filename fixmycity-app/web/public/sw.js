// Service worker de FixMyCity (app instalable). Solo guarda en el celular lo "estático"
// (código de la web, imágenes, fuentes e íconos) para que abra rápido. Los datos de la API
// (reportes, sesión, etc.) NUNCA se guardan aquí: siempre se piden en vivo al backend, así
// que la app y la web muestran siempre la misma información.

const VERSION = "fmc-v1";
const ESTATICOS = `${VERSION}-estaticos`;
const PAGINAS = `${VERSION}-paginas`;

// Página que se muestra si no hay internet y la pantalla no estaba guardada.
const SIN_CONEXION = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión — FixMyCity</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#141311;color:#f3f1ed;
font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px;text-align:center}
img{width:96px;height:96px;border-radius:22px}h1{font-size:26px;margin:20px 0 8px}
p{color:rgba(243,241,237,.65);max-width:320px;line-height:1.5;margin:0 auto}
button{margin-top:24px;border:2px solid #1c1a17;background:#ffc21a;color:#1c1a17;font-weight:700;
font-size:15px;padding:12px 22px;border-radius:12px;box-shadow:3px 3px 0 rgba(243,241,237,.85)}</style></head>
<body><main><img src="/iconos/icon-192.png" alt=""><h1>Estás sin conexión</h1>
<p>Revisa tu internet. Cuando vuelva la señal, toca el botón y seguimos donde estabas.</p>
<button onclick="location.reload()">Reintentar</button></main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(ESTATICOS)
      .then((c) => c.addAll(["/iconos/icon-192.png", "/iconos/icon-512.png"]))
      .then(() => self.skipWaiting()),
  );
});

// Al activar una versión nueva se borran los cachés viejos.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const esEstatico = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/images/") ||
  url.pathname.startsWith("/fonts/") ||
  url.pathname.startsWith("/iconos/");

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Solo lo de nuestra propia web: la API, los mapas y Google Fonts van directo a internet.
  if (url.origin !== self.location.origin) return;

  // Pantallas: primero internet (siempre lo más nuevo); sin señal, la última guardada.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          if (resp.ok) {
            const copia = resp.clone();
            caches.open(PAGINAS).then((c) => c.put(request, copia));
          }
          return resp;
        })
        .catch(async () => {
          const guardada = await caches.match(request);
          return (
            guardada ||
            new Response(SIN_CONEXION, { headers: { "Content-Type": "text/html; charset=utf-8" } })
          );
        }),
    );
    return;
  }

  // Código, imágenes e íconos: del celular si ya están; si no, de internet y se guardan.
  if (esEstatico(url)) {
    event.respondWith(
      caches.match(request).then(
        (guardado) =>
          guardado ||
          fetch(request).then((resp) => {
            if (resp.ok) {
              const copia = resp.clone();
              caches.open(ESTATICOS).then((c) => c.put(request, copia));
            }
            return resp;
          }),
      ),
    );
  }
});

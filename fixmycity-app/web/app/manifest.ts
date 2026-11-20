import type { MetadataRoute } from "next";

// Manifiesto de la app instalable (PWA): con esto el celular ofrece "Instalar FixMyCity" y
// la abre a pantalla completa, con su ícono, como una app más. Es la misma web: usa la
// misma API y los mismos datos.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FixMyCity Ate — Reportes ciudadanos",
    short_name: "FixMyCity",
    description: "Reporta baches, veredas, basura y alumbrado en Ate, y sigue tu expediente.",
    lang: "es-PE",
    id: "/",
    // La app instalada arranca marcada como app: así se le sirve la versión del celular.
    start_url: "/?origen=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#141311",
    theme_color: "#141311",
    categories: ["utilities", "government"],
    icons: [
      { src: "/iconos/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/iconos/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/iconos/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Reportar un problema", short_name: "Reportar", url: "/ciudadano" },
      { name: "Mis reportes", url: "/mis-reportes" },
    ],
  };
}

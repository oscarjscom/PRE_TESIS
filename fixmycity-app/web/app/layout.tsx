import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { TEMA_INICIAL } from "@/components/ThemeToggle";
import { RegistrarPWA } from "@/components/pwa";
import { INTRO_INICIAL } from "@/components/IntroMovil";
import { MODO_APP_INICIAL } from "@/components/movil/modo-app";
import "./globals.css";

// Tipografías: Inter para texto, Plus Jakarta Sans para títulos, Bungee (letra de bloque)
// y Permanent Marker (plumón) para la portada (ver --font-sans y
// --font-display en globals.css). Se piden a Google Fonts al cargar la página.
const FUENTES =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Bungee&family=Permanent+Marker&display=swap";

export const metadata: Metadata = {
  title: "FixMyCity Ate — Reportes ciudadanos",
  description:
    "Plataforma de reportes ciudadanos de la Municipalidad de Ate, Lima: reporta baches, veredas dañadas, basura y alumbrado con seguimiento.",
  authors: [{ name: "FixMyCity Ate" }],
  openGraph: {
    title: "FixMyCity Ate — Reportes ciudadanos",
    description: "Cada aviso vecinal se convierte en un expediente oficial con seguimiento.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  // App instalable: nombre e ícono al agregarla a la pantalla de inicio del iPhone.
  appleWebApp: { capable: true, title: "FixMyCity", statusBarStyle: "black-translucent" },
  icons: { apple: "/iconos/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#141311",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" data-theme="claro" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FUENTES} />
        <script dangerouslySetInnerHTML={{ __html: TEMA_INICIAL }} />
        <script dangerouslySetInnerHTML={{ __html: MODO_APP_INICIAL }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_INICIAL }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <RegistrarPWA />
      </body>
    </html>
  );
}

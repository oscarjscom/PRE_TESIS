import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "./providers";
import { TEMA_INICIAL } from "@/components/ThemeToggle";
import "./globals.css";

// next/font sirve las tipografías desde la propia app: sin peticiones a Google al cargar.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["600", "700", "800"],
  display: "swap",
});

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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es-PE"
      data-theme="claro"
      className={`${inter.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA_INICIAL }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

import type { ReactNode } from "react";

export const metadata = {
  title: "FixMyCity",
  description: "Reportes ciudadanos para municipalidades de Perú",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

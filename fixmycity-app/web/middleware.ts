import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_APP, ORIGEN_APP } from "@/components/movil/modo-app";

// APP DEL CELULAR: solo cuando FixMyCity está instalada y se abre desde su ícono se sirve la
// copia de la pantalla que está en app/movil/..., sin cambiar la dirección (sigue viendo
// /ciudadano, /mis-reportes, etc.). En el navegador (celular o computadora) se ve la web.
// Cómo se sabe que es la app: ver components/movil/modo-app.ts (cookie "fmc-app").

const UN_ANIO = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const prueba = searchParams.get("probar-app");
  const conCookie = request.cookies.get(COOKIE_APP)?.value === "1";
  const esApp =
    prueba === "0" ? false : conCookie || searchParams.get("origen") === ORIGEN_APP || prueba === "1";

  if (!esApp) {
    const respuesta = NextResponse.next();
    if (conCookie) respuesta.cookies.delete(COOKIE_APP);
    return respuesta;
  }

  const url = request.nextUrl.clone();
  url.pathname = url.pathname === "/" ? "/movil" : `/movil${url.pathname}`;
  const respuesta = NextResponse.rewrite(url);
  if (!conCookie) {
    respuesta.cookies.set(COOKIE_APP, "1", { path: "/", maxAge: UN_ANIO, sameSite: "lax" });
  }
  return respuesta;
}

// Solo las pantallas del vecino que tienen copia para el celular. El panel municipal, la API,
// las imágenes y el código no pasan por aquí.
export const config = {
  matcher: [
    "/",
    "/ciudadano",
    "/mapa",
    "/mis-reportes",
    "/reporte/:path*",
    "/perfil",
    "/notificaciones",
    "/login",
    "/registro",
    "/olvide-contrasena",
    "/restablecer-contrasena",
  ],
};

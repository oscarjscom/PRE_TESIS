"use client";

import { useAuth } from "./auth";
import { useReports } from "./reports-store";

/**
 * Acceso a las vistas del personal. Exige siempre una cuenta real con rol
 * "administrador" — no existe un modo demostración para el panel municipal,
 * ni siquiera sin conexión a la API (eso sería una puerta trasera).
 */
export function useMunicipalAccess() {
  const { isAdmin, ready, logout } = useAuth();
  const { mode } = useReports();

  return {
    checking: !ready || mode === "cargando",
    allowed: isAdmin,
    exit: logout,
  };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./auth";
import { useReports } from "./reports-store";

const DEMO_KEY = "fmc-municipal-demo";

/**
 * Acceso a las vistas del personal. Con la API conectada exige una cuenta con rol
 * "administrador"; sin conexión permite entrar en modo demostración.
 */
export function useMunicipalAccess() {
  const { isAdmin, ready, logout } = useAuth();
  const { mode } = useReports();
  const [demo, setDemo] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      setDemo(window.sessionStorage.getItem(DEMO_KEY) === "1");
    } catch {
      setDemo(false);
    }
    setChecked(true);
  }, []);

  const enterDemo = useCallback(() => {
    try {
      window.sessionStorage.setItem(DEMO_KEY, "1");
    } catch {
      // Sin almacenamiento: el acceso de demostración dura hasta recargar.
    }
    setDemo(true);
  }, []);

  const exit = useCallback(() => {
    try {
      window.sessionStorage.removeItem(DEMO_KEY);
    } catch {
      // Nada que limpiar.
    }
    setDemo(false);
    if (isAdmin) logout();
  }, [isAdmin, logout]);

  const demoAllowed = mode === "demo" && demo;

  return {
    checking: !ready || !checked || mode === "cargando",
    allowed: isAdmin || demoAllowed,
    isDemo: !isAdmin && demoAllowed,
    enterDemo,
    exit,
  };
}

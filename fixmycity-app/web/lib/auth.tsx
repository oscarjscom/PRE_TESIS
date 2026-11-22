"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError, type ApiRole, type ApiUser } from "./api";

const STORAGE_KEY = "fmc-sesion";
const DAY_MS = 24 * 60 * 60 * 1000;

interface Session {
  token: string;
  /** Ausente en sesiones guardadas antes de que existieran los refresh tokens. */
  refreshToken?: string;
  user: ApiUser;
}

interface RegisterInput {
  name: string;
  phone?: string;
  email: string;
  password: string;
  dni?: string;
}

interface AuthState {
  session: Session | null;
  /** Falso mientras se lee la sesión guardada en el navegador. */
  ready: boolean;
  isVecino: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, requiredRole?: ApiRole) => Promise<ApiUser>;
  register: (input: RegisterInput) => Promise<ApiUser>;
  logout: () => void;
  verificarIdentidad: (dni: string) => Promise<ApiUser>;
  /** Guarda el cargo del personal municipal y actualiza la sesión con el usuario devuelto. */
  guardarCargo: (cargo: string) => Promise<ApiUser>;
}

const AuthContext = createContext<AuthState | null>(null);

/** Revisa la fecha de vencimiento del JWT sin validarlo (eso lo hace la API). */
function tokenIsCurrent(token: string, marginMs = 0) {
  try {
    const part = token.split(".")[1];
    if (!part) return false;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp !== "number" || payload.exp * 1000 > Date.now() + marginMs;
  } catch {
    return false;
  }
}

function readSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (!parsed.token || !parsed.user) return null;
    return { token: parsed.token, refreshToken: parsed.refreshToken, user: parsed.user };
  } catch {
    return null;
  }
}

function writeSession(session: Session | null) {
  try {
    if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin almacenamiento disponible: la sesión dura solo mientras la pestaña esté abierta.
  }
}

const ROLE_MESSAGES: Record<ApiRole, string> = {
  administrador: "Esta cuenta no tiene acceso al panel municipal.",
  usuario: "Esta cuenta es institucional. Para reportar, usa una cuenta de vecino.",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let vivo = true;
    async function restore() {
      let stored = readSession();
      // Con un refresh token, un access token vencido (o a punto de vencer: menos de un día)
      // no cierra la sesión: se renueva en silencio. Sin él, o si falla, hay que volver a entrar.
      if (stored && !tokenIsCurrent(stored.token, DAY_MS)) {
        const expired = !tokenIsCurrent(stored.token);
        try {
          if (!stored.refreshToken) throw new Error("sin refresh token");
          const renewed = await api.refresh(stored.refreshToken);
          stored = { token: renewed.token, refreshToken: renewed.refreshToken, user: renewed.user };
        } catch {
          if (expired) stored = null;
        }
      }
      writeSession(stored);
      if (!vivo) return;
      setSession(stored);
      setReady(true);
    }
    void restore();
    return () => {
      vivo = false;
    };
  }, []);

  const logout = useCallback(() => {
    // Se revoca en el servidor sin esperar la respuesta: cerrar sesión no debe depender de la red.
    const refreshToken = readSession()?.refreshToken;
    if (refreshToken) void api.logout(refreshToken).catch(() => undefined);
    writeSession(null);
    setSession(null);
  }, []);

  const login = useCallback(async (email: string, password: string, requiredRole?: ApiRole) => {
    const result = await api.login({ email: email.trim(), password });
    if (requiredRole && result.user.role !== requiredRole) {
      throw new ApiError(403, ROLE_MESSAGES[requiredRole]);
    }
    const next = { token: result.token, refreshToken: result.refreshToken, user: result.user };
    writeSession(next);
    setSession(next);
    return result.user;
  }, []);

  const register = useCallback(
    async (input: RegisterInput) => {
      await api.register({
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password,
        ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
        ...(input.dni?.trim() ? { dni: input.dni.trim() } : {}),
      });
      return login(input.email, input.password);
    },
    [login],
  );

  const verificarIdentidad = useCallback(
    async (dni: string) => {
      if (!session) throw new ApiError(401, "Inicia sesión para verificar tu identidad.");
      const user = await api.verificarIdentidad(dni.trim(), session.token);
      const next = { ...session, user };
      writeSession(next);
      setSession(next);
      return user;
    },
    [session],
  );

  const guardarCargo = useCallback(
    async (cargo: string) => {
      if (!session) throw new ApiError(401, "Inicia sesión para guardar tu cargo.");
      const user = await api.updateCargo(cargo.trim(), session.token);
      const next = { ...session, user };
      writeSession(next);
      setSession(next);
      return user;
    },
    [session],
  );

  const value = useMemo<AuthState>(
    () => ({
      session,
      ready,
      isVecino: session?.user.role === "usuario",
      isAdmin: session?.user.role === "administrador",
      login,
      register,
      logout,
      verificarIdentidad,
      guardarCargo,
    }),
    [session, ready, login, register, logout, verificarIdentidad, guardarCargo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}

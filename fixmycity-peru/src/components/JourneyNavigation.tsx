import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  MapPinned,
  Settings2,
  ShieldAlert,
  ChartNoAxesCombined,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type PublicDestination = "/" | "/ciudadano" | "/perfil" | "/reportes" | "/notificaciones";
type MunicipalDestination = "/municipalidad" | "/cola-prioridad" | "/analiticas" | "/configuracion";

interface JourneyItem {
  to: PublicDestination | MunicipalDestination;
  label: string;
  icon: LucideIcon;
}

const publicItems: JourneyItem[] = [
  { to: "/ciudadano", label: "Reportar", icon: FilePlus2 },
  { to: "/perfil", label: "Seguimiento", icon: ClipboardList },
  { to: "/reportes", label: "Mapa", icon: MapPinned },
  { to: "/notificaciones", label: "Actividad", icon: Bell },
];

const municipalItems: JourneyItem[] = [
  { to: "/municipalidad", label: "Panel", icon: LayoutDashboard },
  { to: "/cola-prioridad", label: "Prioridad", icon: ShieldAlert },
  { to: "/analiticas", label: "Métricas", icon: ChartNoAxesCombined },
  { to: "/configuracion", label: "Ajustes", icon: Settings2 },
];

export function JourneyNavigation({ audience = "public" }: { audience?: "public" | "municipal" }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const items = audience === "public" ? publicItems : municipalItems;

  return (
    <nav
      aria-label={audience === "public" ? "Navegación vecinal" : "Navegación municipal"}
      className={`fmc-journey-nav fmc-journey-nav--${audience}`}
    >
      <ul>
        {items.map(({ to, label, icon: Icon }) => {
          const isCurrent =
            pathname === to || (to === "/perfil" && pathname.startsWith("/reporte/"));

          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={isCurrent ? "page" : undefined}
                className="fmc-journey-link"
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

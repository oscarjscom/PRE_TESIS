import {
  CircleHelp,
  Construction,
  Droplets,
  Footprints,
  Lightbulb,
  Milestone,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { ReportCategory } from "./reports";

/** Ícono y texto de ayuda de cada categoría, para mostrarlas igual en toda la app. */
export const CATEGORIAS: Record<ReportCategory, { icon: LucideIcon; plural: string; ejemplo: string }> = {
  Bache: { icon: Construction, plural: "Baches", ejemplo: "Huecos y hundimientos en la pista." },
  Vereda: { icon: Footprints, plural: "Veredas", ejemplo: "Losetas rotas o levantadas." },
  Escalón: { icon: Milestone, plural: "Escaleras", ejemplo: "Gradas y peldaños en mal estado." },
  Alumbrado: { icon: Lightbulb, plural: "Alumbrado", ejemplo: "Postes apagados o intermitentes." },
  Basura: { icon: Trash2, plural: "Limpieza", ejemplo: "Basura o desmonte acumulado." },
  "Fuga de agua": { icon: Droplets, plural: "Fugas de agua", ejemplo: "Tuberías rotas en la vía." },
  Otro: { icon: CircleHelp, plural: "Otros", ejemplo: "Cualquier otro problema de la vía." },
};

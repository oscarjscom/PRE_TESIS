import type { Metadata } from "next";
import { LoginView } from "@/components/views/LoginView";

export const metadata: Metadata = {
  title: "Iniciar sesión — FixMyCity Ate",
  description: "Ingresa con tu cuenta de vecino o con tu cuenta institucional.",
};

export default function LoginPage() {
  return <LoginView />;
}

"use client";

import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthProvider } from "@/lib/auth";
import { ReportsProvider } from "@/lib/reports-store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ReportsProvider>
        {children}
        <ThemeToggle />
      </ReportsProvider>
    </AuthProvider>
  );
}

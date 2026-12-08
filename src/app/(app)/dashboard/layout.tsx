import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requirePageUser } from "@/lib/auth/current-user";
import { getOwnPracticeSummary } from "@/lib/services/professional.service";

export const instant = false;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Dashboard",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const practice = user.role === "PROFESSIONAL" ? await getOwnPracticeSummary(user.id) : null;

  return (
    <main id="main">
      <DashboardShell
        user={{ name: user.name, email: user.email, role: user.role }}
        professionalStatus={practice?.status ?? null}
      >
        {children}
      </DashboardShell>
    </main>
  );
}

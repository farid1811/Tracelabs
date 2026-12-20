import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { PlanProvider } from "@/components/app/plan";
import { getSession } from "@/lib/data/session";

export const metadata = { title: "Backoffice", robots: { index: false } };
// halaman berbasis sesi: render di server per request (tidak di-prerender)
export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  return (
    <PlanProvider value={{ plan: s.plan, mode: s.business.mode, demo: s.mode === "demo", businessName: s.business.name, businessId: s.business.id }}>
      <AppShell userName={s.user.name}>{children}</AppShell>
    </PlanProvider>
  );
}

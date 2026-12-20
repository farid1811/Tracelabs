import { redirect } from "next/navigation";
import { PlanProvider } from "@/components/app/plan";
import { getSession } from "@/lib/data/session";
import { PosScreen } from "./PosScreen";

export const metadata = { title: "Kasir", robots: { index: false } };
export const instant = false;

export default async function PosPage() {
  const s = await getSession();
  if (!s) redirect("/login");
  return (
    <PlanProvider value={{ plan: s.plan, mode: s.business.mode, demo: s.mode === "demo", businessName: s.business.name }}>
      <PosScreen />
    </PlanProvider>
  );
}

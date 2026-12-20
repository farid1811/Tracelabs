import { redirect } from "next/navigation";
import { PlanProvider } from "@/components/app/plan";
import { getSession } from "@/lib/data/session";
import { KdsBoard } from "./KdsBoard";

export const metadata = { title: "Dapur (KDS)", robots: { index: false } };
export const instant = false;

export default async function KdsPage() {
  const s = await getSession();
  if (!s) redirect("/login");
  const outlets = (await s.store.list("outlets")).filter((o) => !o.is_warehouse).map((o) => ({ id: o.id, name: o.name }));
  return (
    <PlanProvider value={{ plan: s.plan, mode: s.business.mode, demo: s.mode === "demo", businessName: s.business.name }}>
      <KdsBoard outlets={outlets} />
    </PlanProvider>
  );
}

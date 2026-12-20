import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase/server";
import { OnboardingForm } from "./OnboardingForm";

export const instant = false;

export default async function OnboardingPage() {
  await connection();
  if (isSupabaseConfigured()) {
    const { data } = await (await supabaseServer()).auth.getUser();
    if (!data.user) redirect("/login?tab=daftar");
  }
  return <OnboardingForm />;
}

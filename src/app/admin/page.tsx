import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import { AdminPanel } from "./AdminPanel";

export const metadata = { title: "Admin", robots: { index: false } };
export const instant = false;

export default async function AdminPage() {
  const a = await getAdmin();
  if (!a) notFound();
  return (
    <main className="min-h-screen bg-pos-bg p-4 text-pos-ink sm:p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold">Super Admin</h1>
        <p className="text-sm text-pos-muted">Masuk sebagai {a.email}</p>
        <AdminPanel />
      </div>
    </main>
  );
}

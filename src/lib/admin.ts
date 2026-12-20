import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { HttpError } from "./api";
import { seedDemoHistory } from "./data/demo-history";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "./data/demo-ids";
import { seedDemo } from "./data/demo-seed";
import type { Db } from "./data/memory";
import { isSuperAdminEmail } from "./super-admin";
import { isSupabaseConfigured, supabaseServer } from "./supabase/server";


/** Super admin = login Supabase + email ada di SUPER_ADMIN_EMAILS. Database juga mengecek tabel platform_admins di setiap RPC. */
export async function getAdmin() {
  await connection(); // selalu per request, jangan pernah di-prerender
  if (!isSupabaseConfigured()) return null;
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  return email && isSuperAdminEmail(email) ? { sb, email } : null;
}

export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) throw new HttpError(404, "Halaman tidak ditemukan.", "NOT_FOUND");
  return a;
}

const DUMMY = [
  { business: DEMO_FNB_ID, email: "demo-fnb@tracelabs.test", name: "Pemilik Kopi Senja" },
  { business: DEMO_RETAIL_ID, email: "demo-retail@tracelabs.test", name: "Pemilik Toko Maju Jaya" },
];

/** Payload RPC admin_import_dummy: data demo (F&B + Retail, riwayat 14 hari) + akun pemilik dengan sandi acak. */
export async function buildDummyPayload() {
  const db: Db = { businesses: [], rows: {} };
  seedDemo(db);
  for (const d of DUMMY) await seedDemoHistory(d.business, 14, db);
  const accounts = DUMMY.map((d) => ({ id: crypto.randomUUID(), email: d.email, name: d.name, password: `Demo-${randomBytes(9).toString("base64url")}` }));
  const owner = new Map(DUMMY.map((d, i) => [d.business, accounts[i].id]));
  for (const b of db.businesses) b.owner_id = owner.get(b.id) ?? null;
  for (const r of db.rows.users_roles ?? []) if (r.role === "owner") Object.assign(r, { user_id: owner.get(r.business_id) ?? null, name: DUMMY.find((d) => d.business === r.business_id)?.name ?? r.name });
  return { accounts, rows: { businesses: db.businesses, ...db.rows } };
}

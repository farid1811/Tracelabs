import { NextResponse, connection } from "next/server";
import { ZodError } from "zod";
import { PlanError } from "@/lib/entitlements/server";
import { getSession, type Session } from "@/lib/data/session";

export class HttpError extends Error {
  constructor(public status: number, message: string, public code = "ERROR") {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Bungkus route handler: wajib login, terjemahkan error ke respons JSON yang konsisten. */
export function withSession<A extends unknown[]>(fn: (s: Session, req: Request, ...args: A) => Promise<Response>) {
  return async (req: Request, ...args: A) => {
    await connection(); // di luar try: sinyal "jangan prerender" dari Next tidak boleh tertangkap sebagai error 500
    try {
      const s = await getSession();
      if (!s) throw new HttpError(401, "Sesi berakhir, silakan masuk lagi.", "UNAUTHENTICATED");
      return await fn(s, req, ...args);
    } catch (e) {
      return errorResponse(e);
    }
  };
}

export function errorResponse(e: unknown) {
  if (e instanceof PlanError) return json(e.body, 403);
  if (e instanceof ZodError)
    return json({ code: "VALIDATION_ERROR", message: "Data tidak valid.", issues: e.issues }, 400);
  if (e instanceof HttpError) return json({ code: e.code, message: e.message }, e.status);
  console.error(e);
  return json({ code: "SERVER_ERROR", message: "Terjadi kesalahan di server." }, 500);
}

const MANAGE_ROLES = new Set(["owner", "manager"]);

/** Izin aksi. Owner = semua; role bawaan punya set tetap; custom role memakai daftar permissions. */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  manager: ["manage", "void", "refund", "price_change", "inventory", "reports", "pos", "kds"],
  cashier: ["pos"],
  staff: ["inventory", "kds"],
};
export const ALL_PERMISSIONS = ["manage", "void", "refund", "price_change", "inventory", "reports", "pos", "kds"] as const;

export function can(user: { role: string; permissions: string[] }, perm: string) {
  if (user.role === "owner") return true;
  if (user.role === "custom") return user.permissions.includes(perm);
  return (ROLE_PERMISSIONS[user.role] ?? []).includes(perm);
}

export function assertCan(s: Session, perm: string) {
  if (!can(s.user, perm)) throw new HttpError(403, "Anda tidak punya izin untuk aksi ini.", "FORBIDDEN");
}

export const isManager = (s: Session) => MANAGE_ROLES.has(s.user.role) || can(s.user, "manage");

import { can } from "./permissions";
import { NextResponse, connection } from "next/server";
import { ZodError, z } from "zod";
import { PlanError } from "@/lib/entitlements/server";
import { getSession, type Session } from "@/lib/data/session";

// Pesan validasi bawaan Zod dalam Bahasa Indonesia (berlaku global untuk semua API Route).
z.config(z.locales.id());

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

export { ALL_PERMISSIONS, ROLE_PERMISSIONS, can } from "./permissions";

export function assertCan(s: Session, perm: string) {
  if (!can(s.user, perm)) throw new HttpError(403, "Anda tidak punya izin untuk aksi ini.", "FORBIDDEN");
}

export const isManager = (s: Session) => MANAGE_ROLES.has(s.user.role) || can(s.user, "manage");

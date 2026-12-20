import { z } from "zod";
import { HttpError, json, withSession } from "@/lib/api";
import { cookies } from "next/headers";
import { OPERATOR_COOKIE } from "@/lib/data/session";
import { operatorToken, verifyPin } from "@/lib/pin";

const schema = z.object({ pin: z.string().regex(/^\d{4,6}$/) });

/** Ganti kasir cepat via PIN (butuh online; PIN di-hash di server). */
export const POST = withSession(async (s, req) => {
  const { pin } = schema.parse(await req.json());
  const user = (await s.store.list("users_roles")).find((u) => verifyPin(pin, s.business.id, u.pin_hash));
  if (!user) throw new HttpError(401, "PIN salah.", "INVALID_PIN");
  (await cookies()).set(OPERATOR_COOKIE, operatorToken(user.id, user.pin_hash!), { httpOnly: true, sameSite: "lax", path: "/" });
  return json({ id: user.id, name: user.name, role: user.role, permissions: user.permissions });
});

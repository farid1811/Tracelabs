import { z } from "zod";
import { HttpError, json, withSession } from "@/lib/api";
import { assertFeature, assertWritable } from "@/lib/entitlements/server";
import { verifyPin } from "@/lib/pin";

const schema = z.object({ pin: z.string().regex(/^\d{4,6}$/, "PIN 4–6 digit"), outlet_id: z.string().nullable().optional() });

/** Absen masuk/pulang dengan PIN karyawan: belum ada log terbuka → masuk, ada → pulang. */
export const POST = withSession(async (s, req) => {
  assertFeature(s, "attendance");
  assertWritable(s);
  const { pin, outlet_id } = schema.parse(await req.json());
  const user = (await s.store.list("users_roles")).find((u) => verifyPin(pin, s.business.id, u.pin_hash));
  if (!user) throw new HttpError(401, "PIN salah.", "INVALID_PIN");
  const outlet = outlet_id ? await s.store.get("outlets", outlet_id) : null;
  const open = (await s.store.list("attendance_logs", { user_role_id: user.id })).find((l) => !l.clock_out);
  const now = new Date().toISOString();
  if (open) {
    await s.store.update("attendance_logs", open.id, { clock_out: now });
    return json({ name: user.name, action: "out", at: now });
  }
  await s.store.insert("attendance_logs", { user_role_id: user.id, outlet_id: outlet?.id ?? null, clock_in: now, clock_out: null });
  return json({ name: user.name, action: "in", at: now });
});

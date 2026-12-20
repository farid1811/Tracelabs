import { assertCan, json, withSession } from "@/lib/api";
import { assertWritable } from "@/lib/entitlements/server";
import { paymentConfig, paymentSettingsSchema } from "@/lib/data/payments";

export const GET = withSession(async (s) => json(await paymentConfig(s.store)));

/** Metode bayar aktif + QRIS toko (satu baris per bisnis). Rekening bank lewat /api/data/bank_accounts. */
export const PUT = withSession(async (s, req) => {
  assertWritable(s);
  assertCan(s, "manage");
  const input = paymentSettingsSchema.parse(await req.json());
  const [row] = await s.store.list("payment_settings");
  if (row) await s.store.update("payment_settings", row.id, input);
  else await s.store.insert("payment_settings", input);
  return json(await paymentConfig(s.store));
});

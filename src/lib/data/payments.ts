import { z } from "zod";
import type { PaymentConfig } from "@/lib/offline/db";
import type { Store } from "./store";
import type { PayMethod } from "./types";

export const PAY_METHODS = ["cash", "qris", "transfer", "ewallet", "card"] as const satisfies readonly PayMethod[];
export const BANKS = ["BCA", "Mandiri", "BRI", "BNI", "BSI", "CIMB Niaga", "Permata", "Danamon", "BTN", "SeaBank", "Bank Jago", "blu by BCA Digital", "Bank Neo Commerce", "OCBC", "Lainnya"] as const;
export const EWALLETS = ["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"] as const;
export const EDCS = ["EDC BCA", "EDC Mandiri", "EDC BRI", "EDC BNI"] as const;

const MAX_QRIS = 400_000; // ≈ gambar 300 KB (data URL); sama dengan batas kolom DB
export const paymentSettingsSchema = z.object({
  methods: z.array(z.enum(PAY_METHODS)).min(1, "Aktifkan minimal 1 metode bayar").max(5),
  qris_merchant: z.string().trim().max(120).nullable().optional().transform((v) => v || null),
  qris_image: z
    .string()
    .max(MAX_QRIS, "Gambar QRIS terlalu besar (maks ±300 KB)")
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, "Format gambar QRIS harus PNG/JPG/WEBP")
    .nullable()
    .optional()
    .transform((v) => v || null),
});

/** Konfigurasi pembayaran untuk kasir (ikut tersimpan offline bersama katalog). */
export async function paymentConfig(store: Store): Promise<PaymentConfig> {
  const [[settings], banks] = await Promise.all([store.list("payment_settings"), store.list("bank_accounts", { is_active: true })]);
  return {
    methods: settings?.methods?.length ? settings.methods : [...PAY_METHODS],
    banks: banks.map((b) => ({ id: b.id, bank: b.bank, account_no: b.account_no, account_name: b.account_name })),
    qris_merchant: settings?.qris_merchant ?? null,
    qris_image: settings?.qris_image ?? null,
  };
}

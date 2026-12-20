import { describe, expect, it } from "vitest";
import type { ReceiptData } from "@/lib/offline/db";
import { escposBytes, receiptText, waLink } from "./receipt";

const r: ReceiptData = {
  number: "A1B2C3", outletName: "Kopi Senja", outletAddress: "Jl. Kemang", cashier: "Ani", table: "Meja 2", customer: null,
  lines: [{ name: "Es Kopi Susu Senja Reguler Ukuran Besar Sekali", qty: 2, unit_price: 28000, modifiers: [{ id: "m", name: "Extra Shot", price: 6000 }], line_total: 50400, discount: 5600 }],
  subtotal: 50400, discount_total: 5600, service_charge: 2520, tax_total: 5292, taxInclusive: false, rounding: -12, total: 58200, change: 1800,
  payments: [{ method: "transfer", amount: 40000, provider: "BCA", reference: "TRX-889123" }, { method: "cash", amount: 18200 }],
};

describe("receiptText", () => {
  it("setiap baris muat di 32 kolom (58mm) dan 48 kolom (80mm)", () => {
    for (const w of [58, 80] as const) {
      const cols = w === 80 ? 48 : 32;
      for (const line of receiptText(r, w, false).split("\n")) expect(line.length).toBeLessThanOrEqual(cols);
    }
  });
  it("memuat total, kembalian, pembulatan dan watermark trial", () => {
    const t = receiptText(r, 58, true);
    expect(t).toMatch(/TOTAL\s+58\.200/);
    expect(t).toMatch(/Kembalian\s+1\.800/);
    expect(t).toMatch(/Transfer BCA\s+40\.000\n  Ref TRX-889123/);
    expect(t).toMatch(/Tunai\s+20\.000/); // uang diterima = 18.200 + kembalian 1.800
    expect(t).toContain("Pembulatan");
    expect(t).toContain("Trial");
    expect(receiptText(r, 58, false)).not.toContain("Trial");
  });
  it("ESC/POS diawali init dan diakhiri potong kertas, hanya ASCII", () => {
    const b = escposBytes("Café 1");
    expect([...b.slice(0, 2)]).toEqual([0x1b, 0x40]);
    expect([...b.slice(-4)]).toEqual([0x1d, 0x56, 0x42, 0x00]);
    expect(new TextDecoder().decode(b.slice(2, 8))).toBe("Cafe 1");
  });
  it("link WhatsApp menormalkan nomor 08xx → 628xx", () => {
    expect(waLink("0812-345", "hai")).toBe("https://wa.me/62812345?text=hai");
  });
});

import type { ReceiptData } from "@/lib/offline/db";
import { formatRupiah } from "@/lib/money";
import { payLabel } from "./cart";

/** Lebar karakter struk thermal: 58mm ≈ 32 kolom, 80mm ≈ 48 kolom (font A). */
export const receiptCols = (width: 58 | 80) => (width === 80 ? 48 : 32);

const rp = (n: number) => formatRupiah(n).replace("Rp ", "");
const row = (left: string, right: string, cols: number) => {
  const space = cols - right.length;
  const l = left.length > space - 1 ? left.slice(0, Math.max(space - 1, 0)) : left;
  return l + " ".repeat(Math.max(cols - l.length - right.length, 1)) + right;
};
const center = (s: string, cols: number) => " ".repeat(Math.max(Math.floor((cols - s.length) / 2), 0)) + s;

/** Struk teks polos: dipakai untuk WhatsApp dan printer ESC/POS. */
export function receiptText(r: ReceiptData, width: 58 | 80, watermark: boolean): string {
  const c = receiptCols(width);
  const hr = "-".repeat(c);
  const out = [center(r.outletName, c)];
  if (r.outletAddress) out.push(center(r.outletAddress.slice(0, c), c));
  out.push(hr, row(`No. ${r.number}`, "", c), `Kasir: ${r.cashier}`);
  if (r.table) out.push(`Meja: ${r.table}`);
  if (r.customer) out.push(`Pelanggan: ${r.customer}`);
  out.push(hr);
  for (const l of r.lines) {
    out.push(l.name.slice(0, c));
    for (const m of l.modifiers) out.push(`  + ${m.name}`.slice(0, c));
    out.push(row(`  ${l.qty} x ${rp(l.unit_price)}`, rp(l.line_total + l.discount), c));
    if (l.discount) out.push(row("  Diskon", `-${rp(l.discount)}`, c));
    if (l.note) out.push(`  * ${l.note}`.slice(0, c));
  }
  out.push(hr, row("Subtotal", rp(r.subtotal), c));
  const lineDisc = r.lines.reduce((t, l) => t + l.discount, 0);
  if (r.discount_total - lineDisc) out.push(row("Diskon", `-${rp(r.discount_total - lineDisc)}`, c));
  if (r.service_charge) out.push(row("Service", rp(r.service_charge), c));
  if (r.tax_total) out.push(row(r.taxInclusive ? "Pajak (termasuk)" : "Pajak", rp(r.tax_total), c));
  if (r.rounding) out.push(row("Pembulatan", rp(r.rounding), c));
  out.push(row("TOTAL", rp(r.total), c));
  const pays = r.payments ?? [];
  const lastCash = pays.map((p) => p.method).lastIndexOf("cash");
  for (const [i, p] of pays.entries()) {
    // tunai dicetak sebesar uang diterima (termasuk kembalian), seperti struk kasir pada umumnya
    out.push(row(payLabel({ ...p, reference: null }), rp(p.amount + (i === lastCash ? r.change ?? 0 : 0)), c));
    if (p.reference) out.push(`  Ref ${p.reference}`.slice(0, c));
  }
  if (r.change) out.push(row("Kembalian", rp(r.change), c));
  out.push(hr, center("Terima kasih!", c));
  if (watermark) out.push(center("Dibuat dengan TRACE POS (Trial)", c));
  return out.join("\n");
}

/** Bytes ESC/POS: init, teks, feed, potong kertas. */
export function escposBytes(text: string): Uint8Array {
  const ascii = text.normalize("NFKD").replace(/[^\x0A\x20-\x7E]/g, "");
  const body = new TextEncoder().encode(ascii);
  return new Uint8Array([0x1b, 0x40, ...body, 0x0a, 0x0a, 0x0a, 0x1d, 0x56, 0x42, 0x00]);
}

export const waLink = (phone: string | null | undefined, text: string) =>
  `https://wa.me/${(phone ?? "").replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(text)}`;

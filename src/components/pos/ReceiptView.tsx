"use client";

import { useState } from "react";
import { Bluetooth, CheckCircle2, MessageCircle, Printer } from "lucide-react";
import { openUpgrade } from "@/components/app/plan";
import { formatRupiah } from "@/lib/money";
import type { ReceiptData } from "@/lib/offline/db";
import { escposBytes, receiptText, waLink } from "@/lib/pos/receipt";

type BtChar = { properties: { write: boolean; writeWithoutResponse: boolean }; writeValue: (b: BufferSource) => Promise<void> };
type BtNavigator = Navigator & {
  bluetooth?: {
    requestDevice: (o: object) => Promise<{ gatt?: { connect: () => Promise<{ getPrimaryServices: () => Promise<{ getCharacteristics: () => Promise<BtChar[]> }[]> }> } }>;
  };
};
// UUID layanan printer thermal Bluetooth yang umum
const PRINTER_SERVICES = ["000018f0-0000-1000-8000-00805f9b34fb", "e7810a71-73ae-499d-8c15-faa9aef0c3f2", "49535343-fe7d-4ae5-8fa9-9fafd205e455"];

// printer yang sudah dipasangkan di sesi ini: struk berikutnya tercetak otomatis tanpa memilih perangkat lagi
let paired: BtChar | null = null;

async function write(ch: BtChar, bytes: Uint8Array) {
  for (let i = 0; i < bytes.length; i += 180) await ch.writeValue(bytes.slice(i, i + 180));
}

async function printBluetooth(bytes: Uint8Array) {
  const bt = (navigator as BtNavigator).bluetooth;
  if (!bt) throw new Error("Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome di Android/desktop.");
  const device = await bt.requestDevice({ acceptAllDevices: true, optionalServices: PRINTER_SERVICES });
  const server = await device.gatt!.connect();
  for (const svc of await server.getPrimaryServices()) {
    const ch = (await svc.getCharacteristics()).find((c) => c.properties.write || c.properties.writeWithoutResponse);
    if (!ch) continue;
    await write(ch, bytes);
    paired = ch;
    return;
  }
  throw new Error("Karakteristik printer tidak ditemukan.");
}

/** Cetak otomatis ke printer yang sudah dipasangkan; false bila belum ada / gagal (kasir bisa cetak manual). */
export async function printIfPaired(bytes: Uint8Array) {
  if (!paired) return false;
  try {
    await write(paired, bytes);
    return true;
  } catch {
    paired = null;
    return false;
  }
}

export function ReceiptView({ receipt, width, watermark, canWhatsapp, phone, onNew }: {
  receipt: ReceiptData;
  width: 58 | 80;
  watermark: boolean;
  canWhatsapp: boolean;
  phone?: string | null;
  onNew: () => void;
}) {
  const [msg, setMsg] = useState("");
  const text = receiptText(receipt, width, watermark);

  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-pos-ink/60 p-4" role="dialog" aria-modal="true" aria-label="Struk">
      <div className="anim-pop flex max-h-[95vh] w-full max-w-md flex-col rounded-2xl bg-white p-5">
        <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-pos-ok"><CheckCircle2 className="h-5 w-5" aria-hidden /> Struk #{receipt.number}</p>
        <p className="text-center text-3xl font-bold tabular-nums text-pos-ok">{formatRupiah(receipt.total)}</p>
        {receipt.change > 0 && <p className="text-center text-lg font-semibold tabular-nums">Kembalian {formatRupiah(receipt.change)}</p>}
        <div className="mt-3 flex-1 overflow-auto rounded-lg bg-pos-bg p-3">
          <pre className="print-area mx-auto whitespace-pre font-mono text-[11px] leading-tight text-black" style={{ width: width === 80 ? "72mm" : "48mm" }}>
            {text}
          </pre>
        </div>
        <style>{`@media print { @page { size: ${width}mm auto; margin: 0; } }`}</style>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button type="button" onClick={() => window.print()} className="flex min-h-12 flex-col items-center justify-center rounded-lg border border-pos-line text-xs font-medium">
            <Printer className="h-5 w-5" aria-hidden /> Cetak {width}mm
          </button>
          <button type="button" className="flex min-h-12 flex-col items-center justify-center rounded-lg border border-pos-line text-xs font-medium"
            onClick={() => printBluetooth(escposBytes(text)).then(() => setMsg("Terkirim ke printer."), (e) => setMsg((e as Error).message))}>
            <Bluetooth className="h-5 w-5" aria-hidden /> Bluetooth
          </button>
          <button type="button" className="flex min-h-12 flex-col items-center justify-center rounded-lg border border-pos-line text-xs font-medium"
            onClick={() => (canWhatsapp ? window.open(waLink(phone ?? (prompt("Nomor WhatsApp pelanggan (08…)") || ""), text), "_blank") : openUpgrade("receipt_whatsapp"))}>
            <MessageCircle className="h-5 w-5" aria-hidden /> WhatsApp
          </button>
        </div>
        {msg && <p role="status" className="mt-2 text-center text-xs text-pos-muted">{msg}</p>}
        <button type="button" onClick={onNew} autoFocus className="mt-3 min-h-14 rounded-xl bg-pos-accent text-lg font-bold text-white">Tutup</button>
      </div>
    </div>
  );
}

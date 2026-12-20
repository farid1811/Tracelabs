"use client";

import { useEffect, useState } from "react";
import { Banknote, CreditCard, ImageUp, Landmark, QrCode, Smartphone, Trash2 } from "lucide-react";
import { CrudPage } from "@/components/app/CrudPage";
import { api } from "@/lib/client-api";
import { BANKS } from "@/lib/data/payments";
import type { PayMethod } from "@/lib/data/types";
import type { PaymentConfig } from "@/lib/offline/db";

const METHODS: { id: PayMethod; label: string; desc: string; icon: typeof Banknote }[] = [
  { id: "cash", label: "Tunai", desc: "Uang pas & kembalian otomatis", icon: Banknote },
  { id: "qris", label: "QRIS", desc: "Tampilkan QRIS toko di layar kasir", icon: QrCode },
  { id: "transfer", label: "Transfer Bank", desc: "Ke rekening toko di bawah", icon: Landmark },
  { id: "ewallet", label: "E-Wallet", desc: "GoPay, OVO, DANA, ShopeePay", icon: Smartphone },
  { id: "card", label: "Kartu Debit/Kredit (EDC)", desc: "Mesin EDC BCA, Mandiri, BRI, BNI", icon: CreditCard },
];

/** Perkecil gambar QRIS di browser (maks 720 px) agar muat di DB & tetap tajam untuk dipindai. */
async function shrinkImage(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 720 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const png = c.toDataURL("image/png");
  return png.length <= 400_000 ? png : c.toDataURL("image/jpeg", 0.85);
}

export default function PaymentSettingsPage() {
  const [cfg, setCfg] = useState<PaymentConfig | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<PaymentConfig>("/api/settings/payments").then(setCfg, (e) => setMsg({ ok: false, text: e.message }));
  }, []);

  async function save(next: PaymentConfig) {
    setBusy(true);
    setMsg(null);
    try {
      setCfg(await api<PaymentConfig>("/api/settings/payments", { method: "PUT", body: { methods: next.methods, qris_merchant: next.qris_merchant, qris_image: next.qris_image } }));
      setMsg({ ok: true, text: "Pengaturan pembayaran disimpan. Kasir memakai pengaturan baru setelah katalog diperbarui." });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pembayaran & Rekening Bank</h1>
        <p className="text-sm text-pos-muted">Atur metode bayar yang muncul di kasir, QRIS toko, dan rekening tujuan transfer.</p>
      </div>

      {!cfg ? (
        <div className="skeleton h-64" aria-busy="true" />
      ) : (
        <form
          className="grid gap-4 lg:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            save(cfg);
          }}
        >
          <fieldset className="rounded-xl border border-pos-line bg-white p-4">
            <legend className="px-1 font-semibold">Metode bayar di kasir</legend>
            <div className="mt-2 space-y-2">
              {METHODS.map((m) => {
                const on = cfg.methods.includes(m.id);
                return (
                  <label key={m.id} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-3 transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent ${on ? "border-pos-accent bg-blue-50" : "border-pos-line hover:border-slate-300"}`}>
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={on}
                      onChange={() => setCfg({ ...cfg, methods: on ? cfg.methods.filter((x) => x !== m.id) : [...cfg.methods, m.id] })}
                    />
                    <m.icon className="h-5 w-5 text-pos-accent" aria-hidden />
                    <span className="flex-1">
                      <span className="block text-sm font-semibold">{m.label}</span>
                      <span className="block text-xs text-pos-muted">{m.desc}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-pos-line bg-white p-4">
            <legend className="px-1 font-semibold">QRIS toko</legend>
            <label className="mt-2 block text-sm font-medium">
              Nama merchant QRIS
              <input value={cfg.qris_merchant ?? ""} onChange={(e) => setCfg({ ...cfg, qris_merchant: e.target.value })} maxLength={120} placeholder="mis. KOPI SENJA KEMANG"
                className="mt-1 w-full rounded-lg border border-pos-line px-3 py-2.5 text-sm" />
            </label>
            <div className="mt-3 flex items-start gap-4">
              <div className="flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-pos-line bg-pos-bg">
                {/* eslint-disable-next-line @next/next/no-img-element -- data URL dari DB, bukan aset statis */}
                {cfg.qris_image ? <img src={cfg.qris_image} alt="QRIS toko" className="h-full w-full object-contain" /> : <QrCode className="h-10 w-10 text-pos-muted" aria-hidden />}
              </div>
              <div className="space-y-2 text-sm">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-pos-line px-3 font-medium hover:bg-pos-bg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent">
                  <ImageUp className="h-4 w-4" aria-hidden /> {cfg.qris_image ? "Ganti gambar" : "Unggah gambar QRIS"}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setCfg({ ...cfg, qris_image: await shrinkImage(f) });
                    }} />
                </label>
                {cfg.qris_image && (
                  <button type="button" onClick={() => setCfg({ ...cfg, qris_image: null })} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-pos-bad hover:bg-red-50">
                    <Trash2 className="h-4 w-4" aria-hidden /> Hapus gambar
                  </button>
                )}
                <p className="text-xs text-pos-muted">Foto/screenshot QRIS statis dari bank atau penyedia QRIS Anda. Gambar disimpan bersama katalog kasir agar tetap tampil saat offline.</p>
              </div>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
            <button disabled={busy} className="min-h-12 rounded-lg bg-pos-accent px-6 font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.98] disabled:opacity-50">
              {busy ? "Menyimpan…" : "Simpan Pengaturan"}
            </button>
            {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-pos-ok" : "text-pos-bad"}`}>{msg.text}</p>}
          </div>
        </form>
      )}

      <CrudPage
        title="Rekening bank toko"
        table="bank_accounts"
        description="Ditampilkan ke kasir saat pelanggan membayar dengan transfer."
        defaults={{ is_active: true, bank: "BCA" }}
        fields={[
          { key: "bank", label: "Bank", type: "select", options: BANKS.map((b) => ({ value: b, label: b })), required: true },
          { key: "account_no", label: "No. rekening", required: true, placeholder: "hanya angka" },
          { key: "account_name", label: "Atas nama", required: true },
          { key: "is_active", label: "Aktif", type: "bool" },
        ]}
      />
    </div>
  );
}

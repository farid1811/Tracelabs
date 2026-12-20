"use client";

import { useState } from "react";
import { Banknote, Check, Copy, CreditCard, Landmark, QrCode, Smartphone, Trash2, X } from "lucide-react";
import { EDCS, EWALLETS, PAY_METHODS } from "@/lib/data/payments";
import type { PayMethod } from "@/lib/data/types";
import { formatRupiah } from "@/lib/money";
import type { PaymentConfig } from "@/lib/offline/db";
import { CASH_NOTES, METHOD_LABEL, cashPayment, payLabel, splitEven, summarizePayments, type PaymentInput } from "@/lib/pos/cart";

const ICONS: Record<PayMethod, typeof Banknote> = { cash: Banknote, qris: QrCode, card: CreditCard, ewallet: Smartphone, transfer: Landmark };
const LABEL: Record<PayMethod, string> = { ...METHOD_LABEL, card: "Mesin Kartu" } as Record<PayMethod, string>;
export { METHOD_LABEL };

const chip = (on: boolean) =>
  `min-h-11 rounded-lg border-2 px-3 text-sm font-medium transition-colors duration-150 ${on ? "border-pos-accent bg-blue-50 text-pos-accent" : "border-pos-line hover:border-slate-300"}`;

export function PaymentPanel({ total, config, onClose, onPaid }: {
  total: number;
  config?: PaymentConfig;
  onClose: () => void;
  onPaid: (payments: PaymentInput[], change: number) => Promise<void>;
}) {
  const methods = PAY_METHODS.filter((m) => (config?.methods ?? PAY_METHODS).includes(m));
  const banks = config?.banks ?? [];
  const [payments, setPayments] = useState<PaymentInput[]>([]);
  const [method, setMethod] = useState<PayMethod>(methods[0] ?? "cash");
  const [amount, setAmount] = useState("");
  const [provider, setProvider] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [split, setSplit] = useState(1);
  const sum = summarizePayments(total, payments);
  const nominal = Math.min(Number(amount) || sum.remaining, sum.remaining);

  function pick(m: PayMethod) {
    setMethod(m);
    setAmount("");
    setReference("");
    setProvider(m === "transfer" ? banks[0]?.bank ?? null : null);
  }

  function addCash(tendered: number) {
    if (tendered > 0) setPayments((p) => [...p, cashPayment(tendered, sum.remaining)]);
    setAmount("");
  }

  /** Pembayaran non-tunai: nominal = isian (untuk split) atau seluruh sisa tagihan. */
  function addNonCash() {
    if (nominal <= 0) return;
    if ((method === "ewallet" || method === "card") && !provider) return setErr(`Pilih ${method === "card" ? "mesin EDC" : "penyedia e-wallet"} dulu.`);
    setErr("");
    setPayments((p) => [...p, { method, amount: nominal, provider: provider || null, reference: reference.trim() || null }]);
    setAmount("");
    setReference("");
  }

  async function finish(list = payments, change = sum.change) {
    setBusy(true);
    setErr("");
    try {
      await onPaid(list, change);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  async function copy(text: string) {
    await navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(text);
    setTimeout(() => setCopied(""), 1500);
  }

  const nominalInput = (label: string) => (
    <label className="block text-sm font-medium">
      {label}
      <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} placeholder={formatRupiah(sum.remaining)}
        className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3 tabular-nums" />
    </label>
  );
  const refInput = (label: string) => (
    <label className="block text-sm font-medium">
      {label} <span className="font-normal text-pos-muted">(opsional)</span>
      <input value={reference} onChange={(e) => setReference(e.target.value.slice(0, 60))} className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3" />
    </label>
  );
  const confirm = (label: string) => (
    <button type="button" onClick={addNonCash} className="min-h-12 w-full rounded-lg bg-pos-ink2 px-4 font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-ink active:scale-[0.99]">
      {label} · {formatRupiah(nominal)}
    </button>
  );

  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-pos-ink/60 sm:items-center" role="dialog" aria-modal="true" aria-label="Pembayaran">
      <div className="anim-pop max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Pembayaran</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-3 rounded-xl bg-pos-ink p-4 text-white">
          <p className="text-xs text-slate-300">Total tagihan</p>
          <p className="text-3xl font-bold tabular-nums">{formatRupiah(total)}</p>
          <p className="mt-1 text-sm tabular-nums">Sisa: <b>{formatRupiah(sum.remaining)}</b></p>
        </div>
        {sum.change > 0 && (
          <div className="anim-fade-up mt-3 rounded-xl border-2 border-pos-ok bg-emerald-50 p-3 text-center" role="status">
            <p className="text-sm font-medium text-emerald-800">Kembalian</p>
            <p className="text-4xl font-bold tabular-nums text-emerald-700">{formatRupiah(sum.change)}</p>
          </div>
        )}

        {sum.remaining > 0 && (
          <>
            <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${methods.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label="Metode bayar">
              {methods.map((id) => {
                const Icon = ICONS[id];
                return (
                  <button key={id} type="button" role="radio" aria-checked={method === id} onClick={() => pick(id)}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border-2 text-xs font-medium transition-colors duration-150 ${method === id ? "border-pos-accent bg-blue-50 text-pos-accent" : "border-pos-line hover:border-slate-300"}`}>
                    <Icon className="h-5 w-5" aria-hidden /> {LABEL[id]}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 space-y-3">
              {method === "cash" && (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {[sum.remaining, ...CASH_NOTES].map((v, i) => (
                      // "Uang Pas" tanpa pembayaran lain = langsung selesai (1 ketukan saat antre)
                      <button key={i} type="button" disabled={busy} onClick={() => (i === 0 && !payments.length ? finish([cashPayment(v, v)], 0) : addCash(v))}
                        className="min-h-12 rounded-lg border border-pos-line px-2 text-sm font-semibold tabular-nums transition-[transform,border-color] duration-150 ease-out hover:border-pos-accent active:scale-[0.98]">
                        {i === 0 ? "Uang Pas" : formatRupiah(v)}
                      </button>
                    ))}
                  </div>
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addCash(Math.round(Number(amount))); }}>
                    <label className="sr-only" htmlFor="pay-amount">Nominal</label>
                    <input id="pay-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                      placeholder="Uang diterima" className="min-h-12 flex-1 rounded-lg border border-pos-line px-3 tabular-nums" />
                    <button className="min-h-12 rounded-lg bg-pos-ink2 px-4 font-semibold text-white">Tambah</button>
                  </form>
                </>
              )}

              {method === "qris" && (
                <>
                  <div className="flex flex-col items-center rounded-xl border border-pos-line p-3 text-center">
                    {config?.qris_image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- data URL dari katalog offline
                      <img src={config.qris_image} alt={`QRIS ${config.qris_merchant ?? "toko"}`} className="h-56 w-56 object-contain" />
                    ) : (
                      <p className="py-6 text-sm text-pos-warn">QRIS toko belum diunggah. Atur di Backoffice → Pembayaran & Bank.</p>
                    )}
                    {config?.qris_merchant && <p className="text-sm font-semibold">{config.qris_merchant}</p>}
                    <p className="mt-1 text-xs text-pos-muted">Minta pelanggan memindai, lalu cek notifikasi dana masuk.</p>
                    <p className="text-3xl font-bold tabular-nums">{formatRupiah(nominal)}</p>
                  </div>
                  {nominalInput("Nominal (isi bila bayar sebagian)")}
                  {confirm("Konfirmasi Pembayaran Diterima")}
                </>
              )}

              {method === "transfer" && (
                <>
                  {banks.length ? (
                    <div className="space-y-2" role="radiogroup" aria-label="Rekening tujuan">
                      {banks.map((b) => (
                        <div key={b.id} className={`flex items-center gap-3 rounded-lg border-2 p-3 transition-colors duration-150 ${provider === b.bank ? "border-pos-accent bg-blue-50" : "border-pos-line"}`}>
                          <button type="button" role="radio" aria-checked={provider === b.bank} onClick={() => setProvider(b.bank)} className="min-w-0 flex-1 text-left">
                            <span className="block text-sm font-semibold">{b.bank}</span>
                            <span className="block font-mono text-base tabular-nums">{b.account_no}</span>
                            <span className="block truncate text-xs text-pos-muted">a.n. {b.account_name}</span>
                          </button>
                          <button type="button" onClick={() => copy(b.account_no)} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-pos-line px-3 text-xs font-medium hover:bg-white" aria-label={`Salin nomor rekening ${b.bank}`}>
                            {copied === b.account_no ? <Check className="h-4 w-4 text-pos-ok" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                            {copied === b.account_no ? "Disalin" : "Salin"}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Belum ada rekening toko. Tambahkan di Backoffice → Pembayaran & Bank.</p>
                  )}
                  {refInput("No. referensi transfer")}
                  {nominalInput("Nominal (isi bila bayar sebagian)")}
                  {confirm("Konfirmasi Transfer Diterima")}
                </>
              )}

              {(method === "ewallet" || method === "card") && (
                <>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={method === "card" ? "Mesin EDC" : "Penyedia e-wallet"}>
                    {(method === "card" ? EDCS : EWALLETS).map((p) => (
                      <button key={p} type="button" role="radio" aria-checked={provider === p} onClick={() => setProvider(p)} className={chip(provider === p)}>{p}</button>
                    ))}
                  </div>
                  {refInput("Kode approval di struk mesin")}
                  {nominalInput("Nominal (isi bila bayar sebagian)")}
                  {confirm("Konfirmasi Pembayaran Diterima")}
                </>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <label htmlFor="split">Bagi rata</label>
              <select id="split" value={split} onChange={(e) => setSplit(Number(e.target.value))} className="min-h-10 rounded border border-pos-line px-2">
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} orang</option>)}
              </select>
              {split > 1 && splitEven(sum.remaining, split).map((v, i) => (
                <button key={i} type="button" onClick={() => setAmount(String(v))} className="min-h-10 rounded border border-pos-line px-2 tabular-nums hover:border-pos-accent">{formatRupiah(v)}</button>
              ))}
            </div>
          </>
        )}

        {payments.length > 0 && (
          <ul className="mt-4 divide-y divide-pos-line rounded-lg border border-pos-line text-sm" aria-label="Rincian pembayaran">
            {sum.rows.map((p, i) => (
              <li key={i} className="anim-fade-up flex items-center justify-between gap-2 px-3 py-2 tabular-nums">
                <span className="min-w-0 truncate">{payLabel(p)}{p.method === "cash" && p.tendered !== p.amount ? ` (diterima ${formatRupiah(p.tendered ?? 0)})` : ""}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {formatRupiah(p.amount)}
                  <button type="button" onClick={() => setPayments((x) => x.filter((_, j) => j !== i))} className="p-1 text-pos-muted hover:text-pos-bad" aria-label="Hapus pembayaran"><Trash2 className="h-4 w-4" /></button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {err && <p role="alert" className="mt-3 text-sm text-pos-bad">{err}</p>}
        <button type="button" disabled={!sum.complete || busy} onClick={() => finish()}
          className="mt-4 min-h-14 w-full rounded-xl bg-pos-ok text-lg font-bold text-white transition-[transform] duration-150 ease-out active:scale-[0.99] disabled:bg-slate-300">
          {busy ? "Menyimpan…" : sum.complete ? `Selesaikan & Cetak Struk${sum.change ? ` · Kembalian ${formatRupiah(sum.change)}` : ""}` : `Kurang ${formatRupiah(sum.remaining)}`}
        </button>
      </div>
    </div>
  );
}

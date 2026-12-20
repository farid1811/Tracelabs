"use client";

import { useState } from "react";
import { Banknote, CreditCard, Landmark, QrCode, Smartphone, Trash2, X } from "lucide-react";
import type { PayMethod } from "@/lib/data/types";
import { formatRupiah } from "@/lib/money";
import { cashPayment, quickCash, splitEven, summarizePayments, type PaymentInput } from "@/lib/pos/cart";

const METHODS: { id: PayMethod; label: string; icon: typeof Banknote }[] = [
  { id: "cash", label: "Tunai", icon: Banknote },
  { id: "qris", label: "QRIS", icon: QrCode },
  { id: "card", label: "Debit/Kredit", icon: CreditCard },
  { id: "ewallet", label: "E-Wallet", icon: Smartphone },
  { id: "transfer", label: "Transfer", icon: Landmark },
];
export const METHOD_LABEL = Object.fromEntries(METHODS.map((m) => [m.id, m.label])) as Record<PayMethod, string>;

export function PaymentPanel({ total, onClose, onPaid }: { total: number; onClose: () => void; onPaid: (payments: PaymentInput[], change: number) => Promise<void> }) {
  const [payments, setPayments] = useState<PaymentInput[]>([]);
  const [method, setMethod] = useState<PayMethod>("cash");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [split, setSplit] = useState(1);
  const sum = summarizePayments(total, payments);

  function add(value: number) {
    if (!value || value <= 0) return;
    if (method === "cash") setPayments((p) => [...p, cashPayment(value, sum.remaining)]);
    else setPayments((p) => [...p, { method, amount: Math.min(value, sum.remaining) }]);
    setAmount("");
  }

  async function finish() {
    setBusy(true);
    setErr("");
    try {
      await onPaid(payments, sum.change);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-pos-ink/60 sm:items-center" role="dialog" aria-modal="true" aria-label="Pembayaran">
      <div className="max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Pembayaran</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-3 rounded-xl bg-pos-ink p-4 text-white">
          <p className="text-xs text-slate-300">Total tagihan</p>
          <p className="text-3xl font-bold tabular-nums">{formatRupiah(total)}</p>
          <div className="mt-2 flex justify-between text-sm tabular-nums">
            <span>Sisa: <b>{formatRupiah(sum.remaining)}</b></span>
            {sum.change > 0 && <span className="text-emerald-300">Kembalian: <b>{formatRupiah(sum.change)}</b></span>}
          </div>
        </div>

        {sum.remaining > 0 && (
          <>
            <div className="mt-4 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Metode bayar">
              {METHODS.map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={method === m.id} onClick={() => setMethod(m.id)}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border-2 text-xs font-medium ${method === m.id ? "border-pos-accent bg-blue-50 text-pos-accent" : "border-pos-line"}`}>
                  <m.icon className="h-5 w-5" aria-hidden /> {m.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(method === "cash" ? quickCash(sum.remaining) : [sum.remaining]).map((v, i) => (
                <button key={v} type="button" onClick={() => add(v)} className="min-h-12 flex-1 rounded-lg border border-pos-line px-3 text-sm font-semibold tabular-nums hover:border-pos-accent">
                  {i === 0 ? "Uang Pas" : formatRupiah(v)}
                </button>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(Math.round(Number(amount))); }}>
              <label className="sr-only" htmlFor="pay-amount">Nominal</label>
              <input id="pay-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                placeholder={method === "cash" ? "Uang diterima" : "Nominal"} className="min-h-12 flex-1 rounded-lg border border-pos-line px-3 tabular-nums" />
              <button className="min-h-12 rounded-lg bg-pos-ink2 px-4 font-semibold text-white">Tambah</button>
            </form>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <label htmlFor="split">Bagi rata</label>
              <select id="split" value={split} onChange={(e) => setSplit(Number(e.target.value))} className="rounded border border-pos-line px-2 py-1">
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} orang</option>)}
              </select>
              {split > 1 && (
                <span className="flex flex-wrap gap-1">
                  {splitEven(sum.remaining, split).map((v, i) => (
                    <button key={i} type="button" onClick={() => add(v)} className="rounded border border-pos-line px-2 py-1 tabular-nums hover:border-pos-accent">{formatRupiah(v)}</button>
                  ))}
                </span>
              )}
            </div>
          </>
        )}

        {payments.length > 0 && (
          <ul className="mt-4 divide-y divide-pos-line rounded-lg border border-pos-line text-sm">
            {sum.rows.map((p, i) => (
              <li key={i} className="flex items-center justify-between px-3 py-2 tabular-nums">
                <span>{METHOD_LABEL[p.method]}{p.method === "cash" && p.tendered !== p.amount ? ` (diterima ${formatRupiah(p.tendered ?? 0)})` : ""}</span>
                <span className="flex items-center gap-2">
                  {formatRupiah(p.amount)}
                  <button type="button" onClick={() => setPayments((x) => x.filter((_, j) => j !== i))} className="p-1 text-pos-muted hover:text-pos-bad" aria-label="Hapus pembayaran"><Trash2 className="h-4 w-4" /></button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {err && <p role="alert" className="mt-3 text-sm text-pos-bad">{err}</p>}
        <button type="button" disabled={!sum.complete || busy} onClick={finish}
          className="mt-4 min-h-14 w-full rounded-xl bg-pos-ok text-lg font-bold text-white disabled:bg-slate-300">
          {busy ? "Menyimpan…" : sum.complete ? `Selesaikan${sum.change ? ` · Kembalian ${formatRupiah(sum.change)}` : ""}` : `Kurang ${formatRupiah(sum.remaining)}`}
        </button>
      </div>
    </div>
  );
}

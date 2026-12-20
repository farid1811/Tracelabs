"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { X } from "lucide-react";
import { formatRupiah } from "@/lib/money";
import { queueShift, setMeta, type PendingShift, type PosDB } from "@/lib/offline/db";
import { shiftDifference, shiftExpectedCash } from "@/lib/pos/cart";

/** Uang tunai seharusnya di laci, dihitung dari antrean lokal (server menghitung ulang saat sync). */
async function localCashSales(db: PosDB, shiftId: string) {
  const orders = await db.pendingOrders.filter((o) => o.payload.shift_id === shiftId && o.payload.status === "paid").toArray();
  return orders.reduce((t, o) => t + o.payload.payments.filter((p) => p.method === "cash").reduce((a, p) => a + p.amount, 0), 0);
}

export function ShiftPanel({ db, shift, outletId, cashier, onClose, onSynced }: {
  db: PosDB;
  shift: PendingShift | undefined;
  outletId: string;
  cashier: { id: string; name: string } | null;
  onClose: () => void;
  onSynced: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [closed, setClosed] = useState<{ expected: number; actual: number } | null>(null);
  const cashSales = useLiveQuery(() => (shift ? localCashSales(db, shift.client_shift_id) : 0), [shift?.client_shift_id], 0);
  const num = Math.round(Number(amount || 0));

  const p = shift?.payload;
  const cashIn = p?.movements.filter((m) => m.type === "in").reduce((a, m) => a + m.amount, 0) ?? 0;
  const cashOut = p?.movements.filter((m) => m.type === "out").reduce((a, m) => a + m.amount, 0) ?? 0;
  const expected = p ? shiftExpectedCash({ opening: p.opening_cash, cashSales, cashIn, cashOut }) : 0;

  async function open() {
    const id = crypto.randomUUID();
    await queueShift(db, { id, outlet_id: outletId, cashier_id: cashier?.id ?? null, opened_at: new Date().toISOString(), opening_cash: num, movements: [] });
    await setMeta(db, "shiftId", id);
    setAmount("");
    onSynced();
  }
  async function move(type: "in" | "out") {
    if (!p || num <= 0) return;
    await queueShift(db, { ...p, movements: [...p.movements, { id: crypto.randomUUID(), type, amount: num, note: note || (type === "in" ? "Kas masuk" : "Kas keluar"), created_at: new Date().toISOString() }] });
    setAmount("");
    setNote("");
    onSynced();
  }
  async function close() {
    if (!p) return;
    await queueShift(db, { ...p, closed_at: new Date().toISOString(), actual_cash: num });
    await setMeta(db, "shiftId", null);
    setClosed({ expected, actual: num });
    onSynced();
  }

  const input = (
    <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} aria-label="Nominal"
      className="min-h-12 w-full rounded-lg border border-pos-line px-3 text-lg tabular-nums" placeholder="0" />
  );

  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-pos-ink/60 p-4" role="dialog" aria-modal="true" aria-label="Shift kasir">
      <div className="anim-pop w-full max-w-md rounded-2xl bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{closed ? "Shift Ditutup" : p ? "Shift Berjalan" : "Buka Shift"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        {closed ? (
          <dl className="mt-4 space-y-2 tabular-nums">
            <div className="flex justify-between"><dt>Uang seharusnya</dt><dd>{formatRupiah(closed.expected)}</dd></div>
            <div className="flex justify-between"><dt>Uang fisik</dt><dd>{formatRupiah(closed.actual)}</dd></div>
            {(() => {
              const d = shiftDifference(closed.actual, closed.expected);
              return (
                <div className={`flex justify-between rounded-lg p-3 text-lg font-bold ${d === 0 ? "bg-emerald-50 text-pos-ok" : d > 0 ? "bg-amber-50 text-pos-warn" : "bg-red-50 text-pos-bad"}`}>
                  <dt>Selisih</dt><dd>{d === 0 ? "Pas" : formatRupiah(d)}</dd>
                </div>
              );
            })()}
          </dl>
        ) : !p ? (
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium">Modal awal kas di laci{input}</label>
            <button type="button" onClick={open} className="min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white">Buka Shift</button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <dl className="grid grid-cols-2 gap-2 rounded-lg bg-pos-bg p-3 text-sm tabular-nums">
              <dt>Modal awal</dt><dd className="text-right">{formatRupiah(p.opening_cash)}</dd>
              <dt>Penjualan tunai</dt><dd className="text-right">{formatRupiah(cashSales)}</dd>
              <dt>Kas masuk</dt><dd className="text-right">{formatRupiah(cashIn)}</dd>
              <dt>Kas keluar</dt><dd className="text-right">-{formatRupiah(cashOut)}</dd>
              <dt className="font-bold">Seharusnya di laci</dt><dd className="text-right font-bold">{formatRupiah(expected)}</dd>
            </dl>
            <div className="space-y-2">
              {input}
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Keterangan (mis. beli es batu)" aria-label="Keterangan" className="min-h-11 w-full rounded-lg border border-pos-line px-3 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => move("in")} className="min-h-12 rounded-lg border border-pos-line font-semibold">Kas Masuk</button>
                <button type="button" onClick={() => move("out")} className="min-h-12 rounded-lg border border-pos-line font-semibold">Kas Keluar</button>
              </div>
              <button type="button" onClick={close} className="min-h-12 w-full rounded-lg bg-pos-bad font-semibold text-white">Tutup Shift (nominal = uang fisik)</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

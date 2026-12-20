"use client";

import { useState } from "react";
import { CrudPage, Money } from "@/components/app/CrudPage";
import { Modal } from "@/components/pos/PosApp";
import { METHOD_LABEL } from "@/components/pos/PaymentPanel";
import { api } from "@/lib/client-api";
import type { Order, OrderItem, OrderPayment } from "@/lib/data/types";
import { formatRupiah } from "@/lib/money";

type Detail = Order & { items: OrderItem[]; payments: OrderPayment[] };
const STATUS: Record<string, string> = { open: "Open bill", paid: "Lunas", void: "Void", refunded: "Refund" };

export default function TransactionsPage() {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [msg, setMsg] = useState("");
  const [key, setKey] = useState(0);

  async function action(a: "void" | "refund") {
    const reason = prompt(a === "void" ? "Alasan void:" : "Alasan refund / retur:");
    if (!reason || !detail) return;
    try {
      await api(`/api/orders/${detail.id}`, { body: { action: a, reason } });
      setMsg(a === "void" ? "Transaksi di-void. Stok dikembalikan." : "Refund tercatat. Stok dikembalikan.");
      setDetail(null);
      setKey((k) => k + 1);
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Transaksi</h1>
      {msg && <p role="status" className="rounded-lg bg-pos-bg p-3 text-sm">{msg}</p>}
      <CrudPage key={key} title="Riwayat transaksi" table="orders" canCreate={false} canEdit={false}
        description="Semua transaksi dari kasir. Void/refund mengembalikan stok dan tercatat di audit log."
        actions={(r) => (
          <button type="button" onClick={() => api<Detail>(`/api/orders/${r.id}`).then(setDetail)} className="rounded-lg border border-pos-line px-3 py-1.5 text-xs font-medium hover:bg-white">Detail</button>
        )}
        fields={[
          { key: "created_at", label: "Waktu", type: "date" },
          { key: "client_tx_id", label: "No.", render: (r) => String(r.client_tx_id).slice(0, 8).toUpperCase() },
          { key: "outlet_id", label: "Outlet", type: "select", ref: { table: "outlets", label: "name" } },
          { key: "order_type", label: "Tipe", type: "select", options: [{ value: "dine_in", label: "Dine-in" }, { value: "takeaway", label: "Takeaway" }, { value: "delivery", label: "Delivery" }] },
          { key: "status", label: "Status", render: (r) => <span className={r.status === "paid" ? "text-pos-ok" : r.status === "open" ? "text-pos-warn" : "text-pos-bad"}>{STATUS[String(r.status)]}</span> },
          { key: "total", label: "Total", type: "money" },
        ]} />
      {detail && (
        <Modal title={`Transaksi #${detail.client_tx_id.slice(0, 8).toUpperCase()}`} onClose={() => setDetail(null)}>
          <p className="text-sm text-pos-muted">{new Date(detail.created_at).toLocaleString("id-ID")} · {STATUS[detail.status]}</p>
          <ul className="mt-3 divide-y divide-pos-line text-sm">
            {detail.items.map((i) => (
              <li key={i.id} className="flex justify-between py-2 tabular-nums">
                <span>{i.qty}× {i.name}{i.modifiers.length ? ` (+${i.modifiers.map((m) => m.name).join(", ")})` : ""}</span>
                <span>{formatRupiah(i.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1 text-sm tabular-nums">
            {detail.discount_total > 0 && <div className="flex justify-between"><dt>Diskon</dt><dd>-{formatRupiah(detail.discount_total)}</dd></div>}
            {detail.service_charge > 0 && <div className="flex justify-between"><dt>Service</dt><dd>{formatRupiah(detail.service_charge)}</dd></div>}
            {detail.tax_total > 0 && <div className="flex justify-between"><dt>Pajak</dt><dd>{formatRupiah(detail.tax_total)}</dd></div>}
            <div className="flex justify-between font-bold"><dt>Total</dt><dd><Money value={detail.total} /></dd></div>
            <div className="flex justify-between text-pos-muted"><dt>HPP</dt><dd>{formatRupiah(detail.cogs)}</dd></div>
            {detail.payments.map((p) => (
              <div key={p.id} className="flex justify-between text-pos-muted"><dt>{METHOD_LABEL[p.method]}</dt><dd>{formatRupiah(p.amount)}</dd></div>
            ))}
          </dl>
          {(detail.status === "paid" || detail.status === "open") && (
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => action("void")} className="min-h-11 flex-1 rounded-lg border border-pos-bad font-semibold text-pos-bad">Void</button>
              {detail.status === "paid" && <button type="button" onClick={() => action("refund")} className="min-h-11 flex-1 rounded-lg bg-pos-bad font-semibold text-white">Refund / Retur</button>}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

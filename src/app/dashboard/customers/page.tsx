"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { CrudPage, Money, useRows } from "@/components/app/CrudPage";
import { Modal } from "@/components/pos/PosApp";
import type { Row } from "@/components/app/CrudPage";

export default function CustomersPage() {
  const [history, setHistory] = useState<Row | null>(null);
  return (
    <>
      <CrudPage title="Pelanggan" table="customers" feature="crm"
        description="Member terkumpul dari kasir. 1 poin per belanja Rp 10.000, 1 poin = potongan Rp 100."
        fields={[
          { key: "name", label: "Nama", required: true },
          { key: "phone", label: "No. WhatsApp", placeholder: "62812…" },
          { key: "points", label: "Poin", type: "number" },
          { key: "total_spent", label: "Total belanja", type: "money", form: false },
        ]}
        actions={(r) => (
          <button type="button" onClick={() => setHistory(r)} className="rounded p-2 text-pos-muted hover:bg-white hover:text-pos-accent" aria-label={`Riwayat belanja ${r.name}`}>
            <History className="h-4 w-4" />
          </button>
        )}
      />
      {history && <PurchaseHistory customer={history} onClose={() => setHistory(null)} />}
    </>
  );
}

function PurchaseHistory({ customer, onClose }: { customer: Row; onClose: () => void }) {
  // shortcut: ambil semua order lalu saring di klien, ganti ke filter server bila data order besar
  const { rows, loading } = useRows("orders");
  const mine = rows.filter((o) => o.customer_id === customer.id);
  return (
    <Modal title={`Riwayat belanja — ${customer.name}`} onClose={onClose}>
      {loading ? <div className="space-y-2" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-10" />)}</div> : mine.length === 0 ? <p className="text-pos-muted">Belum ada transaksi.</p> : (
        <ul className="divide-y divide-pos-line text-sm">
          {mine.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 py-2">
              <span>
                {new Date(String(o.created_at)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                <span className="block text-xs text-pos-muted">{o.status === "paid" ? `+${o.points_earned} poin` : o.status === "open" ? "Belum dibayar" : String(o.status).toUpperCase()}{Number(o.points_redeemed) ? ` · tukar ${o.points_redeemed} poin` : ""}</span>
              </span>
              <b><Money value={Number(o.total)} /></b>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

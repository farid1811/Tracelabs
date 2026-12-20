"use client";

import { CrudPage, type Row } from "@/components/app/CrudPage";
import { formatRupiah } from "@/lib/money";

const ACTION: Record<string, string> = {
  void: "Void transaksi", refund: "Refund", price_change: "Ubah harga", price_mismatch: "Harga kasir beda katalog",
};

function detail(r: Row) {
  const b = (r.before ?? {}) as Record<string, unknown>;
  const a = (r.after ?? {}) as Record<string, unknown>;
  if (r.action === "price_change") return `${formatRupiah(Number(b.price))} → ${formatRupiah(Number(a.price))}`;
  if (r.action === "price_mismatch") return `Katalog ${formatRupiah(Number(b.price))}, kasir ${formatRupiah(Number(a.unit_price))}`;
  if (r.action === "void" || r.action === "refund") return `${formatRupiah(Number(b.total))} · alasan: ${String(a.reason ?? "—")}`;
  return JSON.stringify(a);
}

export default function AuditPage() {
  return (
    <CrudPage title="Riwayat Aktivitas" table="audit_logs" feature="audit_log" canCreate={false} canEdit={false}
      description="Catatan permanen aksi sensitif (void, refund, perubahan harga). Tidak bisa diubah atau dihapus."
      fields={[
        { key: "created_at", label: "Waktu", type: "date" },
        { key: "actor", label: "Oleh" },
        { key: "action", label: "Aksi", render: (r) => <b>{ACTION[String(r.action)] ?? String(r.action)}</b> },
        { key: "detail", label: "Detail", render: detail },
      ]} />
  );
}

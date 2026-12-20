"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Money, useRows, type Row } from "@/components/app/CrudPage";
import { FeatureGate } from "@/components/app/plan";
import { api } from "@/lib/client-api";
import { formatRupiah } from "@/lib/money";

type Line = { variant_id: string; qty: number; cost: number };
const STATUS: Record<string, string> = { draft: "Draf", ordered: "Dipesan", received: "Diterima", cancelled: "Batal" };

export default function PurchaseOrdersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Gudang & Purchase Order</h1>
      <p className="text-sm text-pos-muted">Gudang pusat diatur di menu Outlet (centang “Gudang pusat”). Transfer stok antar outlet ada di menu Stok.</p>
      <FeatureGate feature="purchase_order"><PoInner /></FeatureGate>
    </div>
  );
}

function PoInner() {
  const { rows, reload, error } = useRows("purchase_orders");
  const [variants, setVariants] = useState<Row[]>([]);
  const [outlets, setOutlets] = useState<Row[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    Promise.all([api<Row[]>("/api/data/product_variants"), api<Row[]>("/api/data/products"), api<Row[]>("/api/data/outlets")]).then(([vs, ps, os]) => {
      setVariants(vs.map((v) => ({ ...v, label: `${ps.find((p) => p.id === v.product_id)?.name ?? "?"}${v.name === "Reguler" ? "" : ` — ${v.name}`}` })));
      setOutlets(os);
    });
  }, []);
  const name = (id: string) => String(variants.find((v) => v.id === id)?.label ?? "?");
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setMsg("");
    try {
      await fn();
      setMsg(ok);
      reload();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <form className="space-y-3 rounded-xl border border-pos-line bg-white p-4" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        run(() => api("/api/data/purchase_orders", { body: { supplier_name: f.get("supplier"), outlet_id: f.get("outlet"), status: "ordered", items: lines } }), "PO dibuat.").then(() => setLines([]));
      }}>
        <h2 className="font-bold">Buat PO</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input name="supplier" required placeholder="Nama supplier" aria-label="Nama supplier" className="min-h-11 rounded-lg border border-pos-line px-3" />
          <select name="outlet" required aria-label="Tujuan" className="min-h-11 rounded-lg border border-pos-line px-2">
            {outlets.map((o) => <option key={o.id} value={o.id}>{String(o.name)}</option>)}
          </select>
        </div>
        {lines.map((l, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <select value={l.variant_id} aria-label="Produk" onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, variant_id: e.target.value, cost: Number(variants.find((v) => v.id === e.target.value)?.cost ?? 0) } : x)))} className="min-h-11 flex-1 rounded-lg border border-pos-line px-2">
              {variants.map((v) => <option key={v.id} value={v.id}>{String(v.label)}</option>)}
            </select>
            <input type="number" min={1} value={l.qty} aria-label="Qty" onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Math.round(Number(e.target.value))) } : x)))} className="min-h-11 w-24 rounded-lg border border-pos-line px-2 tabular-nums" />
            <input type="number" min={0} value={l.cost} aria-label="Harga beli" onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, cost: Math.round(Number(e.target.value)) } : x)))} className="min-h-11 w-32 rounded-lg border border-pos-line px-2 tabular-nums" />
            <button type="button" onClick={() => setLines(lines.filter((_, j) => j !== i))} className="p-2 text-pos-bad" aria-label="Hapus baris"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={!variants.length} onClick={() => setLines([...lines, { variant_id: variants[0].id, qty: 1, cost: Number(variants[0].cost ?? 0) }])} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-pos-line px-3 text-sm">
            <Plus className="h-4 w-4" aria-hidden /> Tambah barang
          </button>
          <span className="text-sm tabular-nums">Total: <b>{formatRupiah(lines.reduce((t, l) => t + l.qty * l.cost, 0))}</b></span>
          <button disabled={!lines.length} className="ml-auto min-h-11 rounded-lg bg-pos-accent px-5 font-semibold text-white disabled:opacity-50">Simpan PO</button>
        </div>
      </form>
      {(msg || error) && <p role="status" className="rounded-lg bg-pos-bg p-3 text-sm">{msg || error}</p>}
      <div className="space-y-3">
        {rows.map((po) => (
          <div key={po.id} className="rounded-xl border border-pos-line bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <b>{String(po.supplier_name)}</b>
              <span className="rounded bg-pos-bg px-2 py-0.5 text-xs">{STATUS[String(po.status)]}</span>
              <span className="text-xs text-pos-muted">{String(outlets.find((o) => o.id === po.outlet_id)?.name ?? "")} · {new Date(String(po.created_at)).toLocaleDateString("id-ID")}</span>
              <span className="ml-auto font-semibold"><Money value={Number(po.total)} /></span>
            </div>
            <ul className="mt-2 text-sm text-pos-muted">
              {(po.items as Line[]).map((l, i) => <li key={i} className="tabular-nums">{name(l.variant_id)} · {l.qty} × {formatRupiah(l.cost)}</li>)}
            </ul>
            {(po.status === "ordered" || po.status === "draft") && (
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => run(() => api("/api/inventory", { body: { action: "po_receive", po_id: po.id } }), "Barang diterima, stok bertambah.")} className="min-h-11 rounded-lg bg-pos-ok px-4 text-sm font-semibold text-white">Terima barang</button>
                <button type="button" onClick={() => run(() => api(`/api/data/purchase_orders/${po.id}`, { method: "PATCH", body: { status: "cancelled" } }), "PO dibatalkan.")} className="min-h-11 rounded-lg border border-pos-line px-4 text-sm">Batalkan</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

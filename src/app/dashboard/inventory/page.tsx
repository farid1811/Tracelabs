"use client";

import { useCallback, useEffect, useState } from "react";
import { CrudPage, Tabs } from "@/components/app/CrudPage";
import { FeatureGate, PlanBadge, useFeature, usePlan } from "@/components/app/plan";
import { api } from "@/lib/client-api";
import { shoppingListText, type RestockItem } from "@/lib/data/insights";
import { formatRupiah } from "@/lib/money";
import { waLink } from "@/lib/pos/receipt";

type Item = { id: string; kind: "variant" | "ingredient"; name: string; sku: string | null; unit: string; stock: number; min_stock: number; cost: number };
type Inv = { outlet: { id: string; name: string }; outlets: { id: string; name: string; is_warehouse: boolean }[]; items: Item[]; restock: RestockItem[] };
const ref = (i: Item) => (i.kind === "variant" ? { variant_id: i.id } : { ingredient_id: i.id });

export default function InventoryPage() {
  const [tab, setTab] = useState<"levels" | "opname" | "transfer" | "card">("levels");
  const [outlet, setOutlet] = useState<string>("");
  const [inv, setInv] = useState<Inv | null>(null);
  const [msg, setMsg] = useState("");
  const canTransfer = useFeature("stock_transfer");
  const { businessName } = usePlan();
  const load = useCallback(() => api<Inv>(`/api/inventory${outlet ? `?outlet=${outlet}` : ""}`).then(setInv, (e) => setMsg(e.message)), [outlet]);
  useEffect(() => {
     
    load();
  }, [load]);

  async function act(body: object, ok: string) {
    setMsg("");
    try {
      await api("/api/inventory", { body });
      setMsg(ok);
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  const low = inv?.items.filter((i) => i.stock <= i.min_stock) ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Stok & Inventori</h1>
      <FeatureGate feature="stock_basic">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium" htmlFor="inv-outlet">Outlet / gudang</label>
          <select id="inv-outlet" value={inv?.outlet.id ?? ""} onChange={(e) => setOutlet(e.target.value)} className="min-h-10 rounded-lg border border-pos-line bg-white px-2">
            {inv?.outlets.map((o) => <option key={o.id} value={o.id}>{o.name}{o.is_warehouse ? " (gudang)" : ""}</option>)}
          </select>
          {low.length > 0 && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{low.length} item stok menipis</span>}
        </div>
        <div className="mt-3">
          <Tabs value={tab} onChange={setTab} tabs={[
            { id: "levels", label: "Jumlah stok" },
            { id: "opname", label: "Hitung ulang stok" },
            { id: "transfer", label: "Pindah stok", badge: canTransfer ? undefined : <PlanBadge plan="enterprise" /> },
            { id: "card", label: "Riwayat stok" },
          ]} />
        </div>
        {msg && <p role="status" className="mt-3 rounded-lg bg-pos-bg p-3 text-sm">{msg}</p>}
        {inv && tab === "levels" && inv.restock.length > 0 && (
          <section aria-labelledby="restok" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="restok" className="font-semibold">Restok Pintar <span className="font-normal text-pos-muted">· perkiraan dari penjualan 14 hari</span></h2>
              <a href={waLink(null, shoppingListText(businessName || inv.outlet.name, inv.restock))} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-lg bg-[#177a42] px-4 text-sm font-semibold text-white hover:bg-[#12603a]">Kirim daftar belanja ke WA</a>
            </div>
            <ul className="mt-2 divide-y divide-amber-200 text-sm">
              {inv.restock.map((r) => (
                <li key={r.id} className="flex flex-wrap justify-between gap-x-3 py-1.5">
                  <span><b>{r.name}</b> <span className="text-pos-muted">sisa {r.stock} {r.unit}{r.daysLeft !== null ? `, habis ±${r.daysLeft} hari` : ""}</span></span>
                  <span className="tabular-nums font-semibold">Beli {r.buy} {r.unit}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {inv && tab === "levels" && (
          <div className="relative mt-4 overflow-x-auto rounded-xl border border-pos-line bg-white">
            <table className="w-full text-sm">
              <thead className="bg-pos-bg text-left text-xs uppercase text-pos-muted">
                <tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">Jenis</th><th className="px-3 py-2 text-right">Stok</th><th className="px-3 py-2 text-right">Min.</th><th className="px-3 py-2 text-right">Nilai (HPP)</th><th className="px-3 py-2">Sesuaikan</th></tr>
              </thead>
              <tbody>
                {inv.items.map((i) => (
                  <tr key={i.id} className="border-t border-pos-line">
                    <td className="px-3 py-2">{i.name}{i.sku && <span className="ml-1 text-xs text-pos-muted">{i.sku}</span>}</td>
                    <td className="px-3 py-2 text-pos-muted">{i.kind === "variant" ? "Produk" : "Bahan"}</td>
                    <td className={`px-3 py-2 text-right font-semibold tabular-nums ${i.stock <= 0 ? "text-pos-bad" : i.stock <= i.min_stock ? "text-pos-warn" : ""}`}>
                      {i.stock} {i.unit}{i.stock <= i.min_stock && <span className="ml-1 text-xs">{i.stock <= 0 ? "Habis" : "Menipis"}</span>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-pos-muted">{i.min_stock}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatRupiah(Math.max(i.stock, 0) * i.cost)}</td>
                    <td className="px-3 py-2">
                      <form className="flex gap-1" onSubmit={(e) => {
                        e.preventDefault();
                        const qty = Math.round(Number(new FormData(e.currentTarget).get("qty")));
                        if (qty) act({ action: "adjust", outlet_id: inv.outlet.id, qty, note: qty > 0 ? "Stok masuk" : "Penyesuaian", item: ref(i) }, `Stok ${i.name} ${qty > 0 ? "+" : ""}${qty}`);
                        e.currentTarget.reset();
                      }}>
                        <input name="qty" type="number" step={1} placeholder="±" aria-label={`Jumlah penyesuaian ${i.name}`} className="w-20 rounded border border-pos-line px-2 py-1 tabular-nums" />
                        <button className="rounded bg-pos-ink2 px-2 text-xs font-semibold text-white">OK</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {inv && tab === "opname" && (
          <form className="mt-4 space-y-3" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const counts = inv.items.filter((i) => f.get(i.id) !== "").map((i) => ({ item: ref(i), counted: Math.round(Number(f.get(i.id))) }));
            if (counts.length) act({ action: "opname", outlet_id: inv.outlet.id, counts }, `Opname tersimpan untuk ${counts.length} item.`);
          }}>
            <p className="text-sm text-pos-muted">Isi jumlah fisik hasil hitung. Kolom kosong dilewati. Selisih otomatis tercatat di kartu stok.</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {inv.items.map((i) => (
                <label key={i.id} className="flex items-center justify-between gap-2 rounded-lg border border-pos-line bg-white p-2 text-sm">
                  <span className="min-w-0"><span className="block truncate">{i.name}</span><span className="text-xs text-pos-muted tabular-nums">Sistem: {i.stock} {i.unit}</span></span>
                  <input name={i.id} type="number" min={0} className="w-24 rounded border border-pos-line px-2 py-1 tabular-nums" aria-label={`Hitung fisik ${i.name}`} />
                </label>
              ))}
            </div>
            <button className="min-h-12 rounded-lg bg-pos-accent px-6 font-semibold text-white">Simpan hitungan</button>
          </form>
        )}
        {inv && tab === "transfer" && (
          <div className="mt-4">
            <FeatureGate feature="stock_transfer">
              <form className="space-y-3 rounded-xl border border-pos-line bg-white p-4" onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const items = inv.items.filter((i) => Number(f.get(i.id)) > 0).map((i) => ({ item: ref(i), qty: Math.round(Number(f.get(i.id))) }));
                if (items.length) act({ action: "transfer", from: inv.outlet.id, to: f.get("to"), items, note: "" }, `Transfer ${items.length} item berhasil.`);
              }}>
                <p className="text-sm">Dari <b>{inv.outlet.name}</b> ke{" "}
                  <select name="to" required className="rounded border border-pos-line px-2 py-1" aria-label="Outlet tujuan">
                    {inv.outlets.filter((o) => o.id !== inv.outlet.id).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {inv.items.filter((i) => i.stock > 0).map((i) => (
                    <label key={i.id} className="flex items-center justify-between gap-2 rounded-lg border border-pos-line p-2 text-sm">
                      <span className="truncate">{i.name} <span className="text-xs text-pos-muted tabular-nums">({i.stock})</span></span>
                      <input name={i.id} type="number" min={0} max={i.stock} className="w-20 rounded border border-pos-line px-2 py-1 tabular-nums" aria-label={`Jumlah transfer ${i.name}`} />
                    </label>
                  ))}
                </div>
                <button className="min-h-12 rounded-lg bg-pos-accent px-6 font-semibold text-white">Transfer</button>
              </form>
            </FeatureGate>
          </div>
        )}
        {tab === "card" && (
          <div className="mt-4">
            <CrudPage title="Riwayat stok" table="stock_movements" canCreate={false} canEdit={false} fields={[
              { key: "created_at", label: "Waktu", type: "date" },
              { key: "outlet_id", label: "Outlet", type: "select", ref: { table: "outlets", label: "name" } },
              { key: "item", label: "Item", render: (r) => inv?.items.find((i) => i.id === (r.variant_id ?? r.ingredient_id))?.name ?? "—" },
              { key: "type", label: "Jenis", type: "select", options: [
                { value: "sale", label: "Penjualan" }, { value: "purchase", label: "Masuk/Pembelian" }, { value: "adjust", label: "Penyesuaian" },
                { value: "transfer_in", label: "Transfer masuk" }, { value: "transfer_out", label: "Transfer keluar" }, { value: "opname", label: "Opname" }, { value: "return", label: "Retur" },
              ] },
              { key: "qty", label: "Qty", type: "number" },
              { key: "note", label: "Catatan" },
            ]} />
          </div>
        )}
      </FeatureGate>
    </div>
  );
}

"use client";

import { CrudPage, useRows, type Row } from "@/components/app/CrudPage";
import { formatBps, formatRupiah } from "@/lib/money";

const TYPES = [
  { value: "percent", label: "Diskon persen" },
  { value: "nominal", label: "Diskon nominal" },
  { value: "bundle", label: "Bundling (paket produk)" },
  { value: "happy_hour", label: "Happy hour (jam tertentu)" },
];
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const num = (v: unknown) => (v === "" || v === null || v === undefined ? undefined : Number(v));

export default function PromosPage() {
  const { rows: variants } = useRows("product_variants");
  const firstVariant = (productId: unknown) => variants.find((v) => v.product_id === productId)?.id as string | undefined;
  const productOf = (variantId: unknown) => variants.find((v) => v.id === variantId)?.product_id;

  return (
    <CrudPage title="Promo & Voucher" table="promos" feature="promo"
      description="Promo otomatis (happy hour, bundling) langsung berlaku di kasir; voucher berlaku saat kodenya dimasukkan. Satu transaksi memakai satu promo terbaik. Semua divalidasi ulang di server."
      defaults={{ type: "percent", is_active: true }}
      fields={[
        { key: "name", label: "Nama promo", required: true },
        { key: "type", label: "Jenis", type: "select", options: TYPES, required: true },
        { key: "code", label: "Kode voucher", placeholder: "Kosongkan = promo otomatis", render: (r) => (r.code ? <code className="rounded bg-pos-bg px-1.5 py-0.5">{String(r.code)}</code> : <span className="text-pos-muted">Otomatis</span>) },
        { key: "value", label: "Nilai", table: true, form: false, render: (r) => { const x = r.rules as Row; return x?.bps ? formatBps(Number(x.bps)) : formatRupiah(Number(x?.amount ?? 0)); } },
        { key: "bps", label: "Diskon (%)", type: "bps", table: false, hidden: (d) => d.type === "nominal", help: "Isi persen ATAU nominal." },
        { key: "amount", label: "Diskon nominal", type: "money", table: false, hidden: (d) => d.type === "percent" || d.type === "happy_hour" },
        { key: "min_subtotal", label: "Minimal belanja", type: "money", table: false },
        { key: "quota", label: "Kuota pemakaian", type: "number", table: false, help: "Kosongkan = tanpa batas." },
        { key: "start_hour", label: "Jam mulai (0–23)", type: "number", table: false, hidden: (d) => d.type !== "happy_hour" },
        { key: "end_hour", label: "Jam selesai (1–24)", type: "number", table: false, hidden: (d) => d.type !== "happy_hour" },
        { key: "days", label: "Hari berlaku", table: false, hidden: (d) => d.type !== "happy_hour", placeholder: "mis. Sen,Sel,Rab — kosong = setiap hari" },
        { key: "bundle_a", label: "Produk paket 1", type: "select", ref: { table: "products", label: "name" }, table: false, hidden: (d) => d.type !== "bundle" },
        { key: "bundle_b", label: "Produk paket 2", type: "select", ref: { table: "products", label: "name" }, table: false, hidden: (d) => d.type !== "bundle" },
        { key: "used_count", label: "Terpakai", type: "number", form: false },
        { key: "starts_at", label: "Mulai", type: "date", table: false },
        { key: "ends_at", label: "Berakhir", type: "date" },
        { key: "is_active", label: "Aktif", type: "bool" },
      ]}
      toForm={(r) => {
        const x = (r.rules ?? {}) as Row;
        const ids = (x.variant_ids as string[] | undefined) ?? [];
        return { ...r, ...x, days: ((x.days as number[] | undefined) ?? []).map((d) => DAYS[d]).join(","), bundle_a: productOf(ids[0]), bundle_b: productOf(ids[1]) };
      }}
      transform={(d) => {
        const days = String(d.days ?? "").split(",").map((t) => DAYS.findIndex((x) => x.toLowerCase() === t.trim().toLowerCase())).filter((i) => i >= 0);
        // shortcut: paket memakai varian pertama tiap produk, tambah pemilih varian bila diminta
        const variant_ids = d.type === "bundle" ? [firstVariant(d.bundle_a), firstVariant(d.bundle_b)].filter((v): v is string => !!v) : undefined;
        return {
          name: d.name, type: d.type, code: d.code || null, is_active: d.is_active ?? true,
          starts_at: d.starts_at || null, ends_at: d.ends_at || null,
          rules: {
            bps: d.type === "nominal" ? undefined : num(d.bps),
            amount: d.type === "percent" || d.type === "happy_hour" ? undefined : num(d.amount),
            min_subtotal: num(d.min_subtotal), quota: num(d.quota) ?? null,
            ...(d.type === "happy_hour" ? { start_hour: num(d.start_hour), end_hour: num(d.end_hour), days: days.length ? days : undefined } : {}),
            ...(variant_ids ? { variant_ids } : {}),
          },
        };
      }}
    />
  );
}

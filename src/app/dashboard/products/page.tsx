"use client";

import { useState } from "react";
import { CrudPage, Tabs, type Field } from "@/components/app/CrudPage";
import { PlanBadge, usePlan } from "@/components/app/plan";
import { hasFeature } from "@/lib/entitlements/plans";

export default function ProductsPage() {
  const { mode, plan } = usePlan();
  const [tab, setTab] = useState<"products" | "variants" | "categories" | "modifiers">("products");
  const full = mode === "fnb" ? "fnb_full" : "retail_full";
  const lock = (f: "fnb_full" | "retail_full") => (hasFeature(plan, f) ? undefined : <PlanBadge plan="growing" />);

  const productFields: Field[] = [
    { key: "name", label: "Nama produk", required: true },
    { key: "category_id", label: "Kategori", type: "select", ref: { table: "categories", label: "name" } },
    { key: "price", label: "Harga jual", type: "money", required: true },
    { key: "cost", label: "HPP / modal", type: "money", help: mode === "fnb" ? "Kosongkan bila dihitung dari resep bahan baku." : undefined },
    { key: "sku", label: "SKU", table: mode === "retail" },
    { key: "barcode", label: "Barcode", table: mode === "retail" },
    { key: "min_stock", label: "Stok minimum", type: "number", table: false, help: "Peringatan stok menipis di bawah angka ini." },
    { key: "variant_count", label: "Varian", type: "number", form: false },
    { key: "track_stock", label: "Lacak stok", type: "bool", table: false },
    { key: "is_active", label: "Aktif dijual", type: "bool" },
  ];
  const variantFields: Field[] = [
    { key: "product_id", label: "Produk", type: "select", ref: { table: "products", label: "name" }, required: true, createOnly: true },
    { key: "name", label: "Nama varian", required: true, placeholder: mode === "retail" ? "mis. Hitam / L" : "mis. Iced" },
    { key: "price", label: "Harga", type: "money", required: true },
    { key: "cost", label: "HPP", type: "money" },
    { key: "sku", label: "SKU" },
    { key: "barcode", label: "Barcode" },
    { key: "min_stock", label: "Stok min.", type: "number" },
    { key: "wholesale_tiers", label: "Harga grosir", type: "tiers", feature: "retail_full", help: "Format min_qty:harga, contoh 12:34000, 24:33000" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Produk & Katalog</h1>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "products", label: "Produk" },
          { id: "variants", label: mode === "retail" ? "Varian SKU & Grosir" : "Varian", badge: lock(full) },
          { id: "categories", label: "Kategori" },
          ...(mode === "fnb" ? [{ id: "modifiers" as const, label: "Modifier / Topping", badge: lock("fnb_full") }] : []),
        ]}
      />
      {tab === "products" && (
        <CrudPage title="Produk" table="products" fields={productFields} defaults={{ track_stock: true, is_active: true }}
          description="Produk sederhana otomatis punya 1 varian “Reguler”. Kuota produk mengikuti paket." />
      )}
      {tab === "variants" && (
        <CrudPage title="Varian" table="product_variants" fields={variantFields}
          description={mode === "retail" ? "Ukuran/warna dengan SKU, barcode, stok, dan harga grosir bertingkat sendiri." : "Pilihan ukuran/penyajian dengan harga sendiri."} />
      )}
      {tab === "categories" && (
        <CrudPage title="Kategori" table="categories" fields={[
          { key: "name", label: "Nama kategori", required: true },
          { key: "sort_order", label: "Urutan", type: "number" },
        ]} />
      )}
      {tab === "modifiers" && (
        <CrudPage title="Modifier" table="modifiers" feature="fnb_full" fields={[
          { key: "group_name", label: "Grup", required: true, placeholder: "mis. Gula, Topping" },
          { key: "name", label: "Pilihan", required: true, placeholder: "mis. Less Sugar" },
          { key: "price", label: "Harga tambahan", type: "money" },
          { key: "product_id", label: "Khusus produk", type: "select", ref: { table: "products", label: "name" }, help: "Kosongkan = berlaku untuk semua produk." },
          { key: "is_required", label: "Wajib dipilih", type: "bool" },
        ]} />
      )}
    </div>
  );
}

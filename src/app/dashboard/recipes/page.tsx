"use client";

import { useEffect, useState } from "react";
import { CrudPage, Tabs, type Row } from "@/components/app/CrudPage";
import { FeatureGate } from "@/components/app/plan";
import { api } from "@/lib/client-api";

export default function RecipesPage() {
  const [tab, setTab] = useState<"ingredients" | "recipes">("ingredients");
  const [variants, setVariants] = useState<Row[]>([]);
  useEffect(() => {
    Promise.all([api<Row[]>("/api/data/product_variants"), api<Row[]>("/api/data/products")])
      .then(([vs, ps]) => setVariants(vs.map((v) => ({ ...v, label: `${ps.find((p) => p.id === v.product_id)?.name ?? "?"} — ${v.name}` }))))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Bahan Baku & Resep</h1>
      <FeatureGate feature="fnb_full">
        <Tabs value={tab} onChange={setTab} tabs={[{ id: "ingredients", label: "Bahan Baku" }, { id: "recipes", label: "Resep" }]} />
        <div className="mt-4">
          {tab === "ingredients" ? (
            <CrudPage title="Bahan baku" table="ingredients" fields={[
              { key: "name", label: "Nama bahan", required: true },
              { key: "unit", label: "Satuan terkecil", required: true, placeholder: "gram / ml / pcs" },
              { key: "cost_per_unit", label: "Harga per satuan", type: "money", help: "Dipakai menghitung HPP resep." },
              { key: "min_stock", label: "Stok minimum", type: "number" },
            ]} />
          ) : (
            <CrudPage title="Komposisi resep" table="recipes"
              description="Stok bahan terpotong otomatis setiap varian terjual."
              fields={[
                { key: "variant_id", label: "Menu (varian)", type: "select", required: true, options: variants.map((v) => ({ value: v.id, label: String(v.label) })) },
                { key: "ingredient_id", label: "Bahan", type: "select", required: true, ref: { table: "ingredients", label: "name" } },
                { key: "qty", label: "Jumlah per porsi", type: "number", required: true, help: "Dalam satuan terkecil bahan." },
              ]} />
          )}
        </div>
      </FeatureGate>
    </div>
  );
}

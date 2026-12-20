"use client";

import { useState } from "react";
import { CrudPage, Tabs } from "@/components/app/CrudPage";
import { PlanBadge, usePlan } from "@/components/app/plan";
import { hasFeature } from "@/lib/entitlements/plans";

export default function OutletsPage() {
  const { mode, plan } = usePlan();
  const [tab, setTab] = useState<"outlets" | "tables">("outlets");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Outlet</h1>
      {mode === "fnb" && (
        <Tabs value={tab} onChange={setTab} tabs={[
          { id: "outlets", label: "Outlet" },
          { id: "tables", label: "Meja", badge: hasFeature(plan, "fnb_full") ? undefined : <PlanBadge plan="growing" /> },
        ]} />
      )}
      {tab === "outlets" ? (
        <CrudPage title="Outlet" table="outlets" defaults={{ mode, receipt_width: 58, rounding_step: 0 }}
          description="Pajak, service charge, pembulatan, dan lebar struk diatur per outlet."
          fields={[
            { key: "name", label: "Nama outlet", required: true },
            { key: "mode", label: "Mode", type: "select", required: true, options: [{ value: "fnb", label: "F&B" }, { value: "retail", label: "Retail" }] },
            { key: "address", label: "Alamat", table: false },
            { key: "tax_bps", label: mode === "fnb" ? "Pajak PB1 (%)" : "PPN (%)", type: "bps" },
            { key: "tax_inclusive", label: "Harga sudah termasuk pajak", type: "bool", table: false },
            { key: "service_charge_bps", label: "Service charge (%)", type: "bps" },
            { key: "rounding_step", label: "Pembulatan", type: "select", required: true, options: [
              { value: "0", label: "Tanpa" }, { value: "100", label: "Rp 100" }, { value: "500", label: "Rp 500" }, { value: "1000", label: "Rp 1.000" },
            ] },
            { key: "receipt_width", label: "Lebar struk", type: "select", required: true, options: [{ value: "58", label: "58 mm" }, { value: "80", label: "80 mm" }] },
            { key: "is_warehouse", label: "Gudang pusat", type: "bool", feature: "warehouse" },
          ]} />
      ) : (
        <CrudPage title="Meja" table="tables" feature="fnb_full" fields={[
          { key: "outlet_id", label: "Outlet", type: "select", required: true, ref: { table: "outlets", label: "name" } },
          { key: "name", label: "Nama meja", required: true },
          { key: "capacity", label: "Kapasitas", type: "number" },
        ]} />
      )}
    </div>
  );
}

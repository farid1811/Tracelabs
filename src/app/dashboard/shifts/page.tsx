"use client";

import { CrudPage, Money } from "@/components/app/CrudPage";

export default function ShiftsPage() {
  return (
    <CrudPage title="Shift Kasir" table="shifts" feature="shift" canCreate={false} canEdit={false}
      description="Shift dibuka & ditutup dari layar kasir. Selisih = uang fisik − uang seharusnya."
      fields={[
        { key: "opened_at", label: "Dibuka", type: "date" },
        { key: "closed_at", label: "Ditutup", type: "date" },
        { key: "outlet_id", label: "Outlet", type: "select", ref: { table: "outlets", label: "name" } },
        { key: "cashier_id", label: "Kasir", type: "select", ref: { table: "users_roles", label: "name" } },
        { key: "opening_cash", label: "Modal", type: "money" },
        { key: "cash_in", label: "Kas masuk", type: "money" },
        { key: "cash_out", label: "Kas keluar", type: "money" },
        { key: "expected_cash", label: "Seharusnya", type: "money" },
        { key: "actual_cash", label: "Fisik", type: "money" },
        { key: "difference", label: "Selisih", render: (r) => (r.difference === null ? <span className="text-pos-muted">Berjalan</span> : r.difference === 0 ? <span className="font-semibold text-pos-ok">Pas</span> : <b><Money value={Number(r.difference)} /></b>) },
      ]} />
  );
}

"use client";

import { useState } from "react";
import { CrudPage, Money, Tabs, useRows } from "@/components/app/CrudPage";
import { FeatureGate, PlanBadge, usePlan } from "@/components/app/plan";
import { ALL_PERMISSIONS, ROLE_PERMISSIONS } from "@/lib/permissions";
import { api } from "@/lib/client-api";
import { formatBps } from "@/lib/money";
import { hasFeature } from "@/lib/entitlements/plans";
import { commissionReport, workedMinutes } from "@/lib/pos/commission";

const ROLES = [
  { value: "owner", label: "Pemilik" },
  { value: "manager", label: "Manajer" },
  { value: "cashier", label: "Kasir" },
  { value: "staff", label: "Staf gudang/dapur" },
  { value: "custom", label: "Custom (atur izin sendiri)" },
];
const PERM_LABEL: Record<string, string> = {
  manage: "Kelola backoffice", void: "Void transaksi", refund: "Refund", price_change: "Ubah harga",
  inventory: "Stok & gudang", reports: "Laporan", pos: "Kasir", kds: "Layar dapur",
};

export default function EmployeesPage() {
  const { plan } = usePlan();
  const [tab, setTab] = useState<"staff" | "attendance" | "commission">("staff");
  const lock = (f: "attendance" | "commission") => (hasFeature(plan, f) ? undefined : <PlanBadge plan={f === "attendance" ? "growing" : "enterprise"} />);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Karyawan</h1>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: "staff", label: "Karyawan & Role" },
        { id: "attendance", label: "Absensi", badge: lock("attendance") },
        { id: "commission", label: "Komisi", badge: lock("commission") },
      ]} />
      {tab === "staff" && <Staff />}
      {tab === "attendance" && <FeatureGate feature="attendance"><Attendance /></FeatureGate>}
      {tab === "commission" && <FeatureGate feature="commission"><Commission /></FeatureGate>}
    </div>
  );
}

function Staff() {
  const { plan } = usePlan();
  const custom = hasFeature(plan, "custom_role");
  return (
    <CrudPage title="Karyawan" table="users_roles" defaults={{ role: "cashier", commission_bps: 0 }}
      description="PIN dipakai untuk ganti kasir cepat dan absensi. Izin role ditegakkan di server."
      fields={[
        { key: "name", label: "Nama", required: true },
        { key: "role", label: "Role", type: "select", options: custom ? ROLES : ROLES.slice(0, 4), required: true },
        { key: "outlet_id", label: "Outlet", type: "select", ref: { table: "outlets", label: "name" }, help: "Kosongkan = semua outlet." },
        { key: "pin", label: "PIN (4–6 digit)", table: false, placeholder: "Kosongkan bila tidak diubah" },
        { key: "has_pin", label: "PIN", form: false, render: (r) => (r.has_pin ? "Ada" : <span className="text-pos-muted">Belum</span>) },
        { key: "permissions", label: "Izin (custom role)", feature: "custom_role", hidden: (d) => d.role !== "custom",
          placeholder: ALL_PERMISSIONS.join(", "), help: `Pisahkan dengan koma: ${ALL_PERMISSIONS.map((p) => `${p} (${PERM_LABEL[p]})`).join(", ")}`,
          render: (r) => { const p = r.role === "custom" ? (r.permissions as string[]) : r.role === "owner" ? ["semua"] : ROLE_PERMISSIONS[String(r.role)] ?? []; return <span className="text-xs">{p.map((x) => PERM_LABEL[x] ?? x).join(", ") || "—"}</span>; } },
        { key: "commission_bps", label: "Komisi", type: "bps", feature: "commission" },
      ]}
      toForm={(r) => ({ ...r, permissions: ((r.permissions as string[]) ?? []).join(", ") })}
      transform={(d) => {
        const out: Record<string, unknown> = { name: d.name, role: d.role, outlet_id: d.outlet_id || null };
        if (d.pin) out.pin = String(d.pin);
        if (custom) out.permissions = d.role === "custom" ? String(d.permissions ?? "").split(",").map((p) => p.trim()).filter(Boolean) : [];
        if (d.commission_bps !== undefined) out.commission_bps = Number(d.commission_bps) || 0;
        return out;
      }}
    />
  );
}

function Attendance() {
  const { rows: logs, reload } = useRows("attendance_logs");
  const { rows: staff } = useRows("users_roles");
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const name = (id: unknown) => staff.find((u) => u.id === id)?.name ?? "—";
  const now = new Date().toISOString();
  const fmt = (v: unknown) => (v ? new Date(String(v)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : null);

  async function clock(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{ name: string; action: "in" | "out" }>("/api/attendance", { body: { pin } });
      setMsg({ ok: true, text: `${r.name} berhasil absen ${r.action === "in" ? "masuk" : "pulang"}.` });
      setPin("");
      reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={clock} className="flex flex-wrap items-end gap-2 rounded-xl border border-pos-line bg-white p-4">
        <label className="text-sm font-medium">PIN karyawan
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" type="password" autoComplete="off"
            className="mt-1 block min-h-11 w-40 rounded-lg border border-pos-line px-3 tracking-widest" />
        </label>
        <button className="min-h-11 rounded-lg bg-pos-accent px-4 font-semibold text-white hover:bg-pos-accent-hover" disabled={pin.length < 4}>Absen masuk / pulang</button>
        {msg && <p role="status" className={`text-sm ${msg.ok ? "text-pos-ok" : "text-pos-bad"}`}>{msg.text}</p>}
      </form>
      <div className="relative overflow-x-auto rounded-xl border border-pos-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-pos-bg text-left text-xs uppercase text-pos-muted">
            <tr><th className="px-3 py-2">Karyawan</th><th className="px-3 py-2">Masuk</th><th className="px-3 py-2">Pulang</th><th className="px-3 py-2 text-right">Durasi</th></tr>
          </thead>
          <tbody>
            {logs.length === 0 ? <tr><td colSpan={4} className="px-3 py-6 text-center text-pos-muted">Belum ada absensi.</td></tr> : logs.map((l) => {
              const m = workedMinutes([{ clock_in: String(l.clock_in), clock_out: (l.clock_out as string) ?? null }], now);
              return (
                <tr key={l.id} className="border-t border-pos-line">
                  <td className="px-3 py-2">{String(name(l.user_role_id))}</td>
                  <td className="px-3 py-2">{fmt(l.clock_in)}</td>
                  <td className="px-3 py-2">{fmt(l.clock_out) ?? <span className="font-medium text-pos-ok">Sedang bekerja</span>}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{Math.floor(m / 60)} j {m % 60} m</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Commission() {
  const { rows: orders } = useRows("orders");
  const { rows: staff } = useRows("users_roles");
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const inMonth = orders.filter((o) => String(o.created_at).startsWith(month)) as unknown as Parameters<typeof commissionReport>[0];
  const report = commissionReport(inMonth, staff as unknown as { id: string; name: string; commission_bps: number }[]);
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Bulan <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="ml-2 min-h-11 rounded-lg border border-pos-line px-3" /></label>
      <p className="text-sm text-pos-muted">Dasar komisi = penjualan bersih setelah diskon, tanpa pajak & service charge, dari transaksi lunas yang dilayani karyawan.</p>
      <div className="relative overflow-x-auto rounded-xl border border-pos-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-pos-bg text-left text-xs uppercase text-pos-muted">
            <tr><th className="px-3 py-2">Karyawan</th><th className="px-3 py-2 text-right">Transaksi</th><th className="px-3 py-2 text-right">Penjualan bersih</th><th className="px-3 py-2 text-right">Tarif</th><th className="px-3 py-2 text-right">Komisi</th></tr>
          </thead>
          <tbody>
            {report.map((r) => (
              <tr key={r.id} className="border-t border-pos-line">
                <td className="px-3 py-2">{r.name}</td>
                <td className="px-3 py-2 text-right tabular-nums">{r.orders}</td>
                <td className="px-3 py-2 text-right"><Money value={r.sales} /></td>
                <td className="px-3 py-2 text-right tabular-nums">{formatBps(r.commission_bps)}</td>
                <td className="px-3 py-2 text-right font-semibold"><Money value={r.commission} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


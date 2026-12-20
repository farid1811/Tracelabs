"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3, Boxes, ChefHat, ClipboardList, CreditCard, FileClock, KeyRound, LayoutDashboard, LogOut,
  Menu, Monitor, Package, Receipt, Store, Tags, Timer, Truck, Users, UtensilsCrossed, X,
} from "lucide-react";
import { api } from "@/lib/client-api";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "@/lib/data/demo-ids";
import { PLANS, PLAN_CONFIG, hasFeature, minPlanFor, type Feature, type Plan } from "@/lib/entitlements/plans";
import { PlanBadge, usePlan } from "./plan";

type Item = { href: string; label: string; icon: typeof Package; feature?: Feature; mode?: "fnb" | "retail" };

const NAV: Item[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "Produk", icon: Package },
  { href: "/dashboard/recipes", label: "Bahan & Resep", icon: UtensilsCrossed, feature: "fnb_full", mode: "fnb" },
  { href: "/dashboard/inventory", label: "Stok", icon: Boxes, feature: "stock_basic" },
  { href: "/dashboard/purchase-orders", label: "Gudang & PO", icon: Truck, feature: "purchase_order" },
  { href: "/dashboard/transactions", label: "Transaksi", icon: Receipt },
  { href: "/dashboard/shifts", label: "Shift Kasir", icon: Timer, feature: "shift" },
  { href: "/dashboard/customers", label: "Pelanggan", icon: Users, feature: "crm" },
  { href: "/dashboard/promos", label: "Promo & Voucher", icon: Tags, feature: "promo" },
  { href: "/dashboard/employees", label: "Karyawan", icon: ClipboardList },
  { href: "/dashboard/reports", label: "Laporan", icon: BarChart3 },
  { href: "/dashboard/audit", label: "Audit Log", icon: FileClock, feature: "audit_log" },
  { href: "/dashboard/api-keys", label: "API & Webhook", icon: KeyRound, feature: "api_webhook" },
  { href: "/dashboard/outlets", label: "Outlet", icon: Store },
  { href: "/dashboard/plan", label: "Paket Langganan", icon: CreditCard },
];

export function AppShell({ children, userName }: { children: ReactNode; userName: string }) {
  const { plan, mode, demo, businessName } = usePlan();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await api(demo ? "/api/demo" : "/api/auth", { body: demo ? { logout: true } : { action: "logout" } });
    router.push("/login");
  }

  const nav = (
    <nav className="flex flex-col gap-0.5 p-3" aria-label="Menu backoffice">
      {NAV.filter((i) => !i.mode || i.mode === mode).map((i) => {
        const active = i.href === "/dashboard" ? path === i.href : path.startsWith(i.href);
        const locked = i.feature && !hasFeature(plan, i.feature);
        return (
          <Link
            key={i.href}
            href={i.href}
            onClick={() => setOpen(false)}
            className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm ${active ? "bg-pos-ink2 font-semibold text-white" : "text-slate-300 hover:bg-pos-ink2 hover:text-white"}`}
          >
            <i.icon className="h-5 w-5 shrink-0" aria-hidden />
            <span className="flex-1">{i.label}</span>
            {locked && <PlanBadge plan={minPlanFor(i.feature!)} />}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-pos-bg text-pos-ink">
      <aside className={`no-print fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-pos-ink transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="font-bold text-white">TRACE <span className="text-blue-400">POS</span></Link>
          <button type="button" className="p-2 text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu"><X className="h-5 w-5" /></button>
        </div>
        <p className="truncate px-4 pb-2 text-xs text-slate-400">{businessName}</p>
        {nav}
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-pos-line bg-white px-4">
          <button type="button" className="p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu"><Menu className="h-5 w-5" /></button>
          <PlanBadge plan={plan} />
          <span className="hidden text-xs text-pos-muted sm:inline">{mode === "fnb" ? "Mode F&B" : "Mode Retail"}</span>
          <div className="flex-1" />
          {demo && <DemoSwitcher plan={plan} />}
          {mode === "fnb" && (
            <Link href="/kds" className="hidden min-h-10 items-center gap-2 rounded-lg border border-pos-line px-3 text-sm font-medium hover:bg-pos-bg sm:inline-flex">
              <ChefHat className="h-4 w-4" aria-hidden /> KDS
            </Link>
          )}
          <Link href="/pos" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-pos-accent px-3 text-sm font-semibold text-white hover:bg-pos-accent-hover">
            <Monitor className="h-4 w-4" aria-hidden /> <span className="sr-only sm:not-sr-only">Buka Kasir</span>
          </Link>
          <button type="button" onClick={logout} className="rounded-lg p-2 text-pos-muted hover:bg-pos-bg" title={`Keluar (${userName})`} aria-label="Keluar">
            <LogOut className="h-5 w-5" />
          </button>
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

function DemoSwitcher({ plan }: { plan: Plan }) {
  const [busy, setBusy] = useState(false);
  async function change(body: object) {
    setBusy(true);
    try {
      await api("/api/demo", { body });
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-dashed border-pos-warn/60 bg-amber-50 px-2 py-1 text-xs">
      <span className="hidden font-semibold text-amber-800 md:inline">Demo</span>
      <label className="sr-only" htmlFor="demo-biz">Bisnis demo</label>
      <select id="demo-biz" disabled={busy} className="hidden rounded border sm:block border-pos-line bg-white px-1 py-1" defaultValue="" onChange={(e) => e.target.value && change({ businessId: e.target.value })}>
        <option value="">Ganti bisnis…</option>
        <option value={DEMO_FNB_ID}>Kopi Senja (F&B)</option>
        <option value={DEMO_RETAIL_ID}>Toko Maju Jaya (Retail)</option>
      </select>
      <label className="sr-only" htmlFor="demo-plan">Simulasi paket</label>
      <select id="demo-plan" disabled={busy} className="rounded border border-pos-line bg-white px-1 py-1" value={plan} onChange={(e) => change({ plan: e.target.value })}>
        {PLANS.map((p) => <option key={p} value={p}>{PLAN_CONFIG[p].label}</option>)}
      </select>
    </div>
  );
}

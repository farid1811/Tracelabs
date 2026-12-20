"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3, Boxes, ChefHat, ClipboardList, CreditCard, FileClock, KeyRound, LayoutDashboard, LogOut,
  Menu, Monitor, Package, Receipt, Store, Tags, Timer, Truck, Users, UtensilsCrossed, Wallet, X,
} from "lucide-react";
import { api } from "@/lib/client-api";
import { DEMO_FNB_ID, DEMO_RETAIL_ID } from "@/lib/data/demo-ids";
import { PLANS, PLAN_CONFIG, hasFeature, minPlanFor, type Feature, type Plan } from "@/lib/entitlements/plans";
import { PlanBadge, usePlan } from "./plan";

type Item = { href: string; label: string; icon: typeof Package; feature?: Feature; mode?: "fnb" | "retail"; hideLocked?: boolean };

const NAV: { title: string; items: Item[] }[] = [
  {
    title: "Utama",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/transactions", label: "Transaksi", icon: Receipt },
      { href: "/dashboard/shifts", label: "Shift Kasir", icon: Timer, feature: "shift" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { href: "/dashboard/products", label: "Produk", icon: Package },
      { href: "/dashboard/recipes", label: "Bahan & Resep", icon: UtensilsCrossed, feature: "fnb_full", mode: "fnb" },
      { href: "/dashboard/inventory", label: "Stok", icon: Boxes, feature: "stock_basic" },
      { href: "/dashboard/purchase-orders", label: "Gudang & Pembelian", icon: Truck, feature: "purchase_order", hideLocked: true },
    ],
  },
  {
    title: "Pelanggan & Tim",
    items: [
      { href: "/dashboard/customers", label: "Pelanggan", icon: Users, feature: "crm" },
      { href: "/dashboard/promos", label: "Promo & Voucher", icon: Tags, feature: "promo" },
      { href: "/dashboard/employees", label: "Karyawan", icon: ClipboardList },
    ],
  },
  {
    title: "Laporan & Pengaturan",
    items: [
      { href: "/dashboard/reports", label: "Laporan", icon: BarChart3 },
      { href: "/dashboard/settings/payments", label: "Pembayaran & Bank", icon: Wallet },
      { href: "/dashboard/outlets", label: "Outlet", icon: Store },
      { href: "/dashboard/plan", label: "Paket Langganan", icon: CreditCard },
      { href: "/dashboard/audit", label: "Riwayat Aktivitas", icon: FileClock, feature: "audit_log", hideLocked: true },
      { href: "/dashboard/api-keys", label: "Integrasi (API)", icon: KeyRound, feature: "api_webhook", hideLocked: true },
    ],
  },
];

export function AppShell({ children, userName }: { children: ReactNode; userName: string }) {
  const { plan, mode, demo, businessName, businessId } = usePlan();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await api(demo ? "/api/demo" : "/api/auth", { body: demo ? { logout: true } : { action: "logout" } });
    router.push("/login");
  }

  const nav = (
    <nav className="flex flex-col gap-4 p-3" aria-label="Menu backoffice">
      {NAV.map((g) => (
        <div key={g.title} className="flex flex-col gap-0.5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g.title}</p>
          {g.items.filter((i) => (!i.mode || i.mode === mode) && !(i.hideLocked && i.feature && !hasFeature(plan, i.feature))).map((i) => {
            const active = i.href === "/dashboard" ? path === i.href : path.startsWith(i.href);
            const locked = i.feature && !hasFeature(plan, i.feature);
            return (
              <Link
                key={i.href}
                href={i.href}
                onClick={() => setOpen(false)}
                className={`relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150 ${active ? "bg-pos-ink2 font-semibold text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-blue-400" : "text-slate-300 hover:bg-pos-ink2 hover:text-white"}`}
              >
                <i.icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="flex-1">{i.label}</span>
                {locked && <PlanBadge plan={minPlanFor(i.feature!)} />}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-pos-bg text-pos-ink">
      <aside className={`no-print fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-pos-ink transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="font-bold text-white">TRACE <span className="text-blue-400">POS</span></Link>
          <button type="button" className="p-2 text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu"><X className="h-5 w-5" /></button>
        </div>
        <p className="truncate px-4 pb-2 text-xs text-slate-400">{businessName}</p>
        {demo && <MobileDemoSwitch current={businessId} />}
        {nav}
      </aside>
      {open && <div className="anim-fade fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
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

const DEMO_BIZ = [
  { id: DEMO_FNB_ID, label: "Kopi Senja (F&B)" },
  { id: DEMO_RETAIL_ID, label: "Toko Maju Jaya (Retail)" },
];

function useDemoChange() {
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
  return { busy, change };
}

/** Di HP select bisnis di header disembunyikan (sempit) → tombol besar di menu samping. */
function MobileDemoSwitch({ current }: { current?: string }) {
  const { busy, change } = useDemoChange();
  return (
    <div className="mx-3 mb-2 rounded-lg border border-dashed border-amber-400/50 p-2 sm:hidden" role="group" aria-label="Ganti bisnis demo">
      <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">Ganti bisnis demo</p>
      {DEMO_BIZ.map((b) => (
        <button key={b.id} type="button" disabled={busy || b.id === current} aria-current={b.id === current ? "true" : undefined}
          onClick={() => change({ businessId: b.id })}
          className="flex min-h-11 w-full items-center justify-between rounded-md px-2 text-left text-sm text-slate-200 hover:bg-pos-ink2 disabled:cursor-default aria-[current=true]:bg-pos-ink2 aria-[current=true]:font-semibold aria-[current=true]:text-white">
          {b.label}
          {b.id === current && <span className="text-[11px] text-slate-400">aktif</span>}
        </button>
      ))}
    </div>
  );
}

function DemoSwitcher({ plan }: { plan: Plan }) {
  const { busy, change } = useDemoChange();
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-dashed border-pos-warn/60 bg-amber-50 px-2 py-1 text-xs">
      <span className="hidden font-semibold text-amber-800 md:inline">Demo</span>
      <label className="sr-only" htmlFor="demo-biz">Bisnis demo</label>
      <select id="demo-biz" disabled={busy} className="hidden rounded border sm:block border-pos-line bg-white px-1 py-1" defaultValue="" onChange={(e) => e.target.value && change({ businessId: e.target.value })}>
        <option value="">Ganti bisnis…</option>
        {DEMO_BIZ.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
      </select>
      <label className="sr-only" htmlFor="demo-plan">Simulasi paket</label>
      <select id="demo-plan" disabled={busy} className="rounded border border-pos-line bg-white px-1 py-1" value={plan} onChange={(e) => change({ plan: e.target.value })}>
        {PLANS.map((p) => <option key={p} value={p}>{PLAN_CONFIG[p].label}</option>)}
      </select>
    </div>
  );
}

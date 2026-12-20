"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Camera, CheckCircle2, ClipboardList, Minus, Plus, RefreshCw, Save, ScanBarcode, Search, Timer, Trash2, UserRound, Wifi, WifiOff, X,
} from "lucide-react";
import { openUpgrade } from "@/components/app/plan";
import type { Feature } from "@/lib/entitlements/plans";
import type { OrderType, SelectedModifier, WholesaleTier } from "@/lib/data/types";
import { formatRupiah } from "@/lib/money";
import { queueOrder, setMeta, type LocalProduct, type LocalVariant, type PendingOrder, type ReceiptData } from "@/lib/offline/db";
import { retryFailed } from "@/lib/offline/sync";
import { computeCart, tierPrice, type Discount, type PaymentInput } from "@/lib/pos/cart";
import type { OrderPayload } from "@/lib/pos/payload";
import { extraDiscount } from "@/lib/pos/promo";
import { escposBytes, receiptText } from "@/lib/pos/receipt";
import { PaymentPanel } from "./PaymentPanel";
import { ReceiptView, printIfPaired } from "./ReceiptView";
import { ShiftPanel } from "./ShiftPanel";
import { usePosData } from "./usePos";

export type Line = {
  key: string;
  variant_id: string;
  name: string;
  base_price: number;
  tiers: WholesaleTier[];
  modifiers: SelectedModifier[];
  qty: number;
  discount: Discount;
  note: string;
};
export type Cart = {
  client_tx_id: string;
  created_at: string;
  lines: Line[];
  order_type: OrderType;
  table_id: string | null;
  customer_id: string | null;
  order_discount: Discount;
  promo_code: string | null;
  points_redeemed: number;
};
const emptyCart = (): Cart => ({
  client_tx_id: crypto.randomUUID(), created_at: new Date().toISOString(), lines: [], order_type: "takeaway",
  table_id: null, customer_id: null, order_discount: null, promo_code: null, points_redeemed: 0,
});
const lineName = (p: LocalProduct, v: LocalVariant) => (p.variants.length > 1 ? `${p.name} (${v.name})` : p.name);

export function PosApp() {
  const d = usePosData();
  const { db, catalog } = d;
  const has = (f: Feature) => !!catalog?.features.includes(f);
  const outlet = catalog?.outlets.find((o) => o.id === d.outletId) ?? catalog?.outlets[0];
  const fnb = catalog?.business.mode === "fnb";

  const [cart, setCart] = useState<Cart>(emptyCart);
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);
  const [sheet, setSheet] = useState<LocalProduct | null>(null);
  const [editing, setEditing] = useState<Line | null>(null);
  const [panel, setPanel] = useState<null | "pay" | "shift" | "bills" | "pin" | "camera" | "discount" | "failed">(null);
  // transaksi terakhir: banner "Lunas · Kembalian" tetap tampil, keranjang sudah kosong untuk pembeli berikutnya
  const [receipt, setReceipt] = useState<{ data: ReceiptData; phone?: string | null; open: boolean; printed: boolean } | null>(null);
  const [mobileCart, setMobileCart] = useState(false);
  const search = useRef<HTMLInputElement>(null);

  const settings = outlet
    ? { serviceBps: outlet.service_charge_bps, taxBps: outlet.tax_bps, taxInclusive: outlet.tax_inclusive, roundingStep: outlet.rounding_step }
    : { serviceBps: 0, taxBps: 0, taxInclusive: false, roundingStep: 0 };
  const base = computeCart(cart.lines.map((l) => ({ ...l })), cart.order_discount, settings);
  const customer = d.customers.find((c) => c.id === cart.customer_id);
  // sama persis dengan validasi server (order-hooks) agar total tidak ditolak
  const extra = extraDiscount({
    promos: catalog?.promos ?? [],
    lines: cart.lines.map((l, i) => ({ variant_id: l.variant_id, qty: l.qty, line_total: base.lines[i].line_total })),
    net: base.net,
    code: cart.promo_code,
    pointsRequested: cart.points_redeemed,
    pointsAvailable: customer?.points ?? 0,
    at: cart.created_at,
  });
  const totals = extra.amount ? computeCart(cart.lines.map((l) => ({ ...l })), cart.order_discount, settings, extra.amount) : base;
  const itemCount = cart.lines.reduce((t, l) => t + l.qty, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return d.products.filter((p) => (!category || p.category_id === category) && (!q || p.name.toLowerCase().includes(q) || p.barcodes.some((b) => b.toLowerCase() === q)));
  }, [d.products, category, query]);

  const modifiersFor = (p: LocalProduct) => (catalog?.modifiers ?? []).filter((m) => !m.product_id || m.product_id === p.id);

  function show(ok: boolean, text: string) {
    setFlash({ ok, text });
    setTimeout(() => setFlash(null), 1500);
  }

  function addLine(p: LocalProduct, v: LocalVariant, modifiers: SelectedModifier[] = [], qty = 1, note = "") {
    setCart((c) => {
      const key = `${v.id}|${modifiers.map((m) => m.id).sort().join(",")}|${note}`;
      const found = c.lines.find((l) => l.key === key);
      const lines = found
        ? c.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [...c.lines, { key, variant_id: v.id, name: lineName(p, v), base_price: v.price, tiers: v.wholesale_tiers, modifiers, qty, discount: null, note }];
      return { ...c, lines };
    });
  }

  function tapProduct(p: LocalProduct) {
    if (p.variants.length > 1 || (fnb && modifiersFor(p).length)) setSheet(p);
    else addLine(p, p.variants[0]);
  }

  /** Barcode/SKU dari scanner USB, kamera, atau Enter di kolom cari. */
  function scan(code: string) {
    const c = code.trim();
    if (!c) return false;
    for (const p of d.products) {
      const v = p.variants.find((x) => x.barcode === c || x.sku === c);
      if (v) {
        addLine(p, v);
        show(true, `+ ${lineName(p, v)}`);
        return true;
      }
    }
    show(false, `Barcode ${c} tidak ditemukan`);
    return false;
  }

  // shift wajib (paket dgn fitur shift): tawarkan buka shift sekali saat kasir dibuka, bukan saat pembeli sudah menunggu bayar
  const askedShift = useRef(false);
  const shiftNeeded = !!catalog && has("shift") && d.shiftId === null;
  useEffect(() => {
    if (!shiftNeeded || askedShift.current) return;
    askedShift.current = true;
    setPanel((p) => p ?? "shift");
  }, [shiftNeeded]);

  // dari tombol "Buka/Tutup Shift" di dashboard
  useEffect(() => {
    if (!location.search.includes("panel=shift")) return;
    history.replaceState(null, "", "/pos");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca query sekali saat halaman dibuka
    setPanel("shift");
  }, []);

  // Scanner USB berperilaku seperti keyboard cepat + Enter; tangkap juga saat fokus tidak di input.
  useEffect(() => {
    let buf = "";
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (panel || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT") return;
      const now = Date.now();
      if (now - last > 80) buf = "";
      last = now;
      if (e.key === "Enter" && buf.length >= 4) {
        e.preventDefault(); // jangan ikut "mengklik" tombol yang sedang fokus
        scan(buf);
        buf = "";
      } else if (e.key.length === 1) buf += e.key;
      if (e.key === "F2") search.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const usageBlocked = () => {
    const u = catalog?.usage;
    return !!u?.limit && u.transactions + d.pending >= u.limit;
  };

  function payload(status: "open" | "paid", payments: PaymentInput[]): OrderPayload {
    return {
      client_tx_id: cart.client_tx_id,
      outlet_id: outlet!.id,
      shift_id: has("shift") ? d.shiftId ?? null : null,
      order_type: fnb ? cart.order_type : "takeaway",
      table_id: cart.table_id,
      customer_id: cart.customer_id,
      cashier_id: d.cashier?.id ?? null,
      status,
      created_at: cart.created_at,
      note: null,
      items: cart.lines.map((l) => ({
        variant_id: l.variant_id, name: l.name, qty: l.qty, unit_price: tierPrice(l.base_price, l.tiers, l.qty), modifiers: l.modifiers, discount: l.discount, note: l.note || null,
      })),
      order_discount: cart.order_discount,
      promo_code: cart.promo_code,
      points_redeemed: extra.points,
      payments,
      total: totals.total,
    };
  }

  function receiptData(change: number, payments: PaymentInput[] = []): ReceiptData {
    return {
      number: cart.client_tx_id.slice(0, 8).toUpperCase(),
      outletName: outlet?.name ?? "",
      outletAddress: outlet?.address ?? null,
      cashier: d.cashier?.name ?? catalog?.user.name ?? "Kasir",
      customer: d.customers.find((c) => c.id === cart.customer_id)?.name ?? null,
      table: catalog?.tables.find((t) => t.id === cart.table_id)?.name ?? null,
      lines: cart.lines.map((l, i) => ({ name: l.name, qty: l.qty, unit_price: totals.lines[i].unit_price, modifiers: l.modifiers, line_total: totals.lines[i].line_total, discount: totals.lines[i].discount, note: l.note })),
      subtotal: totals.subtotal, discount_total: totals.discount_total, service_charge: totals.service_charge, tax_total: totals.tax_total,
      taxInclusive: settings.taxInclusive, rounding: totals.rounding, total: totals.total, change,
      payments: payments.map((p) => ({ method: p.method, amount: p.amount, provider: p.provider ?? null, reference: p.reference ?? null })),
    };
  }

  async function save(status: "open" | "paid", payments: PaymentInput[] = [], change = 0) {
    const p = payload(status, payments);
    const r = receiptData(change, payments);
    await queueOrder(db, p, r);
    if (status === "paid") {
      // estimasi stok lokal; angka pasti dihitung server saat sync
      for (const it of p.items) {
        const prod = d.products.find((x) => x.variants.some((v) => v.id === it.variant_id));
        if (prod?.track_stock) await db.localProducts.update(prod.id, { variants: prod.variants.map((v) => (v.id === it.variant_id ? { ...v, stock: v.stock - it.qty } : v)) });
      }
    }
    d.sync();
    return r;
  }

  async function openPay() {
    if (!cart.lines.length) return;
    if (extra.error) return show(false, extra.error);
    if (usageBlocked()) return openUpgrade("pos_basic");
    if (has("shift") && !d.shift) return setPanel("shift");
    setPanel("pay");
  }

  async function saveBill() {
    if (!has("fnb_full")) return openUpgrade("fnb_full");
    if (!cart.lines.length) return;
    await save("open");
    show(true, "Bill disimpan");
    setCart(emptyCart());
  }

  function loadBill(o: PendingOrder) {
    const p = o.payload;
    setCart({
      client_tx_id: p.client_tx_id, created_at: p.created_at, order_type: p.order_type, table_id: p.table_id ?? null, customer_id: p.customer_id ?? null,
      order_discount: p.order_discount ?? null, promo_code: p.promo_code ?? null, points_redeemed: p.points_redeemed,
      lines: p.items.map((it) => {
        const prod = d.products.find((x) => x.variants.some((v) => v.id === it.variant_id));
        const v = prod?.variants.find((x) => x.id === it.variant_id);
        return { key: crypto.randomUUID(), variant_id: it.variant_id, name: it.name, base_price: v?.price ?? it.unit_price, tiers: v?.wholesale_tiers ?? [], modifiers: it.modifiers, qty: it.qty, discount: it.discount ?? null, note: it.note ?? "" };
      }),
    });
    setPanel(null);
  }

  /** Pisah bill per item: baris dipindah ke open bill baru. */
  async function splitLine(line: Line) {
    const rest = cart.lines.filter((l) => l.key !== line.key);
    if (!rest.length) return;
    const moved = { ...cart, client_tx_id: crypto.randomUUID(), created_at: new Date().toISOString(), lines: [line] };
    const t = computeCart([line], null, settings);
    await queueOrder(db, {
      ...payload("open", []), client_tx_id: moved.client_tx_id, created_at: moved.created_at, order_discount: null, promo_code: null, points_redeemed: 0,
      items: [{ variant_id: line.variant_id, name: line.name, qty: line.qty, unit_price: tierPrice(line.base_price, line.tiers, line.qty), modifiers: line.modifiers, discount: line.discount, note: line.note || null }],
      total: t.total,
    }, { ...receiptData(0), number: moved.client_tx_id.slice(0, 8).toUpperCase() });
    setCart({ ...cart, lines: rest });
    setEditing(null);
    show(true, "Item dipindah ke bill baru");
    d.sync();
  }

  if (!catalog || !outlet) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pos-bg p-6 text-center">
        <div>
          <p className="font-semibold">{d.loadError || (d.online ? "Memuat katalog…" : "Offline dan katalog belum pernah dimuat di perangkat ini.")}</p>
          <Link href="/dashboard" className="mt-3 inline-block text-pos-accent">Kembali ke backoffice</Link>
        </div>
      </div>
    );
  }

  const cartPanel = (
    <section className="flex h-full flex-col bg-white" aria-label="Keranjang">
      <div className="space-y-2 border-b border-pos-line p-3">
        {fnb && (
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-pos-bg p-1 text-sm" role="radiogroup" aria-label="Tipe order">
            {(["dine_in", "takeaway", "delivery"] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={cart.order_type === t} onClick={() => setCart({ ...cart, order_type: t })}
                className={`min-h-10 rounded-md font-medium ${cart.order_type === t ? "bg-white shadow-sm" : "text-pos-muted"}`}>
                {t === "dine_in" ? "Dine-in" : t === "takeaway" ? "Takeaway" : "Delivery"}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          {fnb && cart.order_type === "dine_in" && (
            <select aria-label="Meja" value={cart.table_id ?? ""} onChange={(e) => (has("fnb_full") ? setCart({ ...cart, table_id: e.target.value || null }) : openUpgrade("fnb_full"))}
              className="min-h-10 flex-1 rounded-lg border border-pos-line px-2 text-sm">
              <option value="">Pilih meja</option>
              {catalog.tables.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          )}
          <select aria-label="Pelanggan" value={cart.customer_id ?? ""} onChange={(e) => (has("crm") ? setCart({ ...cart, customer_id: e.target.value || null, points_redeemed: 0 }) : openUpgrade("crm"))}
            className="min-h-10 flex-1 rounded-lg border border-pos-line px-2 text-sm">
            <option value="">Pelanggan umum</option>
            {d.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.points} poin</option>)}
          </select>
        </div>
      </div>
      <ul className="flex-1 divide-y divide-pos-line overflow-y-auto">
        {cart.lines.length === 0 && <li className="p-6 text-center text-sm text-pos-muted">Keranjang kosong. Ketuk produk atau scan barcode.</li>}
        {cart.lines.map((l, i) => (
          <li key={l.key} className="anim-fade-up flex items-center gap-2 px-3 py-2">
            <button type="button" onClick={() => setEditing(l)} className="min-w-0 flex-1 text-left">
              <span className="block truncate text-sm font-medium">{l.name}</span>
              {l.modifiers.length > 0 && <span className="block truncate text-xs text-pos-muted">+ {l.modifiers.map((m) => m.name).join(", ")}</span>}
              {l.note && <span className="block truncate text-xs italic text-pos-muted">{l.note}</span>}
              <span className="block text-xs tabular-nums text-pos-muted">
                {formatRupiah(totals.lines[i].unit_price)}{totals.lines[i].unit_price < l.base_price ? " (grosir)" : ""}
                {totals.lines[i].discount ? ` · diskon ${formatRupiah(totals.lines[i].discount)}` : ""}
              </span>
            </button>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Kurangi jumlah" onClick={() => setCart({ ...cart, lines: cart.lines.flatMap((x) => (x.key === l.key ? (x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []) : [x])) })}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-pos-line"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center tabular-nums">{l.qty}</span>
              <button type="button" aria-label="Tambah jumlah" onClick={() => setCart({ ...cart, lines: cart.lines.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x)) })}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-pos-line"><Plus className="h-4 w-4" /></button>
            </div>
            <span className="w-24 text-right text-sm font-semibold tabular-nums">{formatRupiah(totals.lines[i].line_total)}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t border-pos-line p-3 text-sm tabular-nums">
        <Row label="Subtotal" value={totals.subtotal} />
        {totals.order_discount > 0 && <Row label={extra.label ? `Diskon (${extra.label}${extra.points ? ` + ${extra.points} poin` : ""})` : extra.points ? `Diskon (${extra.points} poin)` : "Diskon nota"} value={-totals.order_discount} />}
        {extra.error && <p role="alert" className="text-sm text-pos-bad">{extra.error}</p>}
        {totals.service_charge > 0 && <Row label="Service charge" value={totals.service_charge} />}
        {totals.tax_total > 0 && <Row label={settings.taxInclusive ? "Pajak (termasuk)" : "Pajak"} value={totals.tax_total} />}
        {totals.rounding !== 0 && <Row label="Pembulatan" value={totals.rounding} />}
        <div className="flex items-center justify-between pt-1 text-xl font-bold"><span>Total</span><span>{formatRupiah(totals.total)}</span></div>
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={() => setPanel("discount")} className="min-h-11 flex-1 rounded-lg border border-pos-line text-sm font-medium">Diskon / Voucher</button>
          {fnb && (
            <button type="button" onClick={saveBill} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-lg border border-pos-line text-sm font-medium">
              <Save className="h-4 w-4" aria-hidden /> Simpan Pesanan
            </button>
          )}
          {cart.lines.length > 0 && (
            <button type="button" aria-label="Kosongkan keranjang" onClick={() => confirm("Kosongkan keranjang?") && setCart(emptyCart())} className="min-h-11 rounded-lg border border-pos-line px-3 text-pos-bad">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="button" onClick={openPay} disabled={!cart.lines.length}
          className="mt-2 min-h-[52px] w-full rounded-xl bg-pos-accent text-lg font-bold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-pos-accent-hover active:scale-[0.99] disabled:bg-slate-300">
          Bayar {formatRupiah(totals.total)}
        </button>
      </div>
    </section>
  );

  return (
    <div className="flex h-dvh flex-col bg-pos-bg text-pos-ink">
      <header className="flex h-14 shrink-0 items-center gap-2 overflow-hidden bg-pos-ink px-3 text-white">
        <Link href="/dashboard" className="rounded-lg p-2 hover:bg-pos-ink2" aria-label="Kembali ke backoffice"><ArrowLeft className="h-5 w-5" /></Link>
        <select aria-label="Outlet" value={outlet.id} onChange={async (e) => { await setMeta(db, "outletId", e.target.value); d.loadCatalog(e.target.value); }}
          className="min-w-0 max-w-[40vw] truncate rounded bg-pos-ink2 px-2 py-1 text-sm">
          {catalog.outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <button type="button" onClick={() => setPanel("pin")} className="hidden items-center gap-1 rounded-lg px-2 py-1 text-sm hover:bg-pos-ink2 sm:inline-flex">
          <UserRound className="h-4 w-4" aria-hidden /> {d.cashier?.name ?? catalog.user.name}
        </button>
        <button type="button" onClick={() => (has("shift") ? setPanel("shift") : openUpgrade("shift"))} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm hover:bg-pos-ink2">
          <Timer className="h-4 w-4" aria-hidden /> <span className="hidden md:inline">{d.shift ? "Shift aktif" : "Buka shift"}</span>
        </button>
        {fnb && (
          <button type="button" onClick={() => setPanel("bills")} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm hover:bg-pos-ink2">
            <ClipboardList className="h-4 w-4" aria-hidden /> <span className="hidden md:inline">Pesanan Tersimpan</span> <span className="tabular-nums">({d.openBills.length})</span>
          </button>
        )}
        <div className="flex-1" />
        <span role="status" className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${d.online ? (d.pending || d.syncing ? "bg-amber-500/20 text-amber-200" : "bg-emerald-500/20 text-emerald-200") : "bg-red-500/25 text-red-200"}`}>
          {d.syncing ? <RefreshCw className="h-3.5 w-3.5" aria-hidden /> : d.online ? <Wifi className="h-3.5 w-3.5" aria-hidden /> : <WifiOff className="h-3.5 w-3.5" aria-hidden />}
          <span className="sr-only sm:not-sr-only">{d.syncing ? "Menyinkronkan…" : d.online ? "Online" : "Offline"}{d.pending ? ` — ${d.pending} transaksi menunggu sinkron` : ""}</span>
          {d.pending > 0 && <span className="tabular-nums sm:hidden" aria-hidden>{d.pending}</span>}
          {d.syncing && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" aria-hidden />}
        </span>
        {d.failed.length > 0 && (
          <button type="button" onClick={() => setPanel("failed")} className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold">{d.failed.length} gagal</button>
        )}
        {d.pending > 0 && d.online && (
          <button type="button" onClick={d.sync} disabled={d.syncing} className="inline-flex items-center gap-1 rounded-lg bg-pos-accent px-2.5 py-1.5 text-xs font-semibold">
            <RefreshCw className={`h-3.5 w-3.5 ${d.syncing ? "animate-spin" : ""}`} aria-hidden /> <span className="sr-only md:not-sr-only">Sinkronkan Sekarang</span>
          </button>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <section className="flex min-w-0 flex-1 flex-col lg:basis-[65%]" aria-label="Produk">
          <div className="flex gap-2 p-3">
            <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); if (scan(query)) setQuery(""); }}>
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-pos-muted" aria-hidden />
              <input ref={search} autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari produk atau scan barcode" aria-label="Cari produk atau scan barcode"
                className="min-h-12 w-full rounded-xl border border-pos-line bg-white pl-10 pr-3" />
            </form>
            <button type="button" onClick={() => setPanel("camera")} className="flex min-h-12 items-center gap-2 rounded-xl border border-pos-line bg-white px-3 text-sm font-semibold hover:border-pos-accent">
              <Camera className="h-5 w-5" aria-hidden /> <span className="sr-only sm:not-sr-only">Scan Barcode</span>
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto px-3 pb-2" role="tablist" aria-label="Kategori">
            {[{ id: null, name: "Semua" }, ...d.categories].map((c) => (
              <button key={c.id ?? "all"} type="button" role="tab" aria-selected={category === c.id} onClick={() => setCategory(c.id)}
                className={`min-h-10 whitespace-nowrap rounded-full px-4 text-sm font-medium ${category === c.id ? "bg-pos-ink text-white" : "border border-pos-line bg-white"}`}>
                {c.name}
              </button>
            ))}
          </div>
          <div className="grid flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto p-3 pb-24 sm:grid-cols-3 lg:grid-cols-4 lg:pb-3">
            {shown.map((p) => {
              const stock = p.variants.reduce((t, v) => t + v.stock, 0);
              const low = p.track_stock && catalog.business.mode === "retail" && p.variants.some((v) => v.stock <= v.min_stock);
              const prices = p.variants.map((v) => v.price);
              return (
                <button key={p.id} type="button" onClick={() => tapProduct(p)} className="flex min-h-24 flex-col overflow-hidden rounded-xl border border-pos-line bg-white text-left transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-pos-accent hover:shadow-sm active:translate-y-0 active:scale-[0.98]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- data URL kecil dari katalog offline */}
                  {p.image && <img src={p.image} alt="" className="aspect-[4/3] w-full object-cover" />}
                  <span className="flex flex-1 flex-col p-3 pt-2">
                  <span className="line-clamp-2 text-sm font-semibold">{p.name}</span>
                  <span className="mt-auto pt-2 text-sm tabular-nums text-pos-muted">
                    {formatRupiah(Math.min(...prices))}{prices.some((x) => x !== prices[0]) ? "+" : ""}
                  </span>
                  {low && <span className={`mt-1 w-fit rounded px-1.5 text-[11px] font-semibold ${stock <= 0 ? "bg-red-100 text-pos-bad" : "bg-amber-100 text-amber-800"}`}>{stock <= 0 ? "Stok habis" : p.variants.length > 1 ? "Ada varian menipis" : `Stok menipis (${stock})`}</span>}
                  </span>
                </button>
              );
            })}
            {shown.length === 0 && <p className="col-span-full p-6 text-center text-sm text-pos-muted">Produk tidak ditemukan.</p>}
          </div>
        </section>
        <aside className="hidden w-[35%] min-w-80 border-l border-pos-line lg:block">{cartPanel}</aside>
      </div>

      {/* HP: bar keranjang bawah */}
      <div className="fixed inset-x-0 bottom-0 border-t border-pos-line bg-white p-3 lg:hidden">
        <button type="button" onClick={() => setMobileCart(true)} className="flex min-h-[52px] w-full items-center justify-between rounded-xl bg-pos-accent px-4 font-bold text-white">
          <span className="tabular-nums">{itemCount} item · {formatRupiah(totals.total)}</span><span>Lihat & Bayar</span>
        </button>
      </div>
      {mobileCart && (
        <div className="anim-pop fixed inset-0 z-40 flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Keranjang">
          <div className="flex h-12 items-center justify-between border-b border-pos-line px-3">
            <span className="font-bold">Keranjang</span>
            <button type="button" onClick={() => setMobileCart(false)} className="p-2" aria-label="Tutup"><X className="h-5 w-5" /></button>
          </div>
          <div className="min-h-0 flex-1">{cartPanel}</div>
        </div>
      )}

      {flash && (
        <div role="status" className={`anim-fade fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg ${flash.ok ? "bg-pos-ok" : "bg-pos-bad"}`}>{flash.text}</div>
      )}

      {sheet && <ItemSheet product={sheet} modifiers={fnb && has("fnb_full") ? modifiersFor(sheet) : []} onClose={() => setSheet(null)} onAdd={(v, m, q, n) => { addLine(sheet, v, m, q, n); setSheet(null); }} />}
      {editing && (
        <LineEditor line={editing} canSplit={fnb && has("fnb_full") && cart.lines.length > 1} onClose={() => setEditing(null)} onSplit={() => splitLine(editing)}
          onSave={(l) => { setCart({ ...cart, lines: l.qty > 0 ? cart.lines.map((x) => (x.key === l.key ? l : x)) : cart.lines.filter((x) => x.key !== l.key) }); setEditing(null); }} />
      )}
      {panel === "discount" && (
        <DiscountPanel cart={cart} hasPromo={has("promo")} hasCrm={has("crm")} points={d.customers.find((c) => c.id === cart.customer_id)?.points ?? 0}
          onClose={() => setPanel(null)} onApply={(c) => { setCart(c); setPanel(null); }} />
      )}
      {panel === "pay" && (
        <PaymentPanel total={totals.total} config={catalog.payment} onClose={() => setPanel(null)} onPaid={async (payments, change) => {
          const r = await save("paid", payments, change);
          setReceipt({ data: r, phone: d.customers.find((c) => c.id === cart.customer_id)?.phone, open: false, printed: false });
          setCart(emptyCart());
          setPanel(null);
          setMobileCart(false);
          search.current?.focus();
          if (await printIfPaired(escposBytes(receiptText(r, outlet.receipt_width, !has("receipt_no_watermark")))))
            setReceipt((x) => (x?.data === r ? { ...x, printed: true } : x));
        }} />
      )}
      {panel === "shift" && <ShiftPanel db={db} shift={d.shift} outletId={outlet.id} cashier={d.cashier ?? null} onClose={() => setPanel(null)} onSynced={d.sync} />}
      {panel === "pin" && <PinPanel onClose={() => setPanel(null)} onOk={async (u) => { await setMeta(db, "cashier", u); setPanel(null); show(true, `Kasir: ${u.name}`); }} online={d.online} />}
      {panel === "camera" && <CameraScanner onClose={() => setPanel(null)} onCode={(c) => { const ok = scan(c); if (ok) setPanel(null); return ok; }} />}
      {panel === "bills" && (
        <Modal title="Pesanan Tersimpan" onClose={() => setPanel(null)}>
          {d.openBills.length === 0 ? <p className="text-sm text-pos-muted">Belum ada bill tersimpan.</p> : (
            <ul className="divide-y divide-pos-line">
              {d.openBills.map((o) => (
                <li key={o.client_tx_id}>
                  <button type="button" onClick={() => loadBill(o)} className="flex min-h-14 w-full items-center justify-between gap-2 py-2 text-left">
                    <span>
                      <span className="block font-medium">{o.receipt.table ?? (o.payload.order_type === "dine_in" ? "Dine-in" : o.payload.order_type === "delivery" ? "Delivery" : "Takeaway")} · #{o.receipt.number}</span>
                      <span className="block text-xs text-pos-muted">{o.payload.items.length} item · {new Date(o.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{formatRupiah(o.payload.total)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
      {panel === "failed" && (
        <Modal title="Gagal sinkron" onClose={() => setPanel(null)}>
          <ul className="space-y-2 text-sm">
            {d.failed.map((o) => (
              <li key={o.client_tx_id} className="rounded-lg border border-pos-line p-2">
                <b>#{o.receipt.number}</b> · {formatRupiah(o.payload.total)}
                <p className="text-pos-bad">{o.last_error}</p>
              </li>
            ))}
          </ul>
          <button type="button" onClick={async () => { await retryFailed(db); d.sync(); setPanel(null); }} className="mt-3 min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white">Coba kirim ulang</button>
        </Modal>
      )}
      {receipt && !receipt.open && (
        <div role="status" aria-label="Transaksi terakhir" className="anim-fade-up fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-lg items-center gap-3 rounded-xl bg-emerald-700 p-3 text-white shadow-lg lg:bottom-4">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Lunas {formatRupiah(receipt.data.total)}{receipt.printed ? " · struk tercetak" : ""}</p>
            {receipt.data.change > 0 && <p className="text-xl font-bold tabular-nums">Kembalian {formatRupiah(receipt.data.change)}</p>}
          </div>
          <button type="button" onClick={() => setReceipt({ ...receipt, open: true })} className="min-h-11 rounded-lg bg-white px-3 text-sm font-semibold text-emerald-700">Struk</button>
          <button type="button" onClick={() => setReceipt(null)} className="rounded-lg p-2 hover:bg-white/15" aria-label="Tutup pemberitahuan"><X className="h-5 w-5" /></button>
        </div>
      )}
      {receipt?.open && (
        <ReceiptView receipt={receipt.data} width={outlet.receipt_width} watermark={!has("receipt_no_watermark")} canWhatsapp={has("receipt_whatsapp")} phone={receipt.phone}
          onNew={() => { setReceipt({ ...receipt, open: false }); search.current?.focus(); }} />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return <div className="flex justify-between text-pos-muted"><span>{label}</span><span className={value < 0 ? "text-pos-ok" : ""}>{formatRupiah(value)}</span></div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-pos-ink/60 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-pop max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ItemSheet({ product, modifiers, onClose, onAdd }: {
  product: LocalProduct;
  modifiers: { id: string; group_name: string; name: string; price: number }[];
  onClose: () => void;
  onAdd: (v: LocalVariant, m: SelectedModifier[], qty: number, note: string) => void;
}) {
  const [variant, setVariant] = useState(product.variants[0]);
  const [picked, setPicked] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const groups = [...new Set(modifiers.map((m) => m.group_name))];
  return (
    <Modal title={product.name} onClose={onClose}>
      {product.variants.length > 1 && (
        <fieldset className="mb-3">
          <legend className="mb-1 text-sm font-semibold">Varian</legend>
          <div className="grid grid-cols-2 gap-2">
            {product.variants.map((v) => (
              <button key={v.id} type="button" onClick={() => setVariant(v)} aria-pressed={variant.id === v.id}
                className={`min-h-12 rounded-lg border-2 px-2 text-sm ${variant.id === v.id ? "border-pos-accent bg-blue-50" : "border-pos-line"}`}>
                {v.name} · <span className="tabular-nums">{formatRupiah(v.price)}</span>{v.stock <= 0 ? " · habis" : ""}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {groups.map((g) => (
        <fieldset key={g} className="mb-3">
          <legend className="mb-1 text-sm font-semibold">{g}</legend>
          {modifiers.filter((m) => m.group_name === g).map((m) => (
            <label key={m.id} className="flex min-h-11 items-center justify-between gap-2 border-b border-pos-line text-sm">
              <span className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={picked.includes(m.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, m.id] : picked.filter((x) => x !== m.id))} />
                {m.name}
              </span>
              {m.price > 0 && <span className="tabular-nums text-pos-muted">+{formatRupiah(m.price)}</span>}
            </label>
          ))}
        </fieldset>
      ))}
      {modifiers.length > 0 && <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan dapur (mis. tanpa es)" aria-label="Catatan dapur" className="mb-3 min-h-11 w-full rounded-lg border border-pos-line px-3 text-sm" />}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-12 w-12 items-center justify-center rounded-lg border border-pos-line" aria-label="Kurangi jumlah"><Minus className="h-4 w-4" /></button>
        <span className="w-8 text-center text-lg tabular-nums">{qty}</span>
        <button type="button" onClick={() => setQty(qty + 1)} className="flex h-12 w-12 items-center justify-center rounded-lg border border-pos-line" aria-label="Tambah jumlah"><Plus className="h-4 w-4" /></button>
        <button type="button" onClick={() => onAdd(variant, modifiers.filter((m) => picked.includes(m.id)).map(({ id, name, price }) => ({ id, name, price })), qty, note)}
          className="min-h-12 flex-1 rounded-lg bg-pos-accent font-semibold text-white">Tambah</button>
      </div>
    </Modal>
  );
}

function LineEditor({ line, canSplit, onClose, onSave, onSplit }: { line: Line; canSplit: boolean; onClose: () => void; onSave: (l: Line) => void; onSplit: () => void }) {
  const [l, setL] = useState(line);
  return (
    <Modal title={line.name} onClose={onClose}>
      <label className="block text-sm font-medium">Jumlah
        <input type="number" min={0} value={l.qty} onChange={(e) => setL({ ...l, qty: Math.max(0, Math.round(Number(e.target.value))) })} className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3 tabular-nums" />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-sm font-medium">Diskon item
          <select value={l.discount?.type ?? "nominal"} onChange={(e) => setL({ ...l, discount: { type: e.target.value as "percent" | "nominal", value: l.discount?.value ?? 0 } })} className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-2">
            <option value="nominal">Rupiah</option><option value="percent">Persen</option>
          </select>
        </label>
        <label className="text-sm font-medium">Nilai
          <input inputMode="numeric" value={l.discount ? (l.discount.type === "percent" ? l.discount.value / 100 : l.discount.value) : ""}
            onChange={(e) => { const n = Number(e.target.value.replace(/[^\d.]/g, "")) || 0; const type = l.discount?.type ?? "nominal"; setL({ ...l, discount: { type, value: Math.round(type === "percent" ? Math.min(n, 100) * 100 : n) } }); }}
            className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3 tabular-nums" />
        </label>
      </div>
      <input value={l.note} onChange={(e) => setL({ ...l, note: e.target.value })} placeholder="Catatan" aria-label="Catatan" className="mt-3 min-h-11 w-full rounded-lg border border-pos-line px-3 text-sm" />
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => onSave({ ...l, qty: 0 })} className="min-h-12 rounded-lg border border-pos-line px-4 text-pos-bad">Hapus</button>
        {canSplit && <button type="button" onClick={onSplit} className="min-h-12 rounded-lg border border-pos-line px-3 text-sm">Pisah Tagihan</button>}
        <button type="button" onClick={() => onSave(l)} className="min-h-12 flex-1 rounded-lg bg-pos-accent font-semibold text-white">Simpan</button>
      </div>
    </Modal>
  );
}

function DiscountPanel({ cart, hasPromo, hasCrm, points, onClose, onApply }: { cart: Cart; hasPromo: boolean; hasCrm: boolean; points: number; onClose: () => void; onApply: (c: Cart) => void }) {
  const [type, setType] = useState<"percent" | "nominal">(cart.order_discount?.type ?? "percent");
  const [value, setValue] = useState(cart.order_discount ? String(cart.order_discount.type === "percent" ? cart.order_discount.value / 100 : cart.order_discount.value) : "");
  const [code, setCode] = useState(cart.promo_code ?? "");
  const [pts, setPts] = useState(String(cart.points_redeemed || ""));
  const n = Number(value) || 0;
  return (
    <Modal title="Diskon nota & voucher" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Jenis diskon" value={type} onChange={(e) => setType(e.target.value as "percent" | "nominal")} className="min-h-12 rounded-lg border border-pos-line px-2">
          <option value="percent">Persen (%)</option><option value="nominal">Rupiah</option>
        </select>
        <input aria-label="Nilai diskon" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ""))} className="min-h-12 rounded-lg border border-pos-line px-3 tabular-nums" placeholder="0" />
      </div>
      <label className="mt-3 block text-sm font-medium">Kode voucher
        <input value={code} onChange={(e) => (hasPromo ? setCode(e.target.value.toUpperCase()) : openUpgrade("promo"))} placeholder="mis. HEMAT10" className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3 uppercase" />
      </label>
      {hasCrm && cart.customer_id && (
        <label className="mt-3 block text-sm font-medium">Tukar poin (punya {points} poin, 1 poin = Rp 100)
          <input inputMode="numeric" value={pts} onChange={(e) => setPts(String(Math.min(points, Number(e.target.value.replace(/\D/g, "")) || 0)))} className="mt-1 min-h-12 w-full rounded-lg border border-pos-line px-3 tabular-nums" />
        </label>
      )}
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => onApply({ ...cart, order_discount: null, promo_code: null, points_redeemed: 0 })} className="min-h-12 rounded-lg border border-pos-line px-4">Hapus</button>
        <button type="button" className="min-h-12 flex-1 rounded-lg bg-pos-accent font-semibold text-white"
          onClick={() => onApply({ ...cart, order_discount: n > 0 ? { type, value: Math.round(type === "percent" ? Math.min(n, 100) * 100 : n) } : null, promo_code: code.trim() || null, points_redeemed: Number(pts) || 0 })}>
          Terapkan
        </button>
      </div>
    </Modal>
  );
}

function PinPanel({ onClose, onOk, online }: { onClose: () => void; onOk: (u: { id: string; name: string }) => void; online: boolean }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  async function submit(p: string) {
    try {
      const res = await fetch("/api/pos/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: p }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onOk({ id: data.id, name: data.name });
    } catch (e) {
      setErr((e as Error).message);
      setPin("");
    }
  }
  return (
    <Modal title="Ganti kasir" onClose={onClose}>
      {!online && <p className="mb-2 text-sm text-pos-warn">Ganti kasir butuh koneksi internet.</p>}
      <p className="text-center text-3xl tracking-[0.5em] tabular-nums" aria-live="polite">{pin.replace(/./g, "•") || "····"}</p>
      {err && <p role="alert" className="text-center text-sm text-pos-bad">{err}</p>}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"].map((k) => (
          <button key={k} type="button" disabled={!online} className="min-h-14 rounded-xl border border-pos-line text-xl font-semibold disabled:opacity-40"
            onClick={() => (k === "C" ? setPin("") : k === "OK" ? submit(pin) : pin.length < 6 && setPin(pin + k))}>{k}</button>
        ))}
      </div>
    </Modal>
  );
}

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

function cameraError(e: unknown) {
  const name = (e as Error)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") return "Izin kamera ditolak. Ketuk ikon gembok di address bar → izinkan Kamera, lalu buka scan lagi. Atau ketik barcode di bawah.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "Kamera tidak ditemukan di perangkat ini. Ketik barcode di bawah.";
  if (name === "NotReadableError") return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.";
  return "Kamera tidak bisa dibuka. Ketik barcode di bawah.";
}

function CameraScanner({ onClose, onCode }: { onClose: () => void; onCode: (c: string) => boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const handler = useRef(onCode);
  useEffect(() => { handler.current = onCode; });
  const supported = typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices && isSecureContext;
  const [err, setErr] = useState(
    supported ? "" : typeof window !== "undefined" && !isSecureContext ? "Scan kamera butuh koneksi aman (https). Ketik barcode di bawah." : "Browser ini belum mendukung scan kamera (coba Chrome di Android). Ketik barcode di bawah.",
  );
  const [ready, setReady] = useState(false);
  const [manual, setManual] = useState("");
  useEffect(() => {
    if (!supported) return;
    let stream: MediaStream | null = null;
    let stop = false;
    let lastCode = "";
    let lastAt = 0;
    const Ctor = (window as unknown as { BarcodeDetector: new (o: object) => Detector }).BarcodeDetector;
    const detector = new Ctor({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(async (s) => {
      stream = s;
      if (stop || !video.current) return s.getTracks().forEach((t) => t.stop());
      video.current.srcObject = s;
      await video.current.play().catch(() => {});
      setReady(true);
      const tick = async () => {
        if (stop || !video.current) return;
        const [hit] = await detector.detect(video.current).catch(() => []);
        // kode tak dikenal: tetap scan, tapi jangan spam pesan untuk kode yang sama
        if (hit && (hit.rawValue !== lastCode || Date.now() - lastAt > 2500)) {
          lastCode = hit.rawValue;
          lastAt = Date.now();
          if (handler.current(hit.rawValue)) return;
        }
        setTimeout(tick, 120);
      };
      tick();
    }, (e) => setErr(cameraError(e)));
    return () => {
      stop = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [supported]);
  return (
    <Modal title="Scan Barcode" onClose={onClose}>
      {supported && !err && (
        <>
          <p className="mb-2 text-sm text-pos-muted">{ready ? "Arahkan barcode ke kotak. Produk otomatis masuk keranjang." : "Meminta izin kamera… pilih \"Izinkan\" bila browser bertanya."}</p>
          <div className="relative overflow-hidden rounded-lg bg-black">
            <video ref={video} className="aspect-video w-full object-cover" muted playsInline />
            <div aria-hidden className="pointer-events-none absolute inset-x-[12%] inset-y-[28%] rounded-lg border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
          </div>
        </>
      )}
      {err && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{err}</p>}
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (handler.current(manual)) setManual(""); }}>
        <ScanBarcode className="mt-3 h-5 w-5 shrink-0 text-pos-muted" aria-hidden />
        <input value={manual} onChange={(e) => setManual(e.target.value)} inputMode="numeric" placeholder="Atau ketik nomor barcode" aria-label="Ketik nomor barcode" className="min-h-12 min-w-0 flex-1 rounded-lg border border-pos-line px-3" />
        <button className="min-h-12 rounded-lg bg-pos-accent px-4 font-semibold text-white">Tambah</button>
      </form>
    </Modal>
  );
}

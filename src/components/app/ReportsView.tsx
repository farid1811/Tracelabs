"use client";

import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, FileSpreadsheet, Lock, Printer } from "lucide-react";
import { Money } from "@/components/app/CrudPage";
import { PlanBadge, openUpgrade, useFeature } from "@/components/app/plan";
import { ReportSkeleton } from "@/components/app/Skeleton";
import { api } from "@/lib/client-api";
import type { ReportResponse } from "@/lib/data/reports";
import { minPlanFor, type Feature } from "@/lib/entitlements/plans";
import { formatRupiah } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/pos/cart";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
const shift = (d: string, days: number) => new Date(Date.parse(`${d}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const short = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : n >= 1000 ? `${Math.round(n / 1000)} rb` : String(n));
const PRESETS = [
  { label: "Hari ini", days: 0 },
  { label: "7 hari", days: 6 },
  { label: "30 hari", days: 29 },
];

export function ReportsView({ compact = false }: { compact?: boolean }) {
  const [range, setRange] = useState(() => ({ from: shift(today(), compact ? -6 : -29), to: today() }));
  const [outlet, setOutlet] = useState("");
  const [r, setR] = useState<ReportResponse | null>(null);
  const [error, setError] = useState("");
  const canExport = { csv: useFeature("export_csv"), full: useFeature("export_excel_pdf") };
  const query = `from=${range.from}&to=${range.to}${outlet ? `&outlet=${outlet}` : ""}`;

  const load = useCallback(async () => {
    try {
      setR(await api<ReportResponse>(`/api/reports?${query}`));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [query]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- muat laporan saat filter berubah
    load();
  }, [load]);

  const exportAs = (format: "csv" | "xls") => {
    if (!(format === "csv" ? canExport.csv : canExport.full)) return openUpgrade(format === "csv" ? "export_csv" : "export_excel_pdf");
    const a = document.createElement("a"); // unduhan file, bukan navigasi halaman
    a.href = `/api/reports/export?format=${format}&${query}`;
    a.click();
  };

  if (error) return <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-pos-bad">{error}</p>;
  if (!r) return <ReportSkeleton />;
  const outletName = (id: string) => r.outlets.find((o) => o.id === id)?.name ?? "—";
  const dailyOnly = r.locked.includes("report_gross_profit");

  return (
    <div className="space-y-4">
      {/* filter dalam satu baris di atas grafik */}
      <div className="no-print flex flex-wrap items-end gap-2">
        <div className="flex gap-1" role="group" aria-label="Rentang cepat">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" disabled={dailyOnly && p.days > 0}
              onClick={() => setRange({ from: shift(today(), -p.days), to: today() })}
              className={`min-h-10 rounded-lg border px-3 text-sm transition-colors duration-150 disabled:opacity-40 ${range.to === today() && range.from === shift(today(), -p.days) ? "border-pos-accent bg-pos-accent/10 font-semibold text-pos-accent" : "border-pos-line bg-white"}`}>
              {p.label}
            </button>
          ))}
        </div>
        {!compact && (
          <>
            <label className="text-xs text-pos-muted">Dari<input type="date" value={r.from} disabled={dailyOnly} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} className="ml-1 min-h-10 rounded-lg border border-pos-line px-2 text-sm text-pos-ink" /></label>
            <label className="text-xs text-pos-muted">Sampai<input type="date" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} disabled={dailyOnly} className="ml-1 min-h-10 rounded-lg border border-pos-line px-2 text-sm text-pos-ink" /></label>
          </>
        )}
        {r.outlets.length > 1 && (
          <select aria-label="Outlet" value={outlet || r.outletId || ""} onChange={(e) => setOutlet(e.target.value)} className="min-h-10 rounded-lg border border-pos-line bg-white px-2 text-sm">
            {!r.locked.includes("report_consolidated") && <option value="">Semua outlet (konsolidasi)</option>}
            {r.outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        )}
        {!compact && (
          <div className="ml-auto flex gap-1">
            <ExportButton label="CSV" icon={<Download className="h-4 w-4" />} locked={!canExport.csv} onClick={() => exportAs("csv")} />
            <ExportButton label="Excel" icon={<FileSpreadsheet className="h-4 w-4" />} locked={!canExport.full} onClick={() => exportAs("xls")} />
            <ExportButton label="PDF" icon={<Printer className="h-4 w-4" />} locked={!canExport.full} onClick={() => (canExport.full ? window.print() : openUpgrade("export_excel_pdf"))} />
          </div>
        )}
      </div>
      {dailyOnly && <p className="no-print text-xs text-pos-muted">Paket Trial hanya menampilkan laporan harian. <button type="button" className="font-semibold text-pos-accent underline" onClick={() => openUpgrade("report_gross_profit")}>Upgrade</button> untuk rentang tanggal & laba.</p>}

      <div className="print-area space-y-4">
        <p className="hidden text-sm print:block">Laporan {r.from} s/d {r.to} · {r.outletId ? outletName(r.outletId) : "Semua outlet"}</p>
        {!compact && <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
          <Kpi label="Omzet" value={r.revenue} money />
          <Kpi label="Transaksi" value={r.transactions} />
          <Kpi label="Rata-rata transaksi" value={r.avgTicket} money />
          <Kpi label="Untung kotor" value={r.grossProfit} money feature="report_gross_profit" />
        </section>}

        <section className="rounded-xl border border-pos-line bg-white p-4">
          <h2 className="font-semibold">Omzet harian</h2>
          <div className="mt-2 h-56" role="img" aria-label={`Grafik omzet harian ${r.from} sampai ${r.to}; rincian di tabel penjualan harian.`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={r.byDay} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke="var(--color-pos-line)" />
                <XAxis dataKey="date" tickFormatter={(d: string) => `${Number(d.slice(8))}/${Number(d.slice(5, 7))}`} tick={{ fontSize: 11, fill: "var(--color-pos-muted)" }} tickLine={false} axisLine={false} minTickGap={12} />
                <YAxis tickFormatter={short} tick={{ fontSize: 11, fill: "var(--color-pos-muted)" }} tickLine={false} axisLine={false} width={48} />
                <Tooltip cursor={{ fill: "var(--color-pos-bg)" }} formatter={(v) => [formatRupiah(Number(v)), "Omzet"]}
                  labelFormatter={(d) => new Date(`${d}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })} />
                <Bar dataKey="revenue" fill="var(--color-pos-accent)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {!compact && (
          <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <Table title="Metode pembayaran" head={["Metode", "Nominal", "Porsi"]}
              rows={r.byPayment.map((p) => [METHOD_LABEL[p.method] ?? p.method, <Money key="m" value={p.amount} />, <Share key="s" part={p.amount} whole={r.revenue} />])} />
            <Table title="Produk terlaris" head={["Produk", "Qty", "Penjualan"]}
              rows={r.topItems.map((i) => [i.name, i.qty, <Money key="m" value={i.revenue} />])} />
            <Pnl r={r} />
            <section className="rounded-xl border border-pos-line bg-white p-4">
              <h2 className="font-semibold">Shift & selisih kas</h2>
              {r.shifts ? (
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <dt className="text-pos-muted">Shift ditutup</dt><dd className="text-right tabular-nums">{r.shifts.count}</dd>
                  <dt className="text-pos-muted">Total selisih</dt><dd className="text-right font-semibold"><Money value={r.shifts.difference} /></dd>
                  <dt className="text-pos-muted">Shift kurang / lebih</dt><dd className="text-right tabular-nums">{r.shifts.short} / {r.shifts.over}</dd>
                </dl>
              ) : <Locked feature="shift" />}
            </section>
            <section className="rounded-xl border border-pos-line bg-white p-4 lg:col-span-2">
              <h2 className="font-semibold">Perbandingan outlet</h2>
              {r.locked.includes("report_multi_outlet") ? <Locked feature="report_multi_outlet" /> : (
                <TableBody head={["Outlet", "Omzet", "Transaksi", "Untung kotor", "Porsi omzet"]}
                  rows={r.byOutlet.map((o) => [outletName(o.outlet_id), <Money key="m" value={o.revenue} />, o.transactions, r.grossProfit === null ? "—" : <Money key="g" value={o.grossProfit} />, <Share key="s" part={o.revenue} whole={r.byOutlet.reduce((t, x) => t + x.revenue, 0)} />])} />
              )}
            </section>
            <Table title="Penjualan harian" head={["Tanggal", "Omzet", "Transaksi"]} className="lg:col-span-2"
              rows={[...r.byDay].reverse().map((d) => [new Date(`${d.date}T00:00:00`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" }), <Money key="m" value={d.revenue} />, d.transactions])} />
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ label, value, money, feature }: { label: string; value: number | null; money?: boolean; feature?: Feature }) {
  return (
    <div className="rounded-xl border border-pos-line bg-white p-4">
      <p className="text-xs text-pos-muted">{label}</p>
      {value === null && feature ? (
        <button type="button" onClick={() => openUpgrade(feature)} className="mt-1 inline-flex items-center gap-1.5 text-sm text-pos-muted hover:text-pos-accent"><Lock className="h-4 w-4" /> <PlanBadge plan={minPlanFor(feature)} /></button>
      ) : (
        <p className="mt-1 text-xl font-bold tabular-nums">{money ? formatRupiah(value ?? 0) : (value ?? 0).toLocaleString("id-ID")}</p>
      )}
    </div>
  );
}

function Pnl({ r }: { r: ReportResponse }) {
  const row = (label: string, v: number | null, strong = false) => (
    <><dt className={strong ? "font-semibold" : "text-pos-muted"}>{label}</dt><dd className={`text-right ${strong ? "font-bold" : ""}`}>{v === null ? "—" : <Money value={v} />}</dd></>
  );
  return (
    <section className="rounded-xl border border-pos-line bg-white p-4">
      <h2 className="font-semibold">Untung kotor vs untung bersih</h2>
      {r.grossProfit === null ? <Locked feature="report_gross_profit" /> : (
        <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5 text-sm">
          {row("Omzet (termasuk pajak)", r.revenue)}
          {row("Pajak", -r.tax)}
          {row("Penjualan bersih", r.netSales)}
          {row("Modal barang terjual", r.cogs === null ? null : -r.cogs)}
          {row("Untung kotor", r.grossProfit, true)}
          {r.netProfit === null ? (
            <dd className="col-span-2 mt-2"><Locked feature="report_pnl" /></dd>
          ) : (
            <>
              {row("Beban operasional (kas keluar)", -(r.opex ?? 0))}
              {row("Untung bersih", r.netProfit, true)}
            </>
          )}
        </dl>
      )}
    </section>
  );
}

function Locked({ feature }: { feature: Feature }) {
  return (
    <button type="button" onClick={() => openUpgrade(feature)} className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-pos-line p-3 text-left text-sm text-pos-muted hover:border-pos-accent">
      <Lock className="h-4 w-4 shrink-0" /> Tersedia di paket <PlanBadge plan={minPlanFor(feature)} />
    </button>
  );
}

function Share({ part, whole }: { part: number; whole: number }) {
  const pct = whole ? Math.round((part / whole) * 100) : 0;
  return (
    <span className="flex items-center justify-end gap-2">
      <span className="h-1.5 w-16 rounded bg-pos-bg" aria-hidden><span className="block h-1.5 rounded bg-pos-accent" style={{ width: `${pct}%` }} /></span>
      <span className="w-9 tabular-nums">{pct}%</span>
    </span>
  );
}

function ExportButton({ label, icon, locked, onClick }: { label: string; icon: React.ReactNode; locked: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Export ${label}${locked ? " (terkunci)" : ""}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-pos-line bg-white px-3 text-sm hover:border-pos-accent">
      {locked ? <Lock className="h-4 w-4 text-pos-muted" /> : icon} {label}
    </button>
  );
}

type Cell = React.ReactNode;
function Table({ title, head, rows, className = "" }: { title: string; head: string[]; rows: Cell[][]; className?: string }) {
  return (
    <section className={`rounded-xl border border-pos-line bg-white p-4 ${className}`}>
      <h2 className="font-semibold">{title}</h2>
      <TableBody head={head} rows={rows} />
    </section>
  );
}
function TableBody({ head, rows }: { head: string[]; rows: Cell[][] }) {
  return (
    <div className="mt-2 max-h-80 overflow-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-pos-muted"><tr>{head.map((h, i) => <th key={h} className={`py-1.5 font-semibold ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 ? <tr><td colSpan={head.length} className="py-4 text-center text-pos-muted">Belum ada data.</td></tr> : rows.map((r, i) => (
            <tr key={i} className="border-t border-pos-line">{r.map((c, j) => <td key={j} className={`py-1.5 ${j ? "text-right tabular-nums" : ""}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

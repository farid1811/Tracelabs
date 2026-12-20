// Agregasi laporan murni (integer Rupiah). Hanya order lunas; void/refund tidak dihitung.
type O = { id: string; outlet_id: string; status: string; created_at: string; total: number; tax_total: number; service_charge: number; rounding: number; discount_total: number; cogs: number };
type I = { order_id: string; name: string; qty: number; line_total: number };
type P = { order_id: string; method: string; amount: number };
type C = { outlet_id: string; type: "in" | "out"; amount: number; created_at: string };

/** Tanggal kalender WIB (YYYY-MM-DD). */
export const wibDate = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date(iso));

/** Penjualan bersih = total − pajak − pembulatan (service charge termasuk pendapatan). */
export const netSales = (o: O) => o.total - o.tax_total - o.rounding;

export function aggregate(input: { orders: O[]; items: I[]; payments: P[]; cash: C[]; from: string; to: string; outletId?: string | null }) {
  const inRange = (iso: string) => { const d = wibDate(iso); return d >= input.from && d <= input.to; };
  const orders = input.orders.filter((o) => o.status === "paid" && inRange(o.created_at) && (!input.outletId || o.outlet_id === input.outletId));
  const ids = new Set(orders.map((o) => o.id));
  const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((t, x) => t + f(x), 0);

  const revenue = sum(orders, (o) => o.total);
  const net = sum(orders, netSales);
  const cogs = sum(orders, (o) => o.cogs);
  const opex = sum(input.cash.filter((c) => c.type === "out" && inRange(c.created_at) && (!input.outletId || c.outlet_id === input.outletId)), (c) => c.amount);
  const grossProfit = net - cogs;

  const byDay = new Map<string, { date: string; revenue: number; transactions: number }>();
  for (let d = new Date(`${input.from}T00:00:00Z`); d.toISOString().slice(0, 10) <= input.to; d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10);
    byDay.set(k, { date: k, revenue: 0, transactions: 0 });
  }
  for (const o of orders) { const r = byDay.get(wibDate(o.created_at))!; r.revenue += o.total; r.transactions++; }

  const group = <T,>(xs: T[], key: (x: T) => string, val: (x: T) => number) => {
    const m = new Map<string, number>();
    for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + val(x));
    return m;
  };
  const pays = input.payments.filter((p) => ids.has(p.order_id));
  const items = input.items.filter((i) => ids.has(i.order_id));
  const qty = group(items, (i) => i.name, (i) => i.qty);
  const itemRevenue = group(items, (i) => i.name, (i) => i.line_total);

  const outlets = [...new Set(orders.map((o) => o.outlet_id))].map((id) => {
    const mine = orders.filter((o) => o.outlet_id === id);
    const n = sum(mine, netSales);
    const c = sum(mine, (o) => o.cogs);
    return { outlet_id: id, revenue: sum(mine, (o) => o.total), transactions: mine.length, grossProfit: n - c };
  });

  return {
    revenue,
    transactions: orders.length,
    avgTicket: orders.length ? Math.round(revenue / orders.length) : 0,
    discount: sum(orders, (o) => o.discount_total),
    tax: sum(orders, (o) => o.tax_total),
    serviceCharge: sum(orders, (o) => o.service_charge),
    netSales: net,
    cogs,
    grossProfit,
    opex,
    netProfit: grossProfit - opex,
    byDay: [...byDay.values()],
    byPayment: [...group(pays, (p) => p.method, (p) => p.amount)].map(([method, amount]) => ({ method, amount })).sort((a, b) => b.amount - a.amount),
    topItems: [...qty].map(([name, q]) => ({ name, qty: q, revenue: itemRevenue.get(name) ?? 0 })).sort((a, b) => b.qty - a.qty).slice(0, 10),
    byOutlet: outlets.sort((a, b) => b.revenue - a.revenue),
  };
}
export type Report = ReturnType<typeof aggregate>;

// ===== Export =====
// Sel diawali = + - @ bisa dieksekusi sebagai formula oleh Excel → diberi awalan '.
const safe = (v: unknown) => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) && !/^-?\d+$/.test(s) ? `'${s}` : s; };

export function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => { const s = safe(c); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\r\n");
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Excel 2003 XML (SpreadsheetML): dibuka Excel/LibreOffice tanpa dependency tambahan. */
export function toSpreadsheetML(sheets: { name: string; rows: (string | number)[][] }[]) {
  const cell = (c: string | number) => typeof c === "number" ? `<Cell><Data ss:Type="Number">${c}</Data></Cell>` : `<Cell><Data ss:Type="String">${xml(safe(c))}</Data></Cell>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${sheets.map((s) => `<Worksheet ss:Name="${xml(s.name.slice(0, 31))}"><Table>
${s.rows.map((r) => `<Row>${r.map(cell).join("")}</Row>`).join("\n")}
</Table></Worksheet>`).join("\n")}
</Workbook>`;
}

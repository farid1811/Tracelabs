import { z } from "zod";
import { assertCan, withSession } from "@/lib/api";
import { exportSheets, loadReport } from "@/lib/data/reports";
import { assertFeature } from "@/lib/entitlements/server";
import { toCsv, toSpreadsheetML } from "@/lib/reports/aggregate";

const fmt = z.enum(["csv", "xls"]);

/** CSV (paket UMKM) berisi daftar transaksi; Excel (paket Growing) berisi semua lembar laporan. */
export const GET = withSession(async (s, req) => {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const format = fmt.parse(params.format);
  assertFeature(s, format === "csv" ? "export_csv" : "export_excel_pdf");
  assertCan(s, "reports");
  const sheets = exportSheets(await loadReport(s, params));
  const name = `laporan-${params.from}_${params.to}`;
  const body = format === "csv" ? "\uFEFF" + toCsv(sheets.find((x) => x.name === "Transaksi")!.rows) : toSpreadsheetML(sheets);
  return new Response(body, {
    headers: {
      "content-type": format === "csv" ? "text/csv; charset=utf-8" : "application/vnd.ms-excel; charset=utf-8",
      "content-disposition": `attachment; filename="${name}.${format}"`,
    },
  });
});

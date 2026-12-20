"use client";

import { useState } from "react";
import { FileUp, X } from "lucide-react";
import { api } from "@/lib/client-api";
import { parseCsv } from "@/lib/csv";
import { IMPORT_TEMPLATE, excelFileError, rowsFromCsv, type ImportRow } from "@/lib/data/product-import";
import { formatRupiah } from "@/lib/money";

/** Impor produk dari file CSV (Excel: Simpan Sebagai → CSV). */
export function ImportProducts({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [imported, setImported] = useState(false);
  // muat ulang tabel saat modal ditutup (tabel di-remount, modal ini ikut di-remount)
  const close = () => { setOpen(false); setRows(null); setErrors([]); setMsg(null); if (imported) onDone(); };

  async function upload() {
    if (!rows?.length) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ created: number; skipped: string[]; stopped?: string }>("/api/products/import", { body: { rows } });
      const parts = [`${r.created} produk ditambahkan`];
      if (r.skipped.length) parts.push(`${r.skipped.length} dilewati karena namanya sudah ada`);
      if (r.stopped) parts.push(`berhenti: ${r.stopped}`);
      setMsg({ ok: !r.stopped, text: parts.join(" · ") + "." });
      setRows(null);
      setImported((x) => x || r.created > 0);
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-pos-line bg-white px-4 text-sm font-semibold hover:border-pos-accent">
        <FileUp className="h-4 w-4" aria-hidden /> Impor dari Excel
      </button>
      {open && (
        <div className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-pos-ink/60 sm:items-center" role="dialog" aria-modal="true" aria-label="Impor produk">
          <div className="anim-slide-in max-h-[92vh] w-full max-w-lg overflow-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Impor produk dari Excel</h2>
              <button type="button" onClick={close} className="rounded p-2 hover:bg-pos-bg" aria-label="Tutup"><X className="h-5 w-5" /></button>
            </div>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-pos-muted">
              <li>
                <a download="contoh-produk-trace.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(IMPORT_TEMPLATE)}`} className="font-semibold text-pos-accent underline">Unduh contoh file</a>, buka di Excel/Google Sheets.
              </li>
              <li>Isi satu produk per baris. Wajib: <b>nama</b> dan <b>harga</b>.</li>
              <li>Simpan sebagai <b>CSV</b> lalu pilih file di bawah.</li>
            </ol>
            <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-pos-line text-sm font-medium hover:border-pos-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pos-accent">
              Pilih file CSV
              <input type="file" accept=".csv,text/csv" className="sr-only" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                e.target.value = ""; // pilih file yang sama lagi tetap memicu onChange
                const text = await f.text();
                const res = rowsFromCsv(parseCsv(text));
                const fileError = excelFileError(f.name, text.slice(0, 4)) ?? res.fileError;
                setRows(fileError ? null : res.rows.slice(0, 500));
                setErrors(res.rows.length > 500 ? [...res.errors, "Maksimal 500 produk per impor; sisanya diabaikan."] : res.errors);
                setMsg(fileError ? { ok: false, text: fileError } : null);
              }} />
            </label>
            {errors.length > 0 && (
              <div role="alert" className="mt-3 max-h-32 overflow-auto rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-semibold">{errors.length} baris perlu diperbaiki (tidak ikut diimpor):</p>
                <ul className="mt-1 list-disc pl-4">{errors.slice(0, 20).map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            {rows && rows.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium">{rows.length} produk siap diimpor:</p>
                <ul className="mt-1 max-h-40 divide-y divide-pos-line overflow-auto rounded-lg border border-pos-line text-sm">
                  {rows.slice(0, 50).map((r, i) => (
                    <li key={i} className="flex justify-between gap-2 px-3 py-1.5"><span className="truncate">{r.name}{r.category && <span className="text-pos-muted"> · {r.category}</span>}</span><span className="tabular-nums">{formatRupiah(r.price)}</span></li>
                  ))}
                </ul>
                <button type="button" disabled={busy} onClick={upload} className="mt-3 min-h-12 w-full rounded-lg bg-pos-accent font-semibold text-white disabled:opacity-50">
                  {busy ? "Mengimpor…" : `Impor ${rows.length} produk`}
                </button>
              </div>
            )}
            {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-3 rounded-lg p-3 text-sm ${msg.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-pos-bad"}`}>{msg.text}</p>}
          </div>
        </div>
      )}
    </>
  );
}

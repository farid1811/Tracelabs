import { z } from "zod";

export const IMPORT_COLUMNS = ["nama", "kategori", "harga", "modal", "kode_barang", "barcode", "stok_minimum"] as const;
export const IMPORT_TEMPLATE = `${IMPORT_COLUMNS.join(";")}\nEs Teh Manis;Minuman;5000;1500;;;0\nBeras 5 kg;Sembako;75000;68000;BRS-5;8991001000019;10\n`;

// angka gaya Indonesia: "Rp 75.000" / "75.000" / "75000" → 75000 (tanpa desimal: uang = integer Rupiah)
const rupiah = (v: string) => (v.trim() === "" ? undefined : Number(v.replace(/rp|\s|\./gi, "").replace(/,\d*$/, "")));

export const importRowSchema = z.object({
  name: z.string().trim().min(1, "nama kosong").max(120),
  category: z.string().trim().max(60).optional(),
  price: z.number({ error: "harga bukan angka" }).int().min(0).max(1_000_000_000_000),
  cost: z.number().int().min(0).max(1_000_000_000_000).optional(),
  sku: z.string().trim().max(40).optional(),
  barcode: z.string().trim().max(40).optional(),
  min_stock: z.number().int().min(0).optional(),
});
export type ImportRow = z.infer<typeof importRowSchema>;

/** Baris CSV (dengan judul kolom) → baris produk valid + daftar error per nomor baris. */
export function rowsFromCsv(table: string[][]) {
  const [head = [], ...body] = table;
  const col = Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase().replace(/\s+/g, "_"), i]));
  if (col.nama === undefined || col.harga === undefined)
    return { rows: [], errors: [], fileError: "Kolom wajib \"nama\" dan \"harga\" tidak ditemukan di baris pertama. Pakai contoh file sebagai acuan." };
  if (!body.length) return { rows: [], errors: [], fileError: "File belum berisi produk. Isi minimal satu produk di bawah baris judul kolom." };
  const get = (r: string[], k: string) => (col[k] === undefined ? "" : (r[col[k]] ?? "").trim());
  const rows: ImportRow[] = [];
  const errors: string[] = [];
  body.forEach((r, i) => {
    const parsed = importRowSchema.safeParse({
      name: get(r, "nama"),
      category: get(r, "kategori") || undefined,
      price: rupiah(get(r, "harga")),
      cost: rupiah(get(r, "modal")),
      sku: get(r, "kode_barang") || undefined,
      barcode: get(r, "barcode") || undefined,
      min_stock: rupiah(get(r, "stok_minimum")),
    });
    if (parsed.success) rows.push(parsed.data);
    else errors.push(`Baris ${i + 2}: ${parsed.error.issues.map((x) => x.message).join(", ")}`);
  });
  return { rows, errors, fileError: undefined };
}

/** File Excel asli (.xlsx/.xls) belum bisa dibaca langsung: minta disimpan sebagai CSV. */
export function excelFileError(name: string, head: string) {
  return /\.xlsx?$/i.test(name) || head.startsWith("PK") || head.startsWith("\u00D0\u00CF")
    ? "Ini file Excel. Simpan dulu sebagai CSV: di Excel pilih File → Simpan Sebagai → CSV (UTF-8), lalu pilih file itu di sini."
    : undefined;
}

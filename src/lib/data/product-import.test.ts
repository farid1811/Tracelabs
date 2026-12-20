import { describe, expect, it } from "vitest";
import { parseCsv } from "@/lib/csv";
import { IMPORT_TEMPLATE, excelFileError, rowsFromCsv } from "./product-import";

describe("impor produk CSV", () => {
  it("pemisah ; (Excel Indonesia), kutip, angka Rupiah bertitik", () => {
    const t = parseCsv('\uFEFFnama;kategori;harga;modal\r\n"Kopi ""Senja""";Kopi;Rp 18.000;7.000\r\nTeh;;5000;\r\n');
    expect(t).toEqual([["nama", "kategori", "harga", "modal"], ['Kopi "Senja"', "Kopi", "Rp 18.000", "7.000"], ["Teh", "", "5000", ""]]);
    const { rows, errors } = rowsFromCsv(t);
    expect(errors).toEqual([]);
    expect(rows).toEqual([{ name: 'Kopi "Senja"', category: "Kopi", price: 18000, cost: 7000 }, { name: "Teh", price: 5000 }]);
  });

  it("pemisah koma + nilai berkoma di dalam kutip", () => {
    expect(parseCsv('nama,harga\n"Nasi, Telur",12000')).toEqual([["nama", "harga"], ["Nasi, Telur", "12000"]]);
  });

  it("baris salah dilaporkan dengan nomor baris, kolom wajib dicek", () => {
    const { rows, errors } = rowsFromCsv(parseCsv("nama;harga\n;5000\nRoti;abc\nSusu;7000"));
    expect(rows.map((r) => r.name)).toEqual(["Susu"]);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatch(/^Baris 2/);
    expect(errors[1]).toMatch(/^Baris 3/);
    expect(rowsFromCsv(parseCsv("produk;price\nA;1")).fileError).toMatch(/nama/);
  });

  it("file kosong, hanya judul kolom, atau file Excel asli → pesan tingkat file", () => {
    expect(rowsFromCsv(parseCsv("")).fileError).toMatch(/nama/);
    expect(rowsFromCsv(parseCsv("nama;harga\n")).fileError).toMatch(/belum berisi produk/);
    expect(excelFileError("produk.xlsx", "")).toMatch(/Simpan Sebagai/);
    expect(excelFileError("produk.csv", "PK\u0003\u0004")).toMatch(/file Excel/);
    expect(excelFileError("produk.csv", "nama;harga")).toBeUndefined();
  });

  it("template unduhan bisa langsung diimpor", () => {
    const { rows, errors } = rowsFromCsv(parseCsv(IMPORT_TEMPLATE));
    expect(errors).toEqual([]);
    expect(rows[1]).toMatchObject({ name: "Beras 5 kg", sku: "BRS-5", barcode: "8991001000019", min_stock: 10, price: 75000 });
  });
});
